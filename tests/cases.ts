import { readFileSync } from 'node:fs'
import { extract, type Extraction } from '../src/extractor/index.ts'

interface Case {
  path: string
  metadata: [string, string, string]
  keep: string[]
  reject: string[]
  warning?: Extraction['warning']
}

export const cases: Case[] = [
  {
    path: 'examples/river.html',
    metadata: ['新安江畔，等一场晨雾', '林知远', '2025-04-18'],
    keep: ['![晨雾中的新安江与小舟](river.webp)', '清晨五点半', '## 从一声橹响开始', '> 在江上，山是慢慢展开的', '- **上午**', '几尾小鱼正停在那里'],
    reject: ['首页', '立即预订', '更多推荐', '关于我们'],
  },
  {
    path: 'examples/notes.html',
    metadata: ['把雨声写进一张表', '许禾', '2025-06-21'],
    keep: ['三只旧搪瓷杯', '| 左侧 | 7 | 靠近墙角 |', '| --- | --- | --- |', '`depths`', '```js', 'a + b, 0)', '[观测笔记](https://example.org/notes/rain/log)'],
    reject: ['每周推荐', '猜你喜欢', '下一篇'],
  },
  {
    path: 'examples/library.html',
    metadata: ['春日分馆借阅月报', '邻里书房', '2026-04-03'],
    keep: [
      '各分馆纸质书借阅情况',
      '| 片区 | 分馆 | 借阅册次 / 二月 | 借阅册次 / 三月 | 备注 |',
      '| :--- | --- | ---: | ---: | :---: |',
      '| 北岸 | 青石桥 | 1,340 | 1,530 | 夜读 \\| 自习 |',
      '| 北岸 | 槐树里 | 860 | 940 | 亲子共读 |',
      '| 南岸 | 渡口 | 闭馆 | 闭馆 | [修缮公告](https://example.org/library/spring/notice?id=8) |',
      '| 合计 | 合计 | 2,850 | 3,200 | 开放 3 馆 |',
      '多借出 190 册',
    ],
    reject: ['网站地图', '读者登录', '扫码关注', 'utm_source', '片区 / 片区'],
  },
  {
    path: 'examples/footnotes.html',
    metadata: ['方志里的两座渡口', '苏砚', '2026-05-12'],
    keep: [
      '新志从堤角算起[^1]', '条石[^2]', '同一把尺子[^1]',
      '[^1]: 旧志所记为**沿堤里程**，并非直线距离。',
      '\n\n    参见[卷四舆图](https://example.org/gazette/ferries/map?sheet=4)。',
      '[^2]: 「埠」指临水停船的地方。',
    ],
    reject: ['↩', '返回正文', '返回下文', '抄本校记', '联系编辑', 'utm_source', '[^3]'],
  },
  {
    path: 'tests/fixtures/workshop.html',
    metadata: ['蓝印工坊开放日', '', ''],
    keep: [
      '| 5 月 16 日 | 方恬 | 一楼印花台 〔子表 1〕 请勿混用。 |',
      '| 5 月 17 日 | 柳茵 | 二楼晾晒间，现场发放夹具。 |',
      '**子表 1**', '按场次取用工具',
      '| 时段 | 材料架 / 编号 | 材料架 / 工具 |',
      '| 上午 | `A\\|1` | 木刻版 |',
      '| 下午 | `B\\|2` | 竹刮板 |',
    ],
    reject: ['团购优惠', '作者：方恬', '日期：2026', '时段 / 时段'],
  },
  {
    path: 'tests/fixtures/letter.html',
    metadata: ['巷子里最后一盏纸灯', '小巷编辑部', '2025-02-09'],
    keep: ['外婆搬家', '![蓝喜鹊](https://example.org/lamp.webp)', '*灯罩上的两只喜鹊*', '再做一盏'],
    reject: ['巷口通讯', '转发到群聊', '抽奖活动', '我住在隔壁', 'base64'],
  },
  {
    path: 'tests/fixtures/press.html',
    metadata: ['河岸书亭重新开放', '唐朵', '2024-11-03'],
    keep: ['浅蓝色的书亭', '拴着一支削尖的铅笔', '[借阅说明](https://example.org/library/rules)'],
    reject: ['首页', '优惠券', '售卖横幅', '隐藏推荐', '热门排行'],
  },
  {
    path: 'tests/fixtures/manual.html',
    metadata: ['种子档案', '顾念', '2025-01-09'],
    keep: ['晾一夜', '2. 按采集月份编号', '- 左边放葫芦', '> 种子也有来历。', '> 把第一株苗', '采于去年秋天'],
    reject: ['园艺小站', '留言区', '返回目录'],
  },
  {
    path: 'tests/fixtures/fragment.html',
    metadata: ['年末修表记', '程寻', ''],
    keep: ['小钟一个月', '**一颗螺丝**', '*每周日上弦*'],
    reject: ['<strong>', '<em>'],
  },
  {
    path: 'tests/fixtures/restricted.html',
    metadata: ['小小印刷所', '', ''],
    keep: ['老校舍', '铅字与纸张'],
    reject: ['未公开的后半段'],
    warning: 'partial',
  },
  {
    path: 'tests/fixtures/resources.html',
    metadata: ['海边的录音课', '', ''],
    keep: ['防波堤下的水声', '![堤岸](https://assets.example.org/beach.jpg)', '**潮水的节拍**'],
    reject: ['inputExecuted', 'javascript:', 'style.css', '/extra', '/bg'],
  },
  {
    path: 'tests/fixtures/empty.html',
    metadata: ['', '', ''],
    keep: [],
    reject: ['正在加载', '首页', '静态正文'],
    warning: 'missing',
  },
  {
    path: 'examples/verify.html',
    metadata: ['', '', ''],
    keep: [],
    reject: ['验证', '访问频率'],
    warning: 'verification',
  },
]

export function assess(c: Case) {
  const result = extract(readFileSync(new URL('../' + c.path, import.meta.url), 'utf8'))
  const fields = [result.title, result.author, result.date]
  return {
    kept: c.keep.filter(s => result.body.includes(s)),
    filtered: c.reject.filter(s => !result.markdown.includes(s)),
    fields: fields.filter((s, i) => s === c.metadata[i]),
    warning: (result.warning === c.warning && (c.keep.length > 0 || !result.markdown)) ? 1 : 0,
    result,
  }
}
