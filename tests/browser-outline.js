// Run in its own headless Playwright CLI session against the loopback build.
async page => {
  const origin = new URL(page.url()).origin
  if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin)) throw new Error('Open the local preview first')
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route(/^https?:/, route => {
    if (route.request().url().startsWith(origin + '/')) return route.continue()
    errors.push('External request')
    return route.abort()
  })
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin })
  const check = (ok, message) => { if (!ok) throw new Error(message) }
  const el = selector => page.locator(selector)
  const click = selector => el(selector).click()
  const key = key => page.keyboard.press(key)
  const focused = selector => page.evaluate(s => document.activeElement.matches(s), selector)
  const markdown = () => el('#raw').textContent()
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText())
  const toggle = '#outline-toggle'
  const jump = async index => {
    await click(toggle)
    await click('#outline [data-index="' + index + '"]')
  }
  const loadDemo = async () => {
    await click('#sample')
    await click('[data-demo=outline]')
    await el('#prose [data-section="5"]').waitFor()
  }
  const visible = async selector => el(selector).evaluate(target => {
    const pane = target.closest('#article, #raw').getBoundingClientRect()
    const box = target.getBoundingClientRect()
    return box.top >= pane.top && box.bottom <= pane.bottom + 1
  })
  const fits = () => page.evaluate(() => [document.documentElement, ...document.querySelectorAll(
    '#result, #result .pane-head, #outline-bar, #outline, #article, #raw')].every(n => n.scrollWidth <= n.clientWidth + 1))

  await page.setViewportSize({ width: 1366, height: 850 })
  await page.goto(origin + '/')
  await loadDemo()
  const full = await markdown()
  check(await el('#copy-section').isDisabled() && await el('#outline').isHidden(), 'No initial selection')
  await el(toggle).focus()
  await key('Enter')
  check(await focused('#outline [data-index="0"]'), 'Expected focus on first title')
  check(await el('#outline button').count() === 6, 'Spurious code, article title or note heading')
  await key('End')
  check(await focused('#outline [data-index="5"]'), 'End navigation')
  await key('ArrowUp')
  await key('Enter')
  check(await focused('#prose [data-section="4"]') && await visible('#prose .current-heading'), 'Repeated heading focus')
  check(await el('#prose .current-heading').evaluate(h => h.matches(':focus-visible') &&
    getComputedStyle(h).outlineStyle !== 'none'), 'Heading keyboard focus not visible')
  check((await el('#section-label').textContent()).includes('2.1'), 'Wrong repeated heading')
  await click(toggle)
  check(await focused('#outline [aria-current=location]'), 'Reopen at selected heading')
  await key('Escape')
  check(await focused(toggle) && await el('#outline').isHidden(), 'Escape must return focus')
  await click('#markdown')
  check(await visible('#raw .current-heading') && await markdown() === full, 'Markdown lost position or bytes')
  await click('#copy-section')
  const later = await clipboard()
  check(later.startsWith('### 北岸\n') && later.includes('铆钉') && later.includes('[^1]:') &&
    !/07:00|南岸|\[\^2\]/.test(later), 'Duplicate heading export selected wrong range')

  await click(toggle)
  await key('Home')
  await key('Enter')
  check(await focused('#raw [data-section="0"]') && await visible('#raw .current-heading'), 'Raw jump focus')
  check((await el('#section-scope').textContent()).includes('2 个子节'), 'Missing descendant count')
  await click('#copy-section')
  const parent = await clipboard()
  check(parent.startsWith('## 第一轮读数\n') && parent.includes('### 北岸') && parent.includes('### 南岸') &&
    parent.includes('| 43 | 45 | 44 | 44 |') && parent.includes('```python') && parent.includes('\n```\n') &&
    parent.match(/\[\^2\]:/g)?.length === 1 && parent.includes('\n\n    三次读数') &&
    !/退水后复测|测绘图|utm_source|\[\^1\]/.test(parent), 'Parent export incomplete or contaminated')
  const saving = page.waitForEvent('download')
  await click('#download-section')
  const sectionFile = await saving
  check(sectionFile.suggestedFilename() === '1 第一轮读数.md', 'Missing distinct section filename')
  await sectionFile.saveAs('output/playwright/section.md')
  await click('#copy')
  check(await clipboard() === full, 'Selection changed full copy')
  const savingFull = page.waitForEvent('download')
  await click('#download')
  const fullFile = await savingFull
  check(fullFile.suggestedFilename() === '旧桥下的两把水尺.md', 'Selection changed full filename')
  await fullFile.saveAs('output/playwright/outline-full.md')
  await click('#preview')
  check(await visible('#prose .current-heading'), 'Preview did not follow raw jump')

  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: width === 320 ? 640 : 812 })
    await click(toggle)
    check(await fits(), 'Expanded outline overflow ' + width)
    await key('ArrowDown')
    await key('Enter')
    check(await focused('#prose [data-section="1"]') && await visible('#prose .current-heading'), 'Mobile jump')
    check(await fits(), 'Mobile content or actions overflow ' + width)
    check(await el('#status').evaluate(n => n.clientHeight < 30), 'Clipped status at ' + width)
    await click('#markdown')
    check(await fits() && await visible('#raw .current-heading'), 'Mobile Markdown position')
    await click('#preview')
    await click('#section-reset')
    check(await focused(toggle) && await el('#download-section').isDisabled() &&
      await el('.current-heading').count() === 0 && await el('#article').evaluate(n => n.scrollTop === 0), 'Clear selection')
    await jump(0)
  }

  await page.evaluate(() => {
    navigator.clipboard.writeText = async () => { throw new Error('Clipboard unavailable') }
  })
  await click('#copy-section')
  await el('#manual-copy').waitFor()
  check(await focused('#manual-text') && await el('#manual-text').evaluate(t =>
    t.selectionStart === 0 && t.selectionEnd === t.value.length) && await el('#manual-text').inputValue() === parent, 'Manual section copy')
  await key('Escape')
  check(await focused('#copy-section'), 'Manual copy focus not restored')
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => new Promise((_, reject) => {
      window.rejectCopy = () => reject(new Error('Late rejection'))
    })
  })
  await click('#copy-section')
  await jump(1)
  await page.evaluate(() => window.rejectCopy())
  check(await el('#manual-copy').isHidden(), 'Late rejection stole focus from a different section')
  await click('#copy')
  await jump(4)
  await page.evaluate(() => { window.rejectCopy(); delete navigator.clipboard.writeText })
  check(await focused('#prose [data-section="4"]') && await el('#raw').isHidden(), 'Late full copy selected a different scope')

  await el('#source').fill('<article><h1>无分节</h1><p>短文</p></article>')
  check(await el('#outline-bar').isHidden() && await el('#copy-section').isDisabled() &&
    await el('#download-section').isDisabled() && await el('#outline button').count() === 0, 'Stale outline during edit')
  await el('#title').getByText('无分节', { exact: true }).waitFor()
  check(await el(toggle).isDisabled() && await el('#copy').isEnabled(), 'Heading-free document state')
  await click('#clear')
  check(await focused('#source') && await el('#outline-bar').isHidden() && await el('#copy').isDisabled(), 'Clear state')
  await el('#file').setInputFiles('examples/outline.html')
  await el('#prose [data-section="5"]').waitFor()
  check(await el('#copy-section').isDisabled(), 'Old selection revived on import')
  await jump(1)
  await click('#settings')
  await page.getByLabel('移除全部查询参数和片段').check()
  await click('#options [type=submit]')
  await el('#prose [data-section="5"]').waitFor()
  check(await el('#download-section').isDisabled(), 'Settings retained a stale selection')
  await jump(1)
  await click('#copy-section')
  check(!(await clipboard()).includes('day=8'), 'Section ignored strict cleanup')

  await el('#source').fill('<article><h1>长稿</h1><h2>甲</h2><p>' + '长段文字'.repeat(41000) + '</p><h2>乙</h2>结尾</article>')
  await key('Control+Enter')
  await el('#prose.plain').waitFor()
  await jump(1)
  check(await visible('#prose .current-heading'), 'Plain fallback failed to navigate')
  await click('#copy-section')
  check(await clipboard() === '## 乙\n\n结尾\n', 'Large article range')
  await click('#sample')
  await click('[data-demo=verify]')
  await page.getByRole('heading', { name: '可能是验证页' }).waitFor()
  check(await el('#outline-bar').isHidden() && await el('#download-section').isDisabled(), 'Invalid article exports')
  check(!errors.length, errors.join(', '))
  return 'Outline, repeated headings, keyboard focus, view switching, mobile, section and full exports, invalidation and recovery passed'
}
