(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})();var l={xmlns:`http://www.w3.org/2000/svg`,width:24,height:24,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,"stroke-width":2,"stroke-linecap":`round`,"stroke-linejoin":`round`},u=([e,t,n])=>{let r=document.createElementNS(`http://www.w3.org/2000/svg`,e);return Object.keys(t).forEach(e=>{t[e]!=null&&r.setAttribute(e,String(t[e]))}),n?.length&&n.forEach(e=>{let t=u(e);r.appendChild(t)}),r},d=(e,t={})=>u([`svg`,{...l,...t},e]),f=(...e)=>{let t=new Set;for(let n of e)if(typeof n==`string`)for(let e of n.split(/\s+/))e&&t.add(e);return[...t].join(` `)},i=e=>{if(typeof e!=`object`||!e)return!1;for(let t in e)if(Object.prototype.hasOwnProperty.call(e,t)&&(t.startsWith(`aria-`)||t===`role`||t===`title`)&&e[t]!=null)return!0;return!1},a=e=>{let t=``,n=!1;for(let r of e)r===`-`||r===`_`||r<=` `?n=t.length>0:(t.length===0?t+=r.toLowerCase():t+=n?r.toUpperCase():r,n=!1);return t},o=e=>{let t=a(e);return t.charAt(0).toUpperCase()+t.slice(1)},s=e=>typeof e==`string`?e.split(` `).filter(Boolean):!e||!e.class?[]:e.class&&typeof e.class==`string`?e.class.split(` `).filter(Boolean):e.class&&Array.isArray(e.class)?e.class.filter(Boolean):[],c=(e,{nameAttr:t,icons:n,attrs:r})=>{let a=e.getAttribute(t);if(a==null)return;let c=n[o(a)];if(!c)return console.warn(`${e.outerHTML} icon name was not found in the provided icons object.`);let u=(e=>Array.from(e.attributes).reduce((e,t)=>(e[t.name]=t.value,e),{}))(e),p=i(u)||i(r)?{}:{"aria-hidden":`true`},m={...l,"data-lucide":a,...p,...r,...u},h=s(u),g=s(r),_=f(`lucide`,`lucide-${a}`,...h,...g);_&&Object.assign(m,{class:_});let v=d(c,m);return e.parentNode?.replaceChild(v,e)},e=[[`path`,{d:`M12 5v16`}],[`path`,{d:`M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z`}]],t=[[`path`,{d:`M8 2v3`}],[`path`,{d:`M16 2v3`}],[`rect`,{x:`3`,y:`3`,width:`18`,height:`18`,rx:`2`}],[`path`,{d:`M3 9h18`}],[`path`,{d:`M8 13h.01`}],[`path`,{d:`M12 13h.01`}],[`path`,{d:`M16 13h.01`}],[`path`,{d:`M8 17h.01`}],[`path`,{d:`M12 17h.01`}],[`path`,{d:`M16 17h.01`}]],n=[[`path`,{d:`m6 9 6 6 6-6`}]],r=[[`circle`,{cx:`12`,cy:`12`,r:`10`}],[`path`,{d:`m16 9-5.5 5.5L8 12`}]],p=[[`circle`,{cx:`12`,cy:`12`,r:`10`}],[`path`,{d:`M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5`}],[`path`,{d:`M12 17h.01`}]],m=[[`path`,{d:`m18 16 4-4-4-4`}],[`path`,{d:`m6 8-4 4 4 4`}],[`path`,{d:`m14.5 4-5 16`}]],h=[[`rect`,{width:`14`,height:`14`,x:`8`,y:`8`,rx:`2`,ry:`2`}],[`path`,{d:`M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2`}]],g=[[`path`,{d:`M12 15V3`}],[`path`,{d:`M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4`}],[`path`,{d:`m7 10 5 5 5-5`}]],_=[[`path`,{d:`M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0`}],[`circle`,{cx:`12`,cy:`12`,r:`3`}]],v=[[`path`,{d:`M4 12.15V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2h-3.35`}],[`path`,{d:`M14 2v5a1 1 0 0 0 1 1h5`}],[`path`,{d:`m5 16-3 3 3 3`}],[`path`,{d:`m9 22 3-3-3-3`}]],y=[[`path`,{d:`M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z`}],[`path`,{d:`M14 2v5a1 1 0 0 0 1 1h5`}],[`path`,{d:`M10 9H8`}],[`path`,{d:`M16 13H8`}],[`path`,{d:`M16 17H8`}]],b=[[`path`,{d:`M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z`}],[`path`,{d:`M14 2v5a1 1 0 0 0 1 1h5`}],[`path`,{d:`M12 12v6`}],[`path`,{d:`m15 15-3-3-3 3`}]],ee=[[`path`,{d:`M13 5h8`}],[`path`,{d:`M13 12h8`}],[`path`,{d:`M13 19h8`}],[`path`,{d:`m3 17 2 2 4-4`}],[`path`,{d:`m3 7 2 2 4-4`}]],te=[[`path`,{d:`M8 5h13`}],[`path`,{d:`M13 12h8`}],[`path`,{d:`M13 19h8`}],[`path`,{d:`M3 10a2 2 0 0 0 2 2h3`}],[`path`,{d:`M3 5v12a2 2 0 0 0 2 2h3`}]],ne=[[`path`,{d:`M15 3h6v6`}],[`path`,{d:`m21 3-7 7`}],[`path`,{d:`m3 21 7-7`}],[`path`,{d:`M9 21H3v-6`}]],re=[[`path`,{d:`m14 10 7-7`}],[`path`,{d:`M20 10h-6V4`}],[`path`,{d:`m3 21 7-7`}],[`path`,{d:`M4 14h6v6`}]],ie=[[`path`,{d:`M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401`}]],ae=[[`path`,{d:`M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z`}],[`path`,{d:`m9 12 2 2 4-4`}]],oe=[[`path`,{d:`M10 5H3`}],[`path`,{d:`M12 19H3`}],[`path`,{d:`M14 3v4`}],[`path`,{d:`M16 17v4`}],[`path`,{d:`M21 12h-9`}],[`path`,{d:`M21 19h-5`}],[`path`,{d:`M21 5h-7`}],[`path`,{d:`M8 10v4`}],[`path`,{d:`M8 12H3`}]],se=[[`circle`,{cx:`12`,cy:`12`,r:`4`}],[`path`,{d:`M12 2v2`}],[`path`,{d:`M12 20v2`}],[`path`,{d:`m4.93 4.93 1.41 1.41`}],[`path`,{d:`m17.66 17.66 1.41 1.41`}],[`path`,{d:`M2 12h2`}],[`path`,{d:`M20 12h2`}],[`path`,{d:`m6.34 17.66-1.41 1.41`}],[`path`,{d:`m19.07 4.93-1.41 1.41`}]],ce=[[`path`,{d:`m16 16-3 3 3 3`}],[`path`,{d:`M3 12h14.5a1 1 0 0 1 0 7H13`}],[`path`,{d:`M3 19h6`}],[`path`,{d:`M3 5h18`}]],le=[[`path`,{d:`M10 11v6`}],[`path`,{d:`M14 11v6`}],[`path`,{d:`M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6`}],[`path`,{d:`M3 6h18`}],[`path`,{d:`M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2`}]],ue=[[`path`,{d:`m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3`}],[`path`,{d:`M12 9v4`}],[`path`,{d:`M12 17h.01`}]],de=[[`path`,{d:`M12 3v12`}],[`path`,{d:`m17 8-5-5-5 5`}],[`path`,{d:`M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4`}]],et=[[`circle`,{cx:`12`,cy:`8`,r:`5`}],[`path`,{d:`M20 21a8 8 0 0 0-16 0`}]],tt=[[`path`,{d:`m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72`}],[`path`,{d:`m14 7 3 3`}],[`path`,{d:`M5 6v4`}],[`path`,{d:`M19 14v4`}],[`path`,{d:`M10 2v2`}],[`path`,{d:`M7 8H3`}],[`path`,{d:`M21 16h-4`}],[`path`,{d:`M11 3H9`}]],nt=[[`path`,{d:`M18 6 6 18`}],[`path`,{d:`m6 6 12 12`}]],rt=({icons:e={},nameAttr:t=`data-lucide`,attrs:n={},root:r=document,inTemplates:i}={})=>{if(!Object.values(e).length)throw Error(`Please provide an icons object.
If you want to use all the icons you can import it like:
 \`import { createIcons, icons } from 'lucide';
lucide.createIcons({icons});\``);if(r===void 0)throw Error("`createIcons()` only works in a browser environment.");if(Array.from(r.querySelectorAll(`[${t}]`)).forEach(r=>c(r,{nameAttr:t,icons:e,attrs:n})),i&&Array.from(r.querySelectorAll(`template`)).forEach(r=>rt({icons:e,nameAttr:t,attrs:n,root:r.content,inTemplates:i})),t===`data-lucide`){let t=r.querySelectorAll(`[icon-name]`);t.length>0&&(console.warn(`[Lucide] Some icons were found with the now deprecated icon-name attribute. These will still be replaced for backwards compatibility, but will no longer be supported in v1.0 and you should switch to data-lucide`),Array.from(t).forEach(t=>c(t,{nameAttr:`icon-name`,icons:e,attrs:n})))}},it=new URL(`river-CN56Y6Aj.webp`,import.meta.url).href;function at(e){let t=new Uint8Array(e,0,Math.min(2048,e.byteLength)),n=t[0]===255&&t[1]===254?`utf-16le`:t[0]===254&&t[1]===255?`utf-16be`:t[0]===239&&t[1]===187&&t[2]===191?`utf-8`:``,r=new TextDecoder().decode(t).match(/<meta\s[^>]*?charset\s*=\s*["']?([\w-]+)/i)?.[1];try{return new TextDecoder(n||r||`utf-8`,{fatal:!0}).decode(e)}catch{try{return new TextDecoder(`utf-8`,{fatal:!0}).decode(e)}catch{return new TextDecoder(`gb18030`,{fatal:!0}).decode(e)}}}function ot(e,t,n){let{sections:r,references:i,definitions:a}=t,o=Array.from(new Set(n)).filter(e=>Number.isInteger(e)&&e>=0&&e<r.length).sort((e,t)=>e-t),s=[],c=[],l=new Set,u=0,d=-1;for(let t of o){if(t<=d)continue;let n=r[t];s.push(t),d=t+n.descendants,u+=n.descendants+1,c.push(e.slice(n.start,n.end));for(let e=n.firstRef;e<n.afterRefs;e++)l.add(i[e])}for(let e of l)c.push(a[e-1]);let f=c.length?c.join(`

`)+`
`:``;return{roots:s,sectionCount:u,noteCount:l.size,markdown:f}}var x=document.querySelector(`#source`),st=document.querySelector(`#editor`),ct=document.querySelector(`#highlight`),S=document.querySelector(`#overlay`),lt=document.querySelector(`#wrap`);function C(e){return e.replaceAll(`&`,`&amp;`).replaceAll(`<`,`&lt;`).replaceAll(`>`,`&gt;`)}function ut(e){let t=[],n=0;for(let r of e.matchAll(/<!--.*?-->|<\/?[a-z!][^<>]*>/gi)){let i=r[0];if(t.push(C(e.slice(n,r.index))),i.startsWith(`<!--`))t.push(`<b class="comment">`+C(i)+`</b>`);else{let e=i.match(/^<\/?[^\s>]+/)[0];t.push(`<b>`+C(e)+`</b>`);let n=i.slice(e.length,-1);for(let e of n.match(/"[^"]*"|'[^']*'|[\w:-]+|./gu)??[]){let n=C(e);/^["']/.test(e)?t.push(`<i>`+n+`</i>`):/^\w/.test(e)?t.push(`<em>`+n+`</em>`):t.push(n)}t.push(`<b>&gt;</b>`)}n=r.index+i.length}return t.push(C(e.slice(n))),`<span>`+t.join(``)+`</span>`}function w(){S.scrollTop=x.scrollTop,S.scrollLeft=x.scrollLeft}new ResizeObserver(()=>{S.style.width=x.clientWidth+`px`,S.style.height=x.clientHeight+`px`,w()}).observe(x),x.addEventListener(`scroll`,w),lt.onclick=()=>{let e=st.classList.toggle(`nowrap`);lt.setAttribute(`aria-pressed`,String(!e)),x.wrap=e?`off`:`soft`,w()};var dt={verification:[`可能是验证页`,`未提取验证页内容。请检查有权使用的本地 HTML 是否已包含正文。`],missing:[`未找到正文`,`请提供含正文的 HTML 源码。仅有网址、加载占位符或需脚本渲染的页面无法提取。`],oversize:[`源码过长`,`请将输入缩小到 2,097,152 个字符以内。`],complex:[`网页结构过于复杂`,`表格展开范围过大或网页结构过于复杂，请拆分表格或只保留所需的正文片段。`],partial:[`正文可能不完整`,`网页含有登录或订阅提示，结果可能仅包含部分正文。`],short:[`正文较短`,`提取到的内容较少，请核对原网页是否完整。`]},en={river:`<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <title>新安江畔，等一场晨雾 | 山水手记</title>
  <meta name="author" content="林知远">
</head>
<body>
  <nav>首页 · 行记 · 关于我们</nav>
  <article class="post">
    <h1>新安江畔，等一场晨雾</h1>
    <div class="byline">
      <span class="author">林知远</span>
      <time datetime="2025-04-18">2025年4月18日</time>
    </div>

    <img src="river.webp" alt="晨雾中的新安江与小舟">
    <p>清晨五点半，沿着石阶走到江边。水面上浮着一层薄雾，
    对岸的村庄还没醒，只有一艘小船，慢慢划开了青绿色的江面。</p>

    <h2>从一声橹响开始</h2>
    <p>在皖南的山水之间，时间似乎有了另一种刻度。
    船夫把竹篙往岸边轻轻一点，我们就离开了渡口。</p>
    <blockquote>在江上，山是慢慢展开的，像一卷读不完的画。</blockquote>
    <aside class="ad">限时特惠，立即预订</aside>

    <h2>沿江小记</h2>
    <p>太阳从山脊背后探出头来，几户人家升起炊烟。
    起先分不清哪一缕是烟，哪一缕是雾。直到闻见一阵柴火香，
    才想起自己还没吃早饭。</p>
    <ul>
      <li><strong>清晨</strong>，在老渡口等第一班船。</li>
      <li><strong>上午</strong>，沿着江堤走进白墙黛瓦的小村。</li>
    </ul>
    <p>回程时我又走了一遍来时的石阶。这次看清了，
    最下面的一级没在水里，几尾小鱼正停在那里。</p>
  </article>
  <footer>山水手记 · 更多推荐</footer>
</body>
</html>
`,notes:`<!doctype html>
<html lang="zh">
<head>
  <meta charset="utf-8">
  <title>把雨声写进一张表</title>
  <link rel="canonical" href="https://example.org/notes/rain/">
</head>
<body>
  <header><nav>实验室 / 每周推荐 / 登录</nav></header>
  <main>
    <h1>把雨声写进一张表</h1>
    <p class="post-meta">作者：许禾 · 2025年6月21日</p>
    <section class="article-content">
      <p>我在窗台摆了三只旧搪瓷杯。每次下雨，选一个固定时段，
      用尺子量出水深，再把读数抄到纸上。</p>
      <h2>周六的记录</h2>
      <table>
        <tr><th>位置</th><th>水深（毫米）</th><th>备注</th></tr>
        <tr><td>左侧</td><td>7</td><td>靠近墙角</td></tr>
        <tr><td>中间</td><td>12</td><td>无遮挡</td></tr>
        <tr><td>右侧</td><td>8</td><td>檐下</td></tr>
      </table>
      <h2>算一算平均值</h2>
      <p>把读数放进 <code>depths</code> 数组，求和后除以杯子数量。</p>
      <pre><code class="language-js">const depths = [7, 12, 8]
const sum = depths.reduce((a, b) =&gt; a + b, 0)
console.log(sum / depths.length)</code></pre>
      <p>只用三只杯子就能看出风向对读数的影响。下周打算再试一次，
      把它们挪到院子里。附上<a href="./log">观测笔记</a>。</p>
      <div class="related-posts">猜你喜欢，下一篇</div>
    </section>
  </main>
</body>
</html>
`,library:`<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <title>春日分馆借阅月报 | 邻里书房</title>
  <link rel="canonical" href="https://example.org/library/spring/">
</head>
<body>
  <nav>首页 · 馆藏检索 · 读者登录</nav>
  <article>
    <h1>春日分馆借阅月报</h1>
    <p class="byline">作者：邻里书房 · 2026年4月3日</p>
    <p>三月起，北岸的两间分馆都延长了晚间开放时间。南岸渡口馆仍在修缮，
    两个月均未开放。表中的借阅册次只计算纸质书外借，不含续借和馆内阅览。</p>

    <table>
      <caption>各分馆纸质书借阅情况</caption>
      <colgroup>
        <col align="left">
        <col>
        <col span="2" style="text-align: right">
        <col align="center">
      </colgroup>
      <thead>
        <tr>
          <th rowspan="2">片区</th>
          <th rowspan="2">分馆</th>
          <th colspan="2" scope="colgroup" align="center">借阅册次</th>
          <th rowspan="2">备注</th>
        </tr>
        <tr><th>二月</th><th>三月</th></tr>
      </thead>
      <tbody>
        <tr>
          <th scope="rowgroup" rowspan="2">北岸</th>
          <td>青石桥</td><td>1,340</td><td>1,530</td>
          <td>夜读 | 自习</td>
        </tr>
        <tr>
          <td>槐树里</td><td>860</td><td>940</td>
          <td>亲子共读</td>
        </tr>
      </tbody>
      <tbody>
        <tr>
          <th scope="rowgroup" rowspan="0">南岸</th>
          <td>小河口</td><td>650</td><td>730</td>
          <td>绘本角</td>
        </tr>
        <tr>
          <td>渡口</td><td colspan="2">闭馆</td>
          <td><a href="notice?id=8&amp;utm_source=report">修缮公告</a></td>
        </tr>
      </tbody>
      <tfoot>
        <tr><th colspan="2">合计</th><td>2,850</td><td>3,200</td><td>开放 3 馆</td></tr>
      </tfoot>
    </table>

    <p>青石桥馆三月比二月多借出 190 册。下月我们将试行周末故事会，
    读者可在服务台登记选书建议。</p>
    <aside>扫码关注活动预告</aside>
  </article>
  <footer>网站地图 · 联系我们</footer>
</body>
</html>
`,footnotes:`<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <title>方志里的两座渡口 | 沿河札记</title>
  <link rel="canonical" href="https://example.org/gazette/ferries/">
</head>
<body>
  <article>
    <h1>方志里的两座渡口</h1>
    <p class="byline">作者：苏砚 · 2026年5月12日</p>
    <p>新旧两版县志都写到白沙渡，图上的位置却差了三里。旧志以庙门为起点，
    新志从堤角算起<a id="r7" role="doc-noteref" href="#distance">[7]</a>。如果把两处起点叠在一起，
    渡口便像是搬过一次。</p>

    <h2>从旧地名找线索</h2>
    <p>沿堤北行，石阶尽头有块刻着「北埠」的条石<sup id="r2"><a href="#fn-2">2</a></sup>。
    村里人说，夏天水涨时，船才靠在这里。</p>
    <p>回到旧图，把两段里程折成同一把尺子<sup id="r7b"><a href="#distance">7</a></sup>，
    两处石阶正好在同一条航线上。</p>
  </article>

  <footer>
    <ol class="footnotes">
      <li id="fn-2">「埠」指临水停船的地方。<a href="#r2">↩</a></li>
      <li id="fn-3">未在本文引用的抄本校记。</li>
    </ol>
    <aside id="distance" role="doc-footnote">
      <p>旧志所记为<strong>沿堤里程</strong>，并非直线距离。</p>
      <p>参见<a href="map?sheet=4&amp;utm_source=index">卷四舆图</a>。
        <a role="doc-backlink" href="#r7">返回正文</a>
        <a role="doc-backlink" href="#r7b">返回下文</a>
      </p>
    </aside>
    沿河札记 · 联系编辑
  </footer>
</body>
</html>
`,outline:`<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <title>旧桥下的两把水尺 | 沿河札记</title>
  <link rel="canonical" href="https://example.org/field/bridge/">
</head>
<body>
  <article>
    <h1>旧桥下的两把水尺</h1>
    <p class="byline">作者：沿河观测组 · 2026年6月8日</p>
    <p>桥北的石阶上嵌着一把铸铁尺，桥南树着一把新刷的木尺。雨停后，
    我们带着旧桥的测绘图<a role="doc-noteref" href="#plan">1</a>，想看看两把尺上的水位能否对得上。</p>

    <h2>第一轮读数</h2>
    <p>早上七点，两组人同时站到桥下。水面还在晃动，大家约好每分钟记一次，
    连记三次，取中间值<a role="doc-noteref" href="#middle">2</a>。记录时一律用厘米。</p>
    <h3>北岸</h3>
    <p>桥洞里有回水。第一阵浪花擦过铁尺时，水线刚好盖住了红色的刻度。</p>
    <table>
      <tr><th>07:00</th><th>07:01</th><th>07:02</th><th>中间值<sup><a href="#middle">2</a></sup></th></tr>
      <tr><td>43</td><td>45</td><td>44</td><td>44</td></tr>
    </table>
    <p>当天的潮痕和水尺照片收在<a href="log?day=8&amp;utm_source=field">北岸记录册</a>里。</p>
    <h3>南岸</h3>
    <p>南岸水面平一些。把三次读数排好，第二个数就是要记到总表里的值。</p>
    <pre><code class="language-python"># 取中间值
readings = [47, 46, 48]
print(sorted(readings)[1])</code></pre>
    <p>同一条河，两岸差了三厘米。我们先把疑问记在页边，等水退下去再看。</p>

    <h2>退水后复测</h2>
    <p>午后水位低了，木尺的底端露出了水面。我们沿桥走了一个来回，
    分别量了两把尺的零点到桥面石的距离。</p>
    <h3>北岸</h3>
    <p>石阶比图上多出一层水泥，铁尺的位置却没变。旧图<a role="doc-noteref" href="#plan">1</a>上的铆钉仍然找得到。</p>
    <h3>南岸</h3>
    <p>新木尺的零点比铁尺低了三厘米。把早上的读数换到同一条基准线上，
    两岸的记录就对上了。下次出门，除了记水位，还得把尺子的零点一起画下来。</p>
  </article>

  <aside role="doc-footnote" id="plan">测绘图取自观测组自绘的旧桥剖面图。</aside>
  <aside role="doc-footnote" id="middle">
    <p>中间值指按大小排序后的第二个读数。</p>
    <p>三次读数都保留在原始记录中。</p>
  </aside>
</body>
</html>
`,verify:`<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>安全验证</title>
</head>
<body>
  <main>
    <h1>请完成安全验证</h1>
    <p>访问频率异常，请先完成下方验证后再继续浏览。</p>
    <form><input name="captcha"><button>提交验证</button></form>
  </main>
</body>
</html>
`};rt({icons:{BookOpen:e,CalendarDays:t,ChevronDown:n,CircleCheck:r,CircleHelp:p,CodeXml:m,Copy:h,Download:g,Eye:_,FileCode2:v,FileText:y,FileUp:b,Maximize2:ne,Minimize2:re,ListChecks:ee,ListTree:te,Moon:ie,ShieldCheck:ae,SlidersHorizontal:oe,Sun:se,Trash2:le,TriangleAlert:ue,Upload:de,UserRound:et,WandSparkles:tt,WrapText:ce,X:nt},attrs:{"aria-hidden":`true`}});var T=e=>document.getElementById(e),E=T(`source`),D=T(`file`),O=T(`copy`),k=T(`download`),A=T(`extract`),j=T(`options`),tn=T(`preferences`),M=T(`choices`),N=T(`raw`),nn=T(`article`),rn=T(`stats`),P=function(){let e=e=>document.getElementById(e),t=e(`outline-bar`),n=e(`outline-toggle`),r=e(`outline`),i=e(`outline-hint`),a=e(`article`),o=e(`prose`),s=e(`raw`),c=e(`section-label`),l,u=-1,d=!1,f;function p(t){e(`section-info`).hidden=e(`section-actions`).hidden=!t;for(let n of e(`section-actions`).querySelectorAll(`button`))n.disabled=!t;i.hidden=!!t,c.textContent=c.title=t?t.number+`　`+t.label:``,e(`section-scope`).textContent=t?.descendants?`含 `+t.descendants+` 个子节`:``}function m(){return!r.hidden&&(r.hidden=!0,n.setAttribute(`aria-expanded`,`false`),r.contains(document.activeElement)&&n.focus(),!0)}function h(){f&&=(f.classList.remove(`current-heading`),f.removeAttribute(`tabindex`),f.tagName===`SPAN`&&f.replaceWith(f.textContent),void 0)}function g(t){h();let n=l?.outline.sections[u];if(!l||!n)return;let r=d?s:a;if(d||!l.preview){let e=d?l.markdown:l.body,t=(d?e.length-l.body.length-1:0)+n.start,r=e.indexOf(`
`,t),i=r<0?e.length:r;f=document.createElement(`span`),f.dataset.section=String(u),f.textContent=e.slice(t,i),(d?s:o).replaceChildren(e.slice(0,t),f,e.slice(i))}else f=o.querySelector(`[data-section="`+u+`"]`)??void 0;f&&(f.classList.add(`current-heading`),f.tabIndex=-1,t&&(f.focus({preventScroll:!0}),e(`result`).scrollIntoView({block:`nearest`})),r.scrollTop+=f.getBoundingClientRect().top-r.getBoundingClientRect().top-18)}return n.onclick=()=>{if(!(m()||!l||n.disabled)){if(!r.childElementCount){let e=document.createDocumentFragment();for(let[t,n]of l.outline.sections.entries()){let r=document.createElement(`button`);r.dataset.index=String(t),r.style.paddingInlineStart=12+16*(n.number.split(`.`).length-1)+`px`;let i=document.createElement(`span`);i.textContent=n.number;let a=document.createElement(`span`);a.textContent=r.title=n.label,r.append(i,a),e.append(r)}r.append(e)}r.hidden=!1,n.setAttribute(`aria-expanded`,`true`),r.children[Math.max(0,u)].focus()}},r.onclick=e=>{let t=e.target.closest(`button`);t&&function(e){let t=l?.outline.sections[e];t&&(r.children[u]?.removeAttribute(`aria-current`),u=e,r.children[e].setAttribute(`aria-current`,`location`),m(),p(t),g(!0))}(Number(t.dataset.index))},r.onkeydown=e=>{let t=Number(e.target.dataset.index),n=r.childElementCount-1,i=e.key===`ArrowDown`?Math.min(n,t+1):e.key===`ArrowUp`?Math.max(0,t-1):e.key===`Home`?0:e.key===`End`?n:-1;i!==-1&&(e.preventDefault(),r.children[i].focus())},e(`section-reset`).onclick=()=>{m(),h(),r.children[u]?.removeAttribute(`aria-current`),u=-1,p(),a.scrollTop=s.scrollTop=0,n.focus()},{reset:function(a){m(),l=a,u=-1,f=void 0,p(),r.replaceChildren();let s=l?.outline.sections.length??0;t.hidden=!l,n.disabled=!s,e(`outline-count`).textContent=s?String(s):``,i.textContent=s?`选择标题，定位并导出小节`:`正文没有小节标题`,o.classList.toggle(`plain`,!!a&&!a.preview)},close:m,show(e){d=e,g(!1)},selection(){return l?.outline.sections[u]},markdown(){return l?function(e,t,n){return ot(e,t,[n]).markdown}(l.body,l.outline,u):``}}}(),F=function(e){let t=e=>document.getElementById(e),n=t(`combine-open`),r=t(`combine-dialog`),i=t(`combine-list`),a=t(`combine-preview`),o=t(`combine-range`),s=t(`combine-feedback`),c=t(`combine-clear`),l=t(`copy-selection`),u=t(`download-selection`),d,f,p=0,m=0,h=[];function g(){o.tabIndex=o.scrollHeight>o.clientHeight?0:-1}function _(e){p++,f=e,s.textContent=``;let r=e?.picked??0,i=t(`combine-count`);i.textContent=r?String(r):``,i.hidden=!r,n.setAttribute(`aria-label`,r?`组合小节，已选 `+r+` 项`:`组合小节`),t(`combine-picked`).textContent=`已选 `+r+` 项`,c.disabled=l.disabled=u.disabled=!r,t(`combine-summary`).textContent=r&&e?`导出 `+e.roots.length+` 段 · 共 `+e.sectionCount+` 节 · `+e.noteCount+` 条脚注`:`尚未选择小节`;let m=e?.markdown??``;a.value!==m&&(a.value=m,a.setSelectionRange(0,0),a.scrollTop=0),t(`combine-size`).textContent=m?m.trimEnd().length.toLocaleString(`zh-CN`)+` 字符`:``;let _=e?.range??``;if(o.textContent!==_&&(o.textContent=_,o.scrollTop=0),o.hidden=!r,r&&g(),!d||!e)return;let v=d.sections,y=-1,b=0;for(let[t,n]of h.entries()){t===e.roots[b]&&(y=e.roots[b++]);let r=y>=0&&t>y&&t<=y+v[y].descendants,i=n.parentElement,a=i.lastElementChild,o=v[t].descendants,s=r?`随 `+v[y].number+` 导出`:o?`含 `+o+` 个子节`:``;a.textContent!==s&&(a.textContent=s),i.classList.toggle(`covered`,r)}}function v(e){h[m].tabIndex=-1,m=e,h[m].tabIndex=0}return new ResizeObserver(g).observe(o),i.addEventListener(`focusin`,e=>{e.target instanceof HTMLInputElement&&v(Number(e.target.dataset.index))}),i.onkeydown=e=>{if(!(e.target instanceof HTMLInputElement))return;let t=h.length-1,n=e.key===`ArrowDown`?Math.min(m+1,t):e.key===`ArrowUp`?Math.max(m-1,0):e.key===`Home`?0:e.key===`End`?t:-1;n!==-1&&(e.preventDefault(),h[n].focus())},i.onchange=e=>{let t=e.target;d&&t instanceof HTMLInputElement&&(v(Number(t.dataset.index)),_(d.set(m,t.checked)))},c.onclick=()=>{if(d){for(let e of h)e.checked=!1;_(d.clear()),h[0].focus()}},l.onclick=async()=>{if(!f?.markdown||!r.open)return;let e=++p;try{await navigator.clipboard.writeText(f.markdown),r.open&&e===p&&(s.textContent=`已复制所选 Markdown`)}catch{if(!r.open||e!==p)return;a.focus(),a.select(),s.textContent=`已选中预览，请使用系统复制或按 ⌘ / Ctrl + C`}},u.onclick=()=>{d&&f?.markdown&&r.open&&(p++,e(f.markdown,d.name),s.textContent=`已生成 Markdown 文件`)},r.onclose=()=>{r.open||(p++,h.length&&n.focus({preventScroll:!0}))},{reset(e){r.open&&r.close(),d=e?.outline.sections.length?function(e){let{outline:t,body:n,title:r}=e,i=new Set;function a(){let e=ot(n,t,i),r=e.roots.map(e=>{let n=t.sections[e],r=n.descendants?`（含 `+n.descendants+` 个子节）`:``;return n.number+` `+n.label+r}).join(`、`);return{...e,range:r,picked:i.size}}return{sections:t.sections,name:`所选小节-`+(r||`未命名`),snapshot:a,set(e,n){return Number.isInteger(e)&&t.sections[e]&&(n?i.add(e):i.delete(e)),a()},clear(){return i.clear(),a()}}}(e):void 0,n.disabled=n.hidden=!d,i.replaceChildren(),h.length=0,m=0,_()},show(){d&&!r.open&&(p++,h.length||(function(e){let t=document.createDocumentFragment();for(let[n,r]of e.entries()){let e=document.createElement(`label`);e.style.setProperty(`--depth`,String(r.number.split(`.`).length-1));let i=document.createElement(`input`);i.type=`checkbox`,i.dataset.index=String(n),i.tabIndex=n===0?0:-1;let a=document.createElement(`small`);a.id=`combine-scope-`+n,i.setAttribute(`aria-label`,r.number+` `+r.label),i.setAttribute(`aria-describedby`,a.id);let o=document.createElement(`span`);o.textContent=r.number;let s=document.createElement(`span`);s.textContent=r.label,e.append(i,o,s,a),h.push(i),t.append(e)}i.append(t)}(d.sections),_(d.snapshot())),s.textContent=``,r.showModal(),h[m].focus())}}}(nr),I=T(`manual-copy`),L=T(`manual-text`);I.onclose=()=>{L.value=``};var R=new ResizeObserver(e=>{for(let{target:t}of e)t.scrollWidth>t.clientWidth?t.setAttribute(`tabindex`,`0`):t.removeAttribute(`tabindex`)}),z,B,V={},H=!1,an,U=0,W,on,sn,G;function K(e){let t=T(`toast`);t.textContent=e,t.hidden=!1,clearTimeout(an),an=window.setTimeout(()=>{t.hidden=!0},2400)}function q(e,t){T(`status`).dataset.state=e,T(`status`).querySelector(`span`).textContent=t}function J(e){H=e,T(`markdown`).setAttribute(`aria-pressed`,String(e)),T(`preview`).setAttribute(`aria-pressed`,String(!e)),N.hidden=!B||!e,nn.hidden=!B||e,T(`placeholder`).hidden=!!B,P.show(e)}function Y(e,t){B=void 0,P.reset(),F.reset(),I.open&&I.close(),T(`toast`).hidden=!0,O.disabled=k.disabled=!0,T(`placeholder`).querySelector(`h3`).textContent=e,T(`placeholder`).querySelector(`p`).textContent=t,T(`warning`).hidden=!0,R.disconnect();for(let e of[rn,N,T(`prose`),T(`title`),T(`author`),T(`date`)])e.textContent=``;J(H)}function cn(e,t){q(`warn`,e),Y(e,t)}function X(){clearTimeout(sn),clearTimeout(on),W?.terminate(),W=void 0}function ln(e=!1){if(X(),!E.value.trim())return;q(`idle`,`正在提取…`);let t=new Worker(new URL(new URL(`worker-ZMmLiugm.js`,import.meta.url).href,``+import.meta.url),{type:`module`});function n(){W===t&&(X(),cn(`提取失败`,`解析超时或发生错误，请尝试更短的 HTML 片段。`))}W=t,t.onerror=n,on=window.setTimeout(n,1e4),t.onmessage=n=>{W===t&&(X(),function(e){if(!e.markdown)return cn(...dt[e.warning||`missing`]);B=e,P.reset(e),F.reset(e),O.disabled=k.disabled=!1;let t=e.warning&&dt[e.warning],n=t?t[0]:`提取成功`;q(t?`warn`:`ok`,e.cleanedLinks?n+` · 已清理 `+e.cleanedLinks+` 个链接`:n),T(`warning`).hidden=!t,T(`warning`).querySelector(`span`).textContent=t?.[1]||``,N.textContent=e.markdown,T(`title`).textContent=e.title,T(`title`).hidden=!e.title,T(`author`).textContent=e.author,T(`date`).textContent=e.date,T(`author`).parentElement.hidden=!e.author,T(`date`).parentElement.hidden=!e.date,T(`details`).hidden=!(e.author||e.date),R.disconnect(),T(`prose`).innerHTML=e.preview,T(`prose`).querySelectorAll(`table`).forEach(e=>R.observe(e));let r=T(`prose`).querySelector(`.illustration`);if(r){let e=new Image;e.alt=r.textContent||``,e.src=it,r.replaceWith(e)}e.preview||(T(`prose`).textContent=e.body),rn.textContent=e.markdown.trim().length.toLocaleString(`zh-CN`)+` 字符　·　`+e.images+` 张图片`,J(H),N.scrollTop=nn.scrollTop=0}(n.data),e&&(T(`input`).classList.remove(`expanded`),$(),matchMedia(`(max-width: 790px)`).matches?T(`result`).scrollIntoView():B&&K(`已重新提取正文`)))},t.postMessage({html:E.value,options:V,illustrate:z===`river`})}function Z(e){G=void 0,X(),function(){let e=x.value,t=!e||e.length>6e4||e.split(`
`,2001).length>2e3;st.classList.toggle(`plain`,t),ct.innerHTML=t?``:e.split(`
`).map(ut).join(``),w()}();let t=E.value,n=!t.trim();T(`badge`).hidden=!z,T(`size`).textContent=t.length.toLocaleString(`zh-CN`)+` 字符`,A.disabled=n,T(`clear`).disabled=!t,n?(q(`idle`,`等待输入`),Y(`等待提取正文`,`在源码区粘贴 HTML，或导入本地网页文件。`)):(Y(`正在提取…`,``),q(`idle`,`正在提取…`),e?ln():sn=window.setTimeout(ln,420))}function un(e,t,n){z=n,V.url=``,E.value=e,T(`name`).textContent=t,E.scrollTop=E.scrollLeft=0,Z(!0)}function dn(e){un(en[e],e+`.html`,e)}async function er(e){if(!e?.length)return;function t(e){G&&Z(!0),K(e)}if(e.length!==1||!/\.html?$/i.test(e[0].name))return t(`请选择一个 .html 或 .htm 文件`);let n=e[0];if(n.size>2097152)return t(`文件超过 2 MiB，请导入较小的文件`);let r=Symbol();G=r,X(),Y(`正在读取文件…`,``),q(`idle`,`正在读取文件…`),A.disabled=!0,T(`clear`).disabled=!1;try{let e=await n.arrayBuffer();if(r!==G)return;let i=at(e);if(!i.trim()||i.includes(`\0`))return t(`文件为空或无法识别，请检查内容`);un(i,n.name),K(`已导入 HTML`)}catch{r===G&&t(`无法读取文件，请尝试另存为 UTF-8 编码`)}}async function tr(e){let t=B,n=P.selection(),r=e?n:void 0;if(!t||e&&!r)return;let i=r?P.markdown():t.markdown,a=++U,o=()=>a===U&&t===B&&n===P.selection();try{await navigator.clipboard.writeText(i),o()&&K(r?`已复制第 `+r.number+` 节 Markdown`:`已复制 Markdown`)}catch{if(!o())return;r?(L.value=i,I.showModal(),L.focus(),L.select()):(J(!0),window.getSelection()?.selectAllChildren(N),K(`已选中 Markdown，请按 ⌘ / Ctrl + C 复制`))}}function nr(e,t){if(!e)return;let n=document.createElement(`a`);n.href=URL.createObjectURL(new Blob([e],{type:`text/markdown;charset=utf-8`})),n.download=function(e){let t=e.replace(/[\\/:*?"<>|\p{Cc}\p{Cf}]/gu,``).replace(/^[. ]+|[. ]+$/g,``);return(Array.from(t).slice(0,70).join(``)||`web2context`)+`.md`}(t),n.click(),window.setTimeout(()=>URL.revokeObjectURL(n.href),5e3)}function Q(e){M.hidden=!e,T(`sample`).setAttribute(`aria-expanded`,String(e))}E.addEventListener(`paste`,()=>{let e=E.selectionStart===0&&E.selectionEnd===E.value.length;(z||e)&&(z&&E.select(),E.value&&(V.url=``),T(`name`).textContent=`粘贴的 HTML`)}),E.addEventListener(`input`,()=>{E.value.trim()?z&&(T(`name`).textContent=`编辑中的 HTML`):(V.url=``,T(`name`).textContent=`未命名.html`),z=void 0,Z(!1)}),T(`clear`).onclick=()=>{un(``,`未命名.html`),T(`result`).classList.remove(`expanded`),$(),E.focus()},A.onclick=()=>ln(!0),T(`preview`).onclick=()=>J(!1),T(`markdown`).onclick=()=>J(!0),/Mac|iPhone|iPad/.test(navigator.platform)||(A.querySelector(`kbd`).textContent=`Ctrl ↵`),T(`import`).onclick=()=>D.click(),D.onchange=()=>{er(D.files),D.value=``},window.addEventListener(`dragover`,e=>{e.dataTransfer?.types.includes(`Files`)&&(e.preventDefault(),T(`drop`).hidden=!1)}),window.addEventListener(`dragleave`,e=>{e.relatedTarget||(T(`drop`).hidden=!0)}),window.addEventListener(`drop`,e=>{e.dataTransfer?.types.includes(`Files`)&&(e.preventDefault(),T(`drop`).hidden=!0,er(e.dataTransfer.files))}),O.onclick=()=>tr(!1),T(`copy-section`).onclick=()=>tr(!0),k.onclick=()=>{B&&nr(B.markdown,B.title)},T(`download-section`).onclick=()=>{let e=P.selection();e&&nr(P.markdown(),e.number+` `+e.label)},T(`combine-open`).onclick=()=>{U++,T(`toast`).hidden=!0,P.close(),F.show()},T(`sample`).onclick=()=>Q(!!M.hidden),M.querySelectorAll(`button`).forEach(e=>{e.onclick=()=>{dn(e.dataset.demo),Q(!1),T(`sample`).focus()}}),document.addEventListener(`click`,e=>{e.target.closest(`.samples`)||Q(!1)}),document.addEventListener(`focusin`,e=>{e.target.closest(`.samples`)||Q(!1)});var rr=[`metadata`,`images`,`links`,`cleanLinks`];function ir(){j.cleanLinks.disabled=j.stripParams.checked}j.stripParams.onchange=ir,j.onreset=()=>{j.cleanLinks.disabled=!1},T(`settings`).onclick=()=>{for(let e of rr)j[e].checked=V[e]!==!1;j.stripParams.checked=!!V.stripParams,ir(),j.url.value=V.url||``,tn.showModal()},j.onsubmit=e=>{e.preventDefault();for(let e of rr)V[e]=j[e].checked;V.stripParams=j.stripParams.checked,V.url=j.url.value.trim(),tn.close(),G||Z(!0)},T(`help`).onclick=()=>T(`guide`).showModal(),document.querySelectorAll(`dialog`).forEach(e=>{e.querySelector(`.close`).onclick=()=>e.close(),e.onclick=t=>{t.target===e&&!e.matches(`:hover`)&&e.close()}}),T(`theme`).onclick=()=>{let e=document.documentElement.classList.toggle(`dark`);T(`theme`).title=e?`切换浅色模式`:`切换深色模式`,T(`theme`).setAttribute(`aria-label`,T(`theme`).title)};var ar=document.querySelectorAll(`.expand`);function $(){ar.forEach(e=>{let t=e.closest(`section`),n=t.classList.contains(`expanded`);e.title=(n?`还原`:`展开`)+(t.id===`input`?`源码`:`结果`),e.setAttribute(`aria-label`,e.title),e.setAttribute(`aria-pressed`,String(n))})}ar.forEach(e=>{e.onclick=()=>{e.closest(`section`).classList.toggle(`expanded`),$()}}),window.addEventListener(`keydown`,e=>{document.querySelector(`dialog[open]`)||((e.metaKey||e.ctrlKey)&&e.key===`Enter`&&(e.preventDefault(),A.click()),e.key===`Escape`&&(M.hidden?P.close()||(document.querySelector(`.expanded`)?.classList.remove(`expanded`),$()):(Q(!1),T(`sample`).focus())))}),dn(`river`);