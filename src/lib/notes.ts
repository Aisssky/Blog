/**
 * Notes 查询与统计工具。
 *
 * 所有需要随记列表 / 统计的页面都从这里取，保证排序、可见性、类型归并口径一致。
 *
 * 可见性口径（与加密方案绑定，务必保持）：
 *   kind === 'diary'      → 公开记录：进时间线、有详情页、可被统计
 *   kind !== 'diary'      → 面经：只在 /notes/ 下半区加密渲染，**绝不生成详情页**
 * 旧笔记没有 type 字段，一律按 quick_note 处理，不影响显示。
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { INTERNSHIP } from '../data/internship';

export type Note = CollectionEntry<'notes'>;

/** 记录类型 */
export type NoteType = 'internship_daily' | 'internship_summary' | 'quick_note';

/** 筛选项顺序：全部 + 三种类型 */
export const FILTER_OPTIONS = [
  { id: 'all', label: '全部' },
  { id: 'internship_daily', label: '实习日记' },
  { id: 'internship_summary', label: '阶段总结' },
  { id: 'quick_note', label: '随手记录' },
] as const;

export type FilterId = (typeof FILTER_OPTIONS)[number]['id'];

/** 类型 id → 中文名 */
export const TYPE_LABEL: Record<NoteType, string> = {
  internship_daily: '实习日记',
  internship_summary: '阶段总结',
  quick_note: '随手记录',
};

/** 取记录类型；没写 type 的旧笔记按随手记录算 */
export function noteType(note: Note): NoteType {
  return note.data.type ?? 'quick_note';
}

/** 是否公开记录（面经为 false） */
export function isPublic(note: Note): boolean {
  return note.data.kind === 'diary';
}

const byDateDesc = (a: Note, b: Note) => b.data.date.valueOf() - a.data.date.valueOf();

/** 公开记录，按日期倒序（最新在前） */
export async function getPublicNotes(): Promise<Note[]> {
  const notes = await getCollection('notes', ({ data }) => !data.draft && data.kind === 'diary');
  return notes.sort(byDateDesc);
}

/**
 * 面经（加密区），保持原有正序：早的在上、新的在下。
 * 顺序不动是为了不破坏正文里已有的站内锚点互链。
 */
export async function getPrivateNotes(): Promise<Note[]> {
  const notes = await getCollection('notes', ({ data }) => !data.draft && data.kind !== 'diary');
  return notes.sort((a, b) => a.data.date.valueOf() - b.data.date.valueOf());
}

/** 按月份分组（输入需已按日期倒序），返回 [{ key: '2026-12', notes }] */
export function groupByMonth(notes: Note[]): { key: string; notes: Note[] }[] {
  const groups: { key: string; notes: Note[] }[] = [];
  for (const note of notes) {
    const key = monthKey(note.data.date);
    const last = groups[groups.length - 1];
    if (last && last.key === key) last.notes.push(note);
    else groups.push({ key, notes: [note] });
  }
  return groups;
}

/** UTC 日期 → 'YYYY-MM' */
export function monthKey(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

/** 'YYYY-MM' → '2026 年 12 月' */
export function monthLabel(key: string): string {
  const [y, m] = key.split('-');
  return `${y} 年 ${Number(m)} 月`;
}

export type Facet = { name: string; count: number };

function tally(values: string[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const value of values) map.set(value, (map.get(value) ?? 0) + 1);
  return map;
}

/** 标签归并：数量倒序，同数量按名称排序 */
export function collectTags(notes: Note[]): Facet[] {
  return [...tally(notes.flatMap((note) => note.data.tags))]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-CN'));
}

/** 各类型数量（含 all 总数），供筛选按钮与侧边栏使用 */
export function countByType(notes: Note[]): Record<FilterId, number> {
  const counts: Record<FilterId, number> = {
    all: notes.length,
    internship_daily: 0,
    internship_summary: 0,
    quick_note: 0,
  };
  for (const note of notes) counts[noteType(note)] += 1;
  return counts;
}

/** 实习相关记录（日记 + 阶段总结） */
export function internshipNotes(notes: Note[]): Note[] {
  return notes.filter((note) => {
    const type = noteType(note);
    return type === 'internship_daily' || type === 'internship_summary';
  });
}

export interface InternshipStats {
  /** 实习日记数量 */
  daily: number;
  /** 阶段总结数量 */
  summary: number;
  /** 实习相关记录总数，为 0 时卡片走空状态 */
  total: number;
  /** 实习起止（YYYY-MM-DD），没有可用数据时为 undefined */
  start?: string;
  end?: string;
  /** 状态：进行中 / 已结束 */
  status: 'ongoing' | 'ended';
  /** 专题名称 */
  name: string;
}

/**
 * 实习专题统计：数量从真实内容算，日期优先用配置，配置留空则用实习记录的
 * 最早 / 最晚日期兜底——没有实习记录时不给任何日期，避免出现假数据。
 */
export function internshipStats(notes: Note[]): InternshipStats {
  const list = internshipNotes(notes);
  const dates = list.map((note) => note.data.date.valueOf());
  const ymd = (value: number) => new Date(value).toISOString().slice(0, 10);

  const start = INTERNSHIP.startDate ?? (dates.length ? ymd(Math.min(...dates)) : undefined);
  const end =
    INTERNSHIP.endDate ?? (INTERNSHIP.status === 'ended' && dates.length ? ymd(Math.max(...dates)) : undefined);

  return {
    daily: list.filter((note) => noteType(note) === 'internship_daily').length,
    summary: list.filter((note) => noteType(note) === 'internship_summary').length,
    total: list.length,
    start,
    end,
    status: INTERNSHIP.status,
    name: INTERNSHIP.name,
  };
}

/** 摘要：优先用 frontmatter 的 description，没有就从正文截一段纯文本 */
export function excerpt(note: Note, max = 96): string {
  if (note.data.description) return note.data.description;
  const body = note.body ?? '';
  const text = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^[#>*\-+]+\s*/gm, '')
    .replace(/[*_`~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > max ? `${text.slice(0, max)}…` : text;
}
