---
pubDate: 2026-11-09
title: 我与 EvoMeme：盛趣「代号 Meme」AI 游戏实践手记
description: 从刷到招募帖到 8 周做出 18 个 AI 小游戏，记录我在盛趣「代号 Meme」线上实践里的完整 0 到 1 经历。
section: engineering
category: devlog
tags: [游戏开发, AI, 盛趣, 实践经历]
cover: /images/arcade/subway.webp
---

2026年8月，我在浏览小红书时刷到了盛趣游戏的线上项目【代号Meme】的第一期学员招募，那时的我对AI在游戏开发中的工作流充满好奇，就连开营介绍的时候还在幻想自己会用AI+UE到底能产出何等惊世骇俗的旷世奇作（bushi)；<br/>
那时还很犹豫，因为除了腾讯的开局一课和产品经理实践以外，我还参加过网易的蜜蜂线上实践；<br/>
会不会都是我已经了解过的内容不会带给我新的启发？<br/>
其次如果参与的人数很多，会不会没什么含金量？<br/>
反正也没什么事情嘛（但当时还在写我简历上最重头的项目），投投看；<br/>
这可是盛趣哎！<br/>
于是我欣欣然地登录了盛趣游戏的官方招聘网站，将自己UE游戏客户端的简历投了进去；<br/>
……<br/>
9月7日，我收到了来自盛趣的邮件；<br/>

<img src="/images/uploads/shengqu-meme/mail.webp" alt="盛趣入选邮件" />

第一次周会其实带给我的除了惊喜还有压力，不到20人的组里几乎每个人的学历都可以吊打我：<br/>
天大的博士，新加坡的留子，92的科班……听着听着就逐渐目瞪口呆；<img src="/images/uploads/shengqu-meme/emoji-1.webp" alt="原来你们都是高手" style="display:inline; width:64px; height:auto; vertical-align:middle; margin:0 2px;" /><br/>
不是，我怎么进来的；<img src="/images/uploads/shengqu-meme/emoji-2.webp" alt="没人告诉我地上有胶水" style="display:inline; width:64px; height:auto; vertical-align:middle; margin:0 2px;" /><br/>
也许我和他们一样优秀呢？拜托，我有独游有技术欸 <img src="/images/uploads/shengqu-meme/emoji-3.webp" alt="猫猫表情" style="display:inline; width:64px; height:auto; vertical-align:middle; margin:0 2px;" /><br/>
哦哦我也是个博士来着！来自罗德岛……<img src="/images/uploads/shengqu-meme/emoji-8.webp" alt="表情包" style="display:inline; width:64px; height:auto; vertical-align:middle; margin:0 2px;" /><br/>
因为明日方舟里面玩家被叫【博士】，刀客塔来了<br/>
其次就是实践内容和我自己想象的不同：<br/>
8周，18个demo，因为第一周开营，最后一周要结营，所以准确来说是6周<br/>
wdf……我一开营就想要放弃，因为我的deepseek和我说：<br/>
'Aisssky!你应该把重心放在我们的【大厂投递计划】上！而不是做买量游戏！这简直是浪费！'<br/>
当时我并不这样认为，还和deepseek吵了一架，吵架的重点是让dpsk不要直呼我的大名。<br/>
很尬 <img src="/images/uploads/shengqu-meme/emoji-4.webp" alt="捂脸笑" style="display:inline; width:64px; height:auto; vertical-align:middle; margin:0 2px;" /><br/>
后来dpsk被我说服了，给了我一份完整的规划表<br/>
由于计划的改变，一开始想要使用的UE解决方案就显得笨重，于是我就采取了meme平台主推的Phaser引擎方案，并且采用本地workbuddy+memeskill+EvomemeMCP的协作方式进行开发 <img src="/images/uploads/shengqu-meme/emoji-5.webp" alt="所有人开始帮我干活" style="display:inline; width:64px; height:auto; vertical-align:middle; margin:0 2px;" /><br/>
在第四周的时候我也一度想要放弃，因为积分实在不够用…… 可是看见大家都坚持了下来（实际上最后只有8个人完成了要求），而我要克服的困难只有时间安排和工具使用<br/>
怒充200 <img src="/images/uploads/shengqu-meme/emoji-6.webp" alt="流泪猫猫" style="display:inline; width:64px; height:auto; vertical-align:middle; margin:0 2px;" /><br/>
而且AI做游戏也很有趣，带我们的游戏策划王老师和陈老师也给出了很多实用且有价值的建议，陈老师全程跟进，温柔地照顾每一位同学的感受，王老师甚至每次都单独点评我的作品 或者借着发现我的问题来点大家共同的问题 <img src="/images/uploads/shengqu-meme/emoji-7.webp" alt="绿眼猫猫" style="display:inline; width:64px; height:auto; vertical-align:middle; margin:0 2px;" /><br/>
我很感激盛趣给我的这次实践机会，这是我第一次打通了完整的0到1的游戏开发链路，我的idea就这样从到策划案再到美术音频游戏玩法逻辑和具体实现全部交给AI来完成。<br/>
这也是我第一次使用workbuddy，鹅的大手每天给我100积分，我也一直在派猫猫旅行嘿嘿 <br/>
也许有一天，ai游戏会像ai短剧那样迎来爆炸式的增长，每个人都可以做出自己想要的游戏，我想我是其中一个已经在实践的人，我想我也为这一愿景的出现贡献了一份力量o(^▽^)o <br/>
游戏库里放置了我实践期间的产出，欢迎试玩！ 如果感觉有趣，记得点赞呀~<br/>
其中三个作品签了世纪华通的独家商业化授权，好开心，也是蹭上世纪华通了，话说如果将来能当一个独立制作人，把自己的作品授权给大公司去做商业化，听起来还蛮不错的……幻想时间……
