# Web2Context

[简体中文](README.md) · [MIT](LICENSE)

**[Compare HTML and Markdown ↗](https://lttlin.github.io/Web2Context/)**

## Three citations, two notes

Open [the local history sample](examples/footnotes.html). Its first and third references point to the same note. In the Markdown output you should find **three references and two definitions**.

Web2Context extracts articles from HTML you already saved. Check the reading view beside the source, then copy the Markdown. The same extractor handles batches from the terminal. The editor labels are in Chinese.

![Web2Context showing HTML and the extracted travel essay side by side](docs/workspace.png)

<details>
<summary>View the worked example</summary>

![Three selected headings and a merged Markdown preview with overlapping sections included once](docs/practice.png)

</details>

## Extract an article

1. Paste HTML into the editor to replace the demo, choose **导入 HTML** to open a file, or drop a single `.html` or `.htm` file. Only process content you have permission to access and use.
2. Changes trigger extraction automatically. Use **提取正文** or `Cmd / Ctrl + Enter` for an immediate run. Check the title, author, date and body. Review the source if the app reports a verification page, missing text, a short article or a subscription prompt.
3. Open **提取设置** to toggle the byline and date, image references and text links. An optional page URL resolves relative paths locally. HTML `<base>` is respected and the canonical URL or `og:url` can supply a missing page address.
4. Switch between **预览** (preview) and **Markdown**. **复制** copies the Markdown and **下载** saves it as UTF-8. If the browser denies clipboard access, the app selects the Markdown for manual copying.

**载入示例** loads an original [travel journal](examples/river.html), [field notebook](examples/notes.html), [library report](examples/library.html), [annotated essay](examples/footnotes.html), [water gauge study](examples/outline.html) or [verification screen](examples/verify.html). The travel demo uses a bundled AI-generated [river illustration](examples/river.webp). To display the relative image reference in another reader, put the image next to the exported Markdown.

## Export one or more sections

Choose **载入示例 → 水尺手记**. Open **正文大纲** (outline) and pick a heading to jump to it in either view. **复制本节** and **下载本节** export that heading and its subsections, stopping before the next heading of the same or higher level.

For a combined Markdown file, click **组合小节** in the result pane.

1. Check **2.1 北岸**, then **1.1 北岸**. Both headings are named 北岸. The preview keeps the two distinct records in document order.
2. Also check **1 第一轮读数**. The three checks produce two ranges covering four headings and two footnotes. The first table appears once, the Python code from **1.2 南岸** is included, and the second range contains only **2.1 北岸**.
3. Check the preview, then choose **复制所选** (copy selection) or **下载所选** (download selection). The sample downloads as `所选小节-旧桥下的两把水尺.md`. Heading levels, link cleanup and original footnote numbers are preserved. Only referenced definitions are appended, once each.

Unchecking a parent leaves any individually checked children selected. Use the arrow keys, Home or End to navigate, Space to toggle a checkbox and Tab to reach the preview and actions. Esc closes the dialog and preserves your choices. **清空选择** clears only the combination. Editing the HTML, replacing the document or extracting it again resets the choices.

Only standalone body headings start sections. The result toolbar always exports the whole article, including any title, byline and introduction. This is also available when there are no sections.

## Review footnotes

Choose **载入示例 → 方志札记** or run `node scripts/extract.ts examples/footnotes.html`. The original essay cites notes 7, 2 and 7. The preview shows [1], [2] and [1] with two entries under **脚注**. Switch to **Markdown** to check the exported references.

```markdown
新志从堤角算起[^1]。……刻着「北埠」的条石[^2]。……同一把尺子[^1]。

[^1]: 旧志所记为**沿堤里程**，并非直线距离。

    参见[卷四舆图](https://example.org/gazette/ferries/map?sheet=4)。

[^2]: 「埠」指临水停船的地方。
```

- The extractor recognizes `role="doc-noteref"` with `doc-footnote`, `doc-endnote` or a `doc-endnotes` list, and common `sup` citations. It looks for note markup, conventional IDs such as `fn-2`, or a list item linking back to the citation. Ordinary superscripts, navigation anchors and unrelated lists keep their usual handling.
- Numbering follows first use in the selected body. Repeated references share one definition. Only cited entries are pulled from asides, footers and note sections. Return links are removed. Note text, links and images follow the same export and URL cleanup options as the article. Disabling text links keeps the numbering. Preview markers and links are inert.
- Only unambiguous same-document targets qualify. Path-bearing references require a known page URL and a matching resolved address, including the query. HTML `<base>` can change the destination. Missing, duplicate, hidden or empty targets leave the available citation text in place. References inside notes are not followed recursively. No remote page is requested.
- Use a Markdown reader with footnote support. Rendering of multiple paragraphs, tables and repeated references can vary by reader.

## Review merged tables

Choose **载入示例 → 借阅月报** or run `node scripts/extract.ts examples/library.html`. The source groups two months under one heading and spans two branches with one district label. Each exported branch record carries its district and both month labels.

```markdown
| 片区 | 分馆 | 借阅册次 / 二月 | 借阅册次 / 三月 | 备注 |
| :--- | --- | ---: | ---: | :---: |
| 北岸 | 青石桥 | 1,340 | 1,530 | 夜读 \| 自习 |
| 北岸 | 槐树里 | 860 | 940 | 亲子共读 |
```

- Output uses GitHub Flavored Markdown tables. Layers in `thead` are joined with ` / ` per column, skipping blanks and consecutive duplicates. Without a `thead`, the extractor looks for leading header rows and falls back to the first row. Check the column names if the markup is ambiguous.
- Body cells repeat across every position covered by `rowspan` and `colspan`. **Check the original before summing values.** Multiple numbers can represent one source cell. Image counts, link cleanup counts and short-text detection use the original content once. Row spans stop at the row group boundary. A `rowspan="0"` covers the rest of that group.
- Each column gets one alignment from `align` or inline `text-align`. Hints from single-column body cells take priority, followed by lower-level headers, column definitions and multi-column cells. Line breaks become spaces and literal pipes are escaped. A numbered reference points to each nested table, reproduced after its parent.
- Invalid spans count as one. Gaps are padded and overlapping cells move right to the next contiguous space. Each table is limited to 1,024 columns. The article budget is 100,000 rectangular grid positions and 4,194,304 UTF-16 code units of expanded cell text, including nested tables. Exceeding a limit returns `complex` with no export. Split the tables and try again.

## Privacy and limits

- The app does not fetch pages, send input to a server, store history, run page scripts or bypass access controls. The extractor uses parse5 to build a data tree. Raw HTML is disabled in the preview. Imported images and links become inert text. Other Markdown readers may fetch images, so review URLs and query parameters before sharing.
- Link cleaning is on by default for links and images. It removes common tracking, token and session parameters and drops signed query strings. Ordinary article IDs and anchors are preserved. The status bar shows the count, also available as `cleanedLinks`. Signed URLs may stop working. Turn cleaning off in settings or pass `cleanLinks: false`. Review paths, text and custom parameters separately.
- The cleaner also handles link labels and image descriptions that exactly repeat the destination. It drops a whole redirect parameter when a nested URL contains a recognized private field. Ordinary article IDs, duplicate parameters and anchors are retained.
- For stricter output, select **移除全部查询参数和片段**, pass `--strip-params` in the terminal or set `stripParams: true`. This overrides the standard cleaning option. For example, `article?id=17#notes` becomes `article`. Parameter-dependent links may break. Review prose, code, paths and custom identifiers separately.
- The selection rules consider semantic tags, common Chinese publishing conventions, text length, paragraph counts and link density. They filter common navigation, ads, comments, recommendations and hidden elements. Article JSON-LD in the document head can supply a missing title, author or publication date. Output supports headings, emphasis, lists, captions, block quotes, fenced code and tables. Review unusual bylines and multi-article layouts manually.
- Only content present in the static HTML is available. Missing dynamic text cannot be recovered. Verification and completeness checks are heuristic. Export includes image references only.
- Files are limited to 2 MiB. Pasted HTML is limited to 2,097,152 UTF-16 code units. The importer checks byte order marks and declared charsets, then tries UTF-8 and GB18030. Re-save garbled input as UTF-8.
- Syntax highlighting stops above 60,000 code units or 2,000 lines. Preview shows the Markdown body as plain text above 160,000 code units. The browser stops a job after 10 seconds. Very large or deep structures may be rejected.

## Convert local HTML in a terminal

After installing dependencies, run these examples from the repository root. Pass a saved `.html` or `.htm` file, or pipe HTML into standard input. Each input is limited to 2 MiB. Extraction runs locally and leaves the source files unchanged.

```sh
node scripts/extract.ts examples/river.html
node scripts/extract.ts --body-only --no-images --no-links < examples/notes.html
node scripts/extract.ts --strip-params examples/river.html
node scripts/extract.ts --json examples/river.html examples/notes.html
```

- Markdown goes to standard output and Chinese notices go to standard error. Use `--body-only` to omit the title and byline, `--no-images` to skip images and `--no-links` to keep only link text.
- To resolve relative references, supply a public address such as `--base https://example.org/article/`. The address is never fetched. Omit credentials, query strings and fragments.
- For multiple files, use `--json`. Each line is a JSON object with its one-based `input` number. Successful records contain Markdown, the image count and the number of cleaned links. Check for `warning` and `error` fields. Review the text, byline and links before sharing.
- Success returns 0. An article with no extractable body returns 1. Argument and input errors take precedence and return 2. Short or partial articles still produce output with a warning when text is available.

## Use the extractor independently

[src/extractor](src/extractor) depends only on parse5. Use it in Node.js or a TypeScript-capable browser build. Save this example as an `.mjs` file at the project root and run it with Node.js 24.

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

Metadata, images, links and standard link cleaning default to true. Results include `title`, `author`, `date`, `images` (count), `cleanedLinks` (cleanup count), `body` (Markdown body), `markdown` (complete export) and an optional `warning`. Warnings `short` and `partial` retain output. Warnings `missing`, `verification`, `oversize` and `complex` indicate an empty export.

## Quality checks

```sh
npm test
npm run evaluate
npm run build
```

The test suite covers extraction, formatting, input isolation, decoding and filenames. The evaluation compares thirteen original Chinese fixtures against [explicit checks](tests/cases.ts). It counts required body and formatting fragments present, noise fragments absent, exact metadata fields (including expected blanks) and matching warning states. It reports mismatches and exits with a nonzero status on a regression. To add coverage, write a local HTML file in [tests/fixtures](tests/fixtures) and add its expectations to the cases file. This small regression suite does not measure accuracy across the web.

For browser checks, serve the app on port 4315 and run these commands in a second terminal. The test uses the loopback port of the opened page, so you can change the example URL to match your preview port. It needs local Chrome and Playwright CLI, uses a separate browser session, writes and reads clipboard test data, and saves downloads under `output/playwright/`.

```sh
npx --yes --package @playwright/cli@0.1.27 playwright-cli --session web2context4315 open http://127.0.0.1:4315/
npx --yes --package @playwright/cli@0.1.27 playwright-cli --session web2context4315 run-code --filename=tests/browser.js
npx --yes --package @playwright/cli@0.1.27 playwright-cli --session web2context4315 close
```

## Credits

Inspired by [webxtract](https://github.com/taehnkim/webxtract). Web2Context uses its own rule-based extractor, [markdown-it](https://github.com/markdown-it/markdown-it) for preview and [Lucide](https://lucide.dev/) for interface icons. Released under the [MIT License](LICENSE) by Web2Context contributors.

## Start the local extractor

Use Node.js 24 or later and npm. Run these commands in the repository root.

```sh
npm ci
npm run dev
```

Open [http://127.0.0.1:4315](http://127.0.0.1:4315). Both development and preview servers bind to loopback and exit if the port is occupied. To inspect the static build, stop the dev server, run `npm run build`, then `npm run preview`. Serve the build over HTTP so the browser can start the worker.

---

[Field guide](https://lttlin.github.io/tools/web2context/) · [Other projects](https://lttlin.github.io/)
