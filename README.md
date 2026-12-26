# Web2Context

[English](README.en.md) · [MIT](LICENSE)

**[对照源码读正文 ↗](https://lttlin.github.io/Web2Context/)**

## 三次引用，两条脚注

试试[《方志里的两座渡口》](examples/footnotes.html)。正文第一次和第三次引用的是同一条注释。切到 Markdown，应该能数到三处引用，文末只写了两条定义。

把自己保存的网页拖进来，左边核对 HTML，右边看正文。先检查标题、出处、表格和脚注，再复制 Markdown。整目录的旧网页可以交给命令行处理。

![Web2Context 的双栏工作台，左侧为新安江游记源码，右侧为提取的图文](docs/workspace.png)

<details>
<summary>展开查看操作示例</summary>

![勾选三个标题后，右边的 Markdown 预览已合并重叠内容](docs/practice.png)

</details>

## 提取一篇文章

1. 在源码区粘贴 HTML，首次粘贴会替换示例。也可以点击「导入 HTML」或拖入一个 `.html` / `.htm` 文件。只使用你有权访问和处理的内容。
2. 编辑后自动提取。点击「提取正文」或按 `⌘ / Ctrl + Enter` 可立即运行。检查标题、作者、日期和正文。遇到空页面、验证页、短文或订阅提示时，先核对原文件。
3. 在「提取设置」选择是否保留作者和日期、图片链接及文字链接。可填网页原址以补全相对地址，工具不会请求该网址。HTML 的 `<base>` 会参与解析，缺少原址时尝试 canonical 和 `og:url`。
4. 在「预览」和「Markdown」之间切换。结果顶栏的复制和下载始终导出完整的 UTF-8 Markdown。需要一节时，从「正文大纲」选择标题。需要多节时，点击「组合小节」。若浏览器拒绝剪贴板访问，应用会选中相应范围的 Markdown 供手动复制。

「载入示例」提供 [山水游记](examples/river.html)、[观测笔记](examples/notes.html)、[借阅月报](examples/library.html)、[方志札记](examples/footnotes.html)、[水尺手记](examples/outline.html) 和 [验证页面](examples/verify.html)。游记的 AI 生成配图 [river.webp](examples/river.webp) 随项目提供。导出的游记用相对路径引用它，在其他阅读器预览时请把图片放到 Markdown 文件旁。

## 从长文中导出一节

选择「载入示例 → 水尺手记」，展开结果栏的「正文大纲」。点击 **1 第一轮读数**，当前视图会定位并高亮标题。切换到 Markdown 可以核对同一位置。

- 「复制本节」和「下载本节」从所选标题开始，包含全部下级小节，到下一个同级或更高层级的标题前为止。示例中的 `1 第一轮读数.md` 包含北岸的表格和南岸的 Python 代码，不含开头的引言和后面的复测记录。
- 分节导出保留原有标题级别、链接清理结果和脚注编号，只附上本节实际引用的定义。第一节两次引用 `[^2]`，文末只有一份 `[^2]:`，没有引言里的 `[^1]:`。
- 大纲按顺序给标题编号。同名的「1.1 北岸」和「2.1 北岸」可分别定位和下载。选中小节后，顶栏的「复制全文」「下载全文」仍保留文章标题、署名和全文内容。点选中标题旁的 × 回到全文开头。
- 使用键盘时，聚焦「正文大纲」按 Enter 展开，用 ↑、↓、Home、End 定位，Enter 跳到小节，Esc 收起并返回按钮。再次展开会聚焦当前选中项。
- 大纲只列出提取后正文中的独立标题。文章主标题、引用块、列表、表格、代码和脚注里的标题不单独分节。没有小节标题时仍能导出全文。修改源码、切换文件或应用提取设置后，请重新选择小节。

## 把多个小节合成一份 Markdown

选择「载入示例 → 水尺手记」，在结果栏点击「组合小节」。窗口内可以直接核对导出范围、数量和 Markdown 原文。

1. 先勾选 **2.1 北岸**，再勾选 **1.1 北岸**。预览按文章顺序列出两段同名记录，先是表格，再是复测记录。
2. 加选 **1 第一轮读数**。现在已选 3 项，合并后导出 2 段，共 4 节、2 条脚注。第一轮的「北岸」只出现一次，随父节加入的「南岸」保留 Python 代码。复测部分只包含「2.1 北岸」。
3. 点击「复制所选」或「下载所选」。下载文件名为 `所选小节-旧桥下的两把水尺.md`。原文的标题级别、链接清理设置和脚注编号都会保留。所选范围用到的脚注定义各写一次，集中放在文末。

取消父节后，单独勾选的子节仍保留。按 ↑、↓、Home、End 移动焦点，空格勾选或取消，Tab 前往预览和导出按钮。按 Esc 关闭，重新打开可继续编辑选择。「清空选择」只清除组合勾选，不影响当前定位和全文。编辑 HTML、更换文稿或重新提取会重置勾选。

组合导出只包含勾选的小节和下级内容。需要文章主标题、署名或首节之前的引言时，请使用结果顶栏的全文导出。无小节标题的文稿只提供全文导出。

## 核对脚注

选择「载入示例 → 方志札记」，或运行 `node scripts/extract.ts examples/footnotes.html`。原文三次引用的标号依次为 7、2、7。预览中的上标依次为 [1]、[2]、[1]，文末「脚注」只有两条。切换到「Markdown」可核对导出的标记。

```markdown
新志从堤角算起[^1]。……刻着「北埠」的条石[^2]。……同一把尺子[^1]。

[^1]: 旧志所记为**沿堤里程**，并非直线距离。

    参见[卷四舆图](https://example.org/gazette/ferries/map?sheet=4)。

[^2]: 「埠」指临水停船的地方。
```

- 支持 `role="doc-noteref"` 对应的 `doc-footnote`、`doc-endnote` 和 `doc-endnotes` 列表，也识别常见的 `sup` 引用。目标需有脚注标记、`fn-2` 等常见编号，或从列表项指回引用处的回链。普通上标、目录链接和文末列表保留原有处理方式。
- 按选中正文里的首次引用编号。同一目标只导出一次，去掉回链。侧栏、页脚和脚注区只补入实际引用的条目。注释里的文字链接、图片和地址清理沿用提取设置。关闭文字链接仍保留编号。预览中的标号和链接均为静态文本。
- 只关联能确认指向本页的锚点。带路径的引用需要已知网页原址，解析后路径和查询参数都要相符。`<base>` 可能改变跳转目标。目标缺失、重复、被隐藏或清理后为空时保留可用的引用文字。不会递归展开注释中的其他注释，也不会请求外部页面。
- 请用支持脚注语法的 Markdown 阅读器查看导出结果。不同阅读器对多段注释、表格和重复引用的排版可能不同。

## 核对合并表格

选择「载入示例 → 借阅月报」或运行 `node scripts/extract.ts examples/library.html`。原表把两个月放在同一组表头下，「北岸」跨两行。转换后，每条分馆记录都可以单独阅读。

```markdown
| 片区 | 分馆 | 借阅册次 / 二月 | 借阅册次 / 三月 | 备注 |
| :--- | --- | ---: | ---: | :---: |
| 北岸 | 青石桥 | 1,340 | 1,530 | 夜读 \| 自习 |
| 北岸 | 槐树里 | 860 | 940 | 亲子共读 |
```

- 输出使用 GitHub 风格的 Markdown 表格。`thead` 内各层列名用 ` / ` 连接，跳过空值和连续重复项。没有 `thead` 时会尝试识别开头连续的表头行，无法判断时沿用首行。缺少明确标记的表格请核对列名。
- 正文里的 `rowspan` 和 `colspan` 会在覆盖的每个位置重复原值。**汇总数字前请先核对原表**，重复的数值可能来自同一个单元格。原始图片数、链接清理次数和短文判断不随重复次数增加。跨行止于当前行组，`rowspan="0"` 延伸到组末。
- 每列采用一种对齐方式。读取 `align` 与行内 `text-align`，优先参考正文的单列单元格，再参考下层表头、列定义和横跨多列的单元格。单元格内的换行合为空格，竖线会转义。嵌套表格在原位置留下编号，完整子表跟在主表后。
- 无效跨度按 1 处理，行列缺口补空，发生重叠时向右找到能容纳整个单元格的连续空位。每表上限 1,024 列，每篇文章累计上限为 100,000 个网格位置和 4,194,304 个展开后单元格文本码元（UTF-16）。超限时返回 `complex` 并停止导出，请拆分表格后重试。

## 数据和限制

- 不抓取网址，不发送输入内容，不保存历史，不执行网页脚本，不绕过访问控制。提取器用 parse5 解析纯数据树。预览关闭原生 HTML，用户提供的图片和链接显示为静态文本。其他 Markdown 阅读器可能请求图片，分享前请检查链接和查询参数。
- 默认清理图片和文字链接中常见的跟踪参数（如 utm_source）、令牌和会话参数，以及带签名的查询串。保留普通文章编号和锚点。状态栏显示清理数量，接口返回 `cleanedLinks`。签名链接可能失效，可在提取设置中关闭清理，或传入 `cleanLinks: false`。规则无法识别所有私密信息，尤其是路径、正文和自定义参数。
- 清理范围包括文字链接、图片地址，以及与地址完全相同的链接文字或图片说明。对于含有常见敏感字段的嵌套跳转网址，工具会去掉整个跳转参数。普通文章编号、重复参数和锚点仍会保留。
- 需要更严格的输出时，在提取设置中勾选「移除全部查询参数和片段」，在终端使用 `--strip-params`，或传入 `stripParams: true`。该选项优先于常规清理。例如 `article?id=17#notes` 会变成 `article`，依赖参数的链接可能无法使用。两种模式都不会全面清理正文、代码、文件路径或自定义标识。
- 根据语义标签、常见中文页面标记、文本量、段落数量和链接比例选择正文。尽量排除导航、广告、评论、推荐和隐藏区域。可从文档头部的文章类 JSON-LD 补充标题、作者和发布日期。保留多级标题、强调、列表、图注、引用、围栏代码和表格。复杂排版、多篇文章及少见署名格式可能需要手工校对。
- 只处理静态 HTML。脚本加载的正文如果不在文件中就无法还原。验证和缺失检测采用启发式规则，可能误判。图片只导出地址，不打包文件。
- 单个文件上限 2 MiB，粘贴上限 2,097,152 个 UTF-16 码元。导入时识别 BOM、HTML 编码声明，未声明时先试 UTF-8，再试 GB18030。乱码时建议另存为 UTF-8。
- 超过 60,000 个码元或 2,000 行时关闭源码高亮。正文超过 160,000 个码元，或异常格式导致预览中的标题无法准确定位时，预览改用纯文本显示 Markdown 正文，仍可通过大纲定位和导出。浏览器提取任务超过 10 秒会终止。过深或过大的结构会被拒绝。

## 在终端转换

安装依赖后，在仓库根目录运行。可以传入本地 `.html`、`.htm` 文件或通过标准输入提供 HTML，每份上限 2 MiB。程序不请求网页，也不改写源文件。

```sh
node scripts/extract.ts examples/river.html
node scripts/extract.ts --body-only --no-images --no-links < examples/notes.html
node scripts/extract.ts --strip-params examples/river.html
node scripts/extract.ts --json examples/river.html examples/notes.html
```

- 默认将 Markdown 写入标准输出，提示写入标准错误。`--body-only` 不添加标题、作者和日期。`--no-images` 忽略图片，`--no-links` 只保留链接文字。
- 用 `--base https://example.org/article/` 补全相对地址。请只使用公开地址，无需提供凭据、查询参数或片段。
- 多份输入需加 `--json`，每份输出一行 JSON，按 `input` 序号对应原顺序。结果包含 Markdown、图片数和清理过的链接数，必要时带有 `warning` 或 `error`。分享前请检查正文、署名和链接。
- 成功返回 0。某份输入没有可提取的正文时返回 1。参数或读取错误优先返回 2。短文和可能截断的文章仍有正文时会保留输出并给出提示。

## 独立调用提取器

[src/extractor](src/extractor) 只依赖 parse5，可用于 Node.js 或支持 TypeScript 的浏览器构建项目。在根目录新建一个 `.mjs` 文件即可用 Node.js 24 运行下例。

```js
import { readFileSync } from 'node:fs'
import { extract } from './src/extractor/index.ts'

const html = readFileSync('examples/notes.html', 'utf8')
const result = extract(html, {
  url: 'https://example.org/notes/rain/',
  metadata: true,
  images: true,
  links: true,
  cleanLinks: true,
  stripParams: false,
})
console.log(result.markdown)
```

默认保留元数据、图片与文字链接并清理常见参数。返回值包含 `title`、`author`、`date`、`images`（图片数）、`cleanedLinks`（清理的链接数）、`body`（正文 Markdown）、`markdown`（完整输出）和可选的 `warning`。`short`、`partial` 会保留结果。`missing`、`verification`、`oversize`、`complex` 表示未生成可导出的正文。

## 质量评测

```sh
npm test
npm run evaluate
npm run build
```

`npm test` 覆盖解析、格式、输入安全、编码和文件名等行为。`npm run evaluate` 读取 13 个原创中文样例，对照 [检查点](tests/cases.ts) 统计正文与格式片段命中数、应排除片段的缺席数、标题作者日期逐字段匹配数（含应为空的字段）和页面提示匹配数。任一检查点失败时会列出偏差并返回非零退出码。添加样例时，把自写 HTML 放到 [tests/fixtures](tests/fixtures)，在检查点文件中添加预期值。该评测适用于回归检查，不能代表全网准确率。

如需复跑浏览器交互，可在 4315 端口启动应用，并在另一终端按下列步骤运行。需要本地 Chrome 和 Playwright CLI。测试使用独立会话，按打开的本机端口运行。可将示例网址的端口换成实际的预览端口。测试会读写测试剪贴板，并将下载留在 `output/playwright/`。

```sh
npx --yes --package @playwright/cli@0.1.27 playwright-cli --session web2context4315 open http://127.0.0.1:4315/
npx --yes --package @playwright/cli@0.1.27 playwright-cli --session web2context4315 run-code --filename=tests/browser.js
npx --yes --package @playwright/cli@0.1.27 playwright-cli --session web2context4315 run-code --filename=tests/browser-outline.js
npx --yes --package @playwright/cli@0.1.27 playwright-cli --session web2context4315 close
```

## 项目说明

产品方向参考 [webxtract](https://github.com/taehnkim/webxtract)。本项目采用独立的规则提取器，预览使用 [markdown-it](https://github.com/markdown-it/markdown-it)，界面图标来自 [Lucide](https://lucide.dev/)。项目使用 [MIT 许可证](LICENSE)，署名 Web2Context contributors。

## 启动本地提取器

准备 Node.js 24 或更高版本和 npm。在仓库根目录执行以下命令。

```sh
npm ci
npm run dev
```

打开 [http://127.0.0.1:4315](http://127.0.0.1:4315)。开发和预览服务都只监听本机，端口占用时会退出。要检查静态构建，请先停掉开发服务，再运行 `npm run build` 和 `npm run preview`。通过 HTTP 打开构建结果，直接双击 HTML 文件可能无法启动 Worker。

---

[返回工具集](https://lttlin.github.io/zh/) · [图文指南](https://lttlin.github.io/zh/tools/web2context/)
