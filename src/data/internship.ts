/**
 * 实习专题配置。
 *
 * 只放「不随笔记变化」的信息；日记数量、阶段总结数量、记录起止日期
 * 一律在 src/lib/notes.ts 里从真实内容算出来，不在这里写死。
 *
 * startDate / endDate 留空时，专题卡片用实习记录里最早 / 最晚的日期兜底，
 * 这样既不会显示假日期，也不会因为没填配置就空着。
 */
export const INTERNSHIP = {
  /** 专题名称 */
  name: '实习记录',

  /** 状态：ongoing 进行中 / ended 已结束 */
  status: 'ongoing' as 'ongoing' | 'ended',

  /** 实习开始日期（YYYY-MM-DD），可留空 */
  startDate: '2026-12-07' as string | undefined,

  /** 实习结束日期（YYYY-MM-DD），可留空；进行中也可先填预计结束日 */
  endDate: '2027-03-06' as string | undefined,
} as const;

export type InternshipStatus = typeof INTERNSHIP.status;
