(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})();var c={xmlns:`http://www.w3.org/2000/svg`,width:24,height:24,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,"stroke-width":2,"stroke-linecap":`round`,"stroke-linejoin":`round`},l=([e,t,n])=>{let r=document.createElementNS(`http://www.w3.org/2000/svg`,e);return Object.keys(t).forEach(e=>{t[e]!=null&&r.setAttribute(e,String(t[e]))}),n?.length&&n.forEach(e=>{let t=l(e);r.appendChild(t)}),r},te=(e,t={})=>l([`svg`,{...c,...t},e]),ne=(...e)=>{let t=new Set;for(let n of e)if(typeof n==`string`)for(let e of n.split(/\s+/))e&&t.add(e);return[...t].join(` `)},i=e=>{if(typeof e!=`object`||!e)return!1;for(let t in e)if(Object.prototype.hasOwnProperty.call(e,t)&&(t.startsWith(`aria-`)||t===`role`||t===`title`)&&e[t]!=null)return!0;return!1},a=e=>{let t=``,n=!1;for(let r of e)r===`-`||r===`_`||r<=` `?n=t.length>0:(t.length===0?t+=r.toLowerCase():t+=n?r.toUpperCase():r,n=!1);return t},ee=e=>{let t=a(e);return t.charAt(0).toUpperCase()+t.slice(1)},o=e=>typeof e==`string`?e.split(` `).filter(Boolean):!e||!e.class?[]:e.class&&typeof e.class==`string`?e.class.split(` `).filter(Boolean):e.class&&Array.isArray(e.class)?e.class.filter(Boolean):[],s=(e,{nameAttr:t,icons:n,attrs:r})=>{let a=e.getAttribute(t);if(a==null)return;let s=n[ee(a)];if(!s)return console.warn(`${e.outerHTML} icon name was not found in the provided icons object.`);let l=(e=>Array.from(e.attributes).reduce((e,t)=>(e[t.name]=t.value,e),{}))(e),u=i(l)||i(r)?{}:{"aria-hidden":`true`},d={...c,"data-lucide":a,...u,...r,...l},f=o(l),p=o(r),m=ne(`lucide`,`lucide-${a}`,...f,...p);m&&Object.assign(d,{class:m});let re=te(s,d);return e.parentNode?.replaceChild(re,e)},e=[[`path`,{d:`M12 5v16`}],[`path`,{d:`M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z`}]],t=[[`path`,{d:`M8 2v3`}],[`path`,{d:`M16 2v3`}],[`rect`,{x:`3`,y:`3`,width:`18`,height:`18`,rx:`2`}],[`path`,{d:`M3 9h18`}],[`path`,{d:`M8 13h.01`}],[`path`,{d:`M12 13h.01`}],[`path`,{d:`M16 13h.01`}],[`path`,{d:`M8 17h.01`}],[`path`,{d:`M12 17h.01`}],[`path`,{d:`M16 17h.01`}]],n=[[`path`,{d:`m6 9 6 6 6-6`}]],r=[[`circle`,{cx:`12`,cy:`12`,r:`10`}],[`path`,{d:`m16 9-5.5 5.5L8 12`}]],u=[[`circle`,{cx:`12`,cy:`12`,r:`10`}],[`path`,{d:`M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5`}],[`path`,{d:`M12 17h.01`}]],d=[[`path`,{d:`m18 16 4-4-4-4`}],[`path`,{d:`m6 8-4 4 4 4`}],[`path`,{d:`m14.5 4-5 16`}]],f=[[`rect`,{width:`14`,height:`14`,x:`8`,y:`8`,rx:`2`,ry:`2`}],[`path`,{d:`M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2`}]],p=[[`path`,{d:`M12 15V3`}],[`path`,{d:`M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4`}],[`path`,{d:`m7 10 5 5 5-5`}]],m=[[`path`,{d:`M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0`}],[`circle`,{cx:`12`,cy:`12`,r:`3`}]],re=[[`path`,{d:`M4 12.15V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2h-3.35`}],[`path`,{d:`M14 2v5a1 1 0 0 0 1 1h5`}],[`path`,{d:`m5 16-3 3 3 3`}],[`path`,{d:`m9 22 3-3-3-3`}]],ie=[[`path`,{d:`M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z`}],[`path`,{d:`M14 2v5a1 1 0 0 0 1 1h5`}],[`path`,{d:`M10 9H8`}],[`path`,{d:`M16 13H8`}],[`path`,{d:`M16 17H8`}]],ae=[[`path`,{d:`M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z`}],[`path`,{d:`M14 2v5a1 1 0 0 0 1 1h5`}],[`path`,{d:`M12 12v6`}],[`path`,{d:`m15 15-3-3-3 3`}]],oe=[[`path`,{d:`M15 3h6v6`}],[`path`,{d:`m21 3-7 7`}],[`path`,{d:`m3 21 7-7`}],[`path`,{d:`M9 21H3v-6`}]],se=[[`path`,{d:`m14 10 7-7`}],[`path`,{d:`M20 10h-6V4`}],[`path`,{d:`m3 21 7-7`}],[`path`,{d:`M4 14h6v6`}]],ce=[[`path`,{d:`M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401`}]],le=[[`path`,{d:`M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z`}],[`path`,{d:`m9 12 2 2 4-4`}]],ue=[[`path`,{d:`M10 5H3`}],[`path`,{d:`M12 19H3`}],[`path`,{d:`M14 3v4`}],[`path`,{d:`M16 17v4`}],[`path`,{d:`M21 12h-9`}],[`path`,{d:`M21 19h-5`}],[`path`,{d:`M21 5h-7`}],[`path`,{d:`M8 10v4`}],[`path`,{d:`M8 12H3`}]],de=[[`circle`,{cx:`12`,cy:`12`,r:`4`}],[`path`,{d:`M12 2v2`}],[`path`,{d:`M12 20v2`}],[`path`,{d:`m4.93 4.93 1.41 1.41`}],[`path`,{d:`m17.66 17.66 1.41 1.41`}],[`path`,{d:`M2 12h2`}],[`path`,{d:`M20 12h2`}],[`path`,{d:`m6.34 17.66-1.41 1.41`}],[`path`,{d:`m19.07 4.93-1.41 1.41`}]],et=[[`path`,{d:`m16 16-3 3 3 3`}],[`path`,{d:`M3 12h14.5a1 1 0 0 1 0 7H13`}],[`path`,{d:`M3 19h6`}],[`path`,{d:`M3 5h18`}]],tt=[[`path`,{d:`M10 11v6`}],[`path`,{d:`M14 11v6`}],[`path`,{d:`M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6`}],[`path`,{d:`M3 6h18`}],[`path`,{d:`M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2`}]],nt=[[`path`,{d:`m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3`}],[`path`,{d:`M12 9v4`}],[`path`,{d:`M12 17h.01`}]],rt=[[`path`,{d:`M12 3v12`}],[`path`,{d:`m17 8-5-5-5 5`}],[`path`,{d:`M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4`}]],it=[[`circle`,{cx:`12`,cy:`8`,r:`5`}],[`path`,{d:`M20 21a8 8 0 0 0-16 0`}]],at=[[`path`,{d:`m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72`}],[`path`,{d:`m14 7 3 3`}],[`path`,{d:`M5 6v4`}],[`path`,{d:`M19 14v4`}],[`path`,{d:`M10 2v2`}],[`path`,{d:`M7 8H3`}],[`path`,{d:`M21 16h-4`}],[`path`,{d:`M11 3H9`}]],ot=[[`path`,{d:`M18 6 6 18`}],[`path`,{d:`m6 6 12 12`}]],h=({icons:e={},nameAttr:t=`data-lucide`,attrs:n={},root:r=document,inTemplates:i}={})=>{if(!Object.values(e).length)throw Error(`Please provide an icons object.
If you want to use all the icons you can import it like:
 \`import { createIcons, icons } from 'lucide';
lucide.createIcons({icons});\``);if(r===void 0)throw Error("`createIcons()` only works in a browser environment.");if(Array.from(r.querySelectorAll(`[${t}]`)).forEach(r=>s(r,{nameAttr:t,icons:e,attrs:n})),i&&Array.from(r.querySelectorAll(`template`)).forEach(r=>h({icons:e,nameAttr:t,attrs:n,root:r.content,inTemplates:i})),t===`data-lucide`){let t=r.querySelectorAll(`[icon-name]`);t.length>0&&(console.warn(`[Lucide] Some icons were found with the now deprecated icon-name attribute. These will still be replaced for backwards compatibility, but will no longer be supported in v1.0 and you should switch to data-lucide`),Array.from(t).forEach(t=>s(t,{nameAttr:`icon-name`,icons:e,attrs:n})))}},st=new URL(`river-CN56Y6Aj.webp`,import.meta.url).href;function ct(e){let t=new Uint8Array(e,0,Math.min(2048,e.byteLength)),n=t[0]===255&&t[1]===254?`utf-16le`:t[0]===254&&t[1]===255?`utf-16be`:t[0]===239&&t[1]===187&&t[2]===191?`utf-8`:``,r=new TextDecoder().decode(t).match(/<meta\s[^>]*?charset\s*=\s*["']?([\w-]+)/i)?.[1];try{return new TextDecoder(n||r||`utf-8`,{fatal:!0}).decode(e)}catch{try{return new TextDecoder(`utf-8`,{fatal:!0}).decode(e)}catch{return new TextDecoder(`gb18030`,{fatal:!0}).decode(e)}}}var g=document.querySelector(`#source`),_=document.querySelector(`#editor`),lt=document.querySelector(`#highlight`),v=document.querySelector(`#overlay`),y=document.querySelector(`#wrap`);function b(e){return e.replaceAll(`&`,`&amp;`).replaceAll(`<`,`&lt;`).replaceAll(`>`,`&gt;`)}function ut(e){let t=[],n=0;for(let r of e.matchAll(/<!--.*?-->|<\/?[a-z!][^<>]*>/gi)){let i=r[0];if(t.push(b(e.slice(n,r.index))),i.startsWith(`<!--`))t.push(`<b class="comment">`+b(i)+`</b>`);else{let e=i.match(/^<\/?[^\s>]+/)[0];t.push(`<b>`+b(e)+`</b>`);let n=i.slice(e.length,-1);for(let e of n.match(/"[^"]*"|'[^']*'|[\w:-]+|./gu)??[]){let n=b(e);/^["']/.test(e)?t.push(`<i>`+n+`</i>`):/^\w/.test(e)?t.push(`<em>`+n+`</em>`):t.push(n)}t.push(`<b>&gt;</b>`)}n=r.index+i.length}return t.push(b(e.slice(n))),`<span>`+t.join(``)+`</span>`}function x(){v.scrollTop=g.scrollTop,v.scrollLeft=g.scrollLeft}new ResizeObserver(()=>{v.style.width=g.clientWidth+`px`,v.style.height=g.clientHeight+`px`,x()}).observe(g),g.addEventListener(`scroll`,x),y.onclick=()=>{let e=_.classList.toggle(`nowrap`);y.setAttribute(`aria-pressed`,String(!e)),g.wrap=e?`off`:`soft`,x()};var S={verification:[`可能是验证页`,`未提取验证页内容。请检查有权使用的本地 HTML 是否已包含正文。`],missing:[`未找到正文`,`请提供含正文的 HTML 源码。仅有网址、加载占位符或需脚本渲染的页面无法提取。`],oversize:[`源码过长`,`请将输入缩小到 2,097,152 个字符以内。`],complex:[`网页结构过于复杂`,`请只粘贴正文所在的 HTML 片段。`],partial:[`正文可能不完整`,`网页含有登录或订阅提示，结果可能仅包含部分正文。`],short:[`正文较短`,`提取到的内容较少，请核对原网页是否完整。`]},dt={river:`<!DOCTYPE html>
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
`};h({icons:{BookOpen:e,CalendarDays:t,ChevronDown:n,CircleCheck:r,CircleHelp:u,CodeXml:d,Copy:f,Download:p,Eye:m,FileCode2:re,FileText:ie,FileUp:ae,Maximize2:oe,Minimize2:se,Moon:ce,ShieldCheck:le,SlidersHorizontal:ue,Sun:de,Trash2:tt,TriangleAlert:nt,Upload:rt,UserRound:it,WandSparkles:at,WrapText:et,X:ot},attrs:{"aria-hidden":`true`}});var C=e=>document.getElementById(e),w=C(`source`),T=C(`file`),E=C(`copy`),D=C(`download`),O=C(`extract`),k=C(`options`),A=C(`preferences`),j=C(`choices`),M=C(`raw`),N=C(`article`),P=C(`stats`),F,I,L={},R=!1,z,B,V,en,H=0;function U(e){let t=C(`toast`);t.textContent=e,t.hidden=!1,clearTimeout(z),z=window.setTimeout(()=>{t.hidden=!0},2400)}function W(e,t){C(`status`).dataset.state=e,C(`status`).querySelector(`span`).textContent=t}function G(e){R=e,C(`markdown`).setAttribute(`aria-pressed`,String(e)),C(`preview`).setAttribute(`aria-pressed`,String(!e)),M.hidden=!I||!e,N.hidden=!I||e,C(`placeholder`).hidden=!!I}function K(e,t){I=void 0,E.disabled=D.disabled=!0,C(`placeholder`).querySelector(`h3`).textContent=e,C(`placeholder`).querySelector(`p`).textContent=t,C(`warning`).hidden=!0;for(let e of[P,M,C(`prose`),C(`title`),C(`author`),C(`date`)])e.textContent=``;G(R)}function tn(e,t){W(`warn`,e),K(e,t)}function q(){clearTimeout(en),clearTimeout(V),B?.terminate(),B=void 0}function J(e=!1){if(q(),!w.value.trim())return;W(`idle`,`正在提取…`);let t=new Worker(new URL(new URL(`worker-znqzgYff.js`,import.meta.url).href,``+import.meta.url),{type:`module`});function n(){B===t&&(q(),tn(`提取失败`,`解析超时或发生错误，请尝试更短的 HTML 片段。`))}B=t,t.onerror=n,V=window.setTimeout(n,1e4),t.onmessage=n=>{B===t&&(q(),function(e){if(!e.markdown)return tn(...S[e.warning||`missing`]);I=e,E.disabled=D.disabled=!1;let t=e.warning&&S[e.warning],n=t?t[0]:`提取成功`;W(t?`warn`:`ok`,e.cleanedLinks?n+` · 已清理 `+e.cleanedLinks+` 个链接`:n),C(`warning`).hidden=!t,C(`warning`).querySelector(`span`).textContent=t?.[1]||``,M.textContent=e.markdown,C(`title`).textContent=e.title,C(`title`).hidden=!e.title,C(`author`).textContent=e.author,C(`date`).textContent=e.date,C(`author`).parentElement.hidden=!e.author,C(`date`).parentElement.hidden=!e.date,C(`details`).hidden=!(e.author||e.date),C(`prose`).innerHTML=e.preview;let r=C(`prose`).querySelector(`.illustration`);if(r){let e=new Image;e.alt=r.textContent||``,e.src=st,r.replaceWith(e)}e.preview||(C(`prose`).textContent=e.body),P.textContent=e.markdown.trim().length.toLocaleString(`zh-CN`)+` 字符　·　`+e.images+` 张图片`,G(R),M.scrollTop=N.scrollTop=0}(n.data),e&&(C(`input`).classList.remove(`expanded`),$(),matchMedia(`(max-width: 790px)`).matches?C(`result`).scrollIntoView():I&&U(`已重新提取正文`)))},t.postMessage({html:w.value,options:L,illustrate:F===`river`})}function Y(e){H++,q(),function(){let e=g.value,t=!e||e.length>6e4||e.split(`
`,2001).length>2e3;_.classList.toggle(`plain`,t),lt.innerHTML=t?``:e.split(`
`).map(ut).join(``),x()}();let t=w.value,n=!t.trim();C(`badge`).hidden=!F,C(`size`).textContent=t.length.toLocaleString(`zh-CN`)+` 字符`,O.disabled=n,C(`clear`).disabled=!t,n?(W(`idle`,`等待输入`),K(`等待提取正文`,`在源码区粘贴 HTML，或导入本地网页文件。`)):(K(`正在提取…`,``),W(`idle`,`正在提取…`),e?J():en=window.setTimeout(J,420))}function X(e,t,n){F=n,L.url=``,w.value=e,C(`name`).textContent=t,w.scrollTop=w.scrollLeft=0,Y(!0)}function nn(e){X(dt[e],e+`.html`,e)}async function rn(e){if(!e?.length)return;if(e.length!==1||!/\.html?$/i.test(e[0].name))return U(`请选择一个 .html 或 .htm 文件`);let t=e[0];if(t.size>2097152)return U(`文件超过 2 MiB，请导入较小的文件`);let n=++H;try{let e=ct(await t.arrayBuffer());if(n!==H)return;if(!e.trim()||e.includes(`\0`))return U(`文件为空或无法识别，请检查内容`);X(e,t.name),U(`已导入 HTML`)}catch{n===H&&U(`无法读取文件，请尝试另存为 UTF-8 编码`)}}function Z(e){j.hidden=!e,C(`sample`).setAttribute(`aria-expanded`,String(e))}w.addEventListener(`paste`,()=>{let e=w.selectionStart===0&&w.selectionEnd===w.value.length;(F||e)&&(F&&w.select(),w.value&&(L.url=``),C(`name`).textContent=`粘贴的 HTML`)}),w.addEventListener(`input`,()=>{F&&(C(`name`).textContent=`编辑中的 HTML`),F=void 0,Y(!1)}),C(`clear`).onclick=()=>{X(``,`未命名.html`),C(`result`).classList.remove(`expanded`),$(),w.focus()},O.onclick=()=>J(!0),C(`preview`).onclick=()=>G(!1),C(`markdown`).onclick=()=>G(!0),/Mac|iPhone|iPad/.test(navigator.platform)||(O.querySelector(`kbd`).textContent=`Ctrl ↵`),C(`import`).onclick=()=>T.click(),T.onchange=()=>{rn(T.files),T.value=``},window.addEventListener(`dragover`,e=>{e.dataTransfer?.types.includes(`Files`)&&(e.preventDefault(),C(`drop`).hidden=!1)}),window.addEventListener(`dragleave`,e=>{e.relatedTarget||(C(`drop`).hidden=!0)}),window.addEventListener(`drop`,e=>{e.dataTransfer?.types.includes(`Files`)&&(e.preventDefault(),C(`drop`).hidden=!0,rn(e.dataTransfer.files))}),E.onclick=async()=>{if(I)try{await navigator.clipboard.writeText(I.markdown),U(`已复制 Markdown`)}catch{G(!0),window.getSelection()?.selectAllChildren(M),U(`已选中 Markdown，请按 ⌘ / Ctrl + C 复制`)}},D.onclick=()=>{if(!I)return;let e=document.createElement(`a`);e.href=URL.createObjectURL(new Blob([I.markdown],{type:`text/markdown;charset=utf-8`})),e.download=function(e){let t=e.replace(/[\\/:*?"<>|\p{Cc}\p{Cf}]/gu,``).replace(/^[. ]+|[. ]+$/g,``);return(Array.from(t).slice(0,70).join(``)||`web2context`)+`.md`}(I.title),e.click(),window.setTimeout(()=>URL.revokeObjectURL(e.href),5e3)},C(`sample`).onclick=()=>Z(!!j.hidden),j.querySelectorAll(`button`).forEach(e=>{e.onclick=()=>{nn(e.dataset.demo),Z(!1),C(`sample`).focus()}}),document.addEventListener(`click`,e=>{e.target.closest(`.samples`)||Z(!1)}),document.addEventListener(`focusin`,e=>{e.target.closest(`.samples`)||Z(!1)});var an=[`metadata`,`images`,`links`,`cleanLinks`];function on(){k.cleanLinks.disabled=k.stripParams.checked}k.stripParams.onchange=on,k.onreset=()=>{k.cleanLinks.disabled=!1},C(`settings`).onclick=()=>{for(let e of an)k[e].checked=L[e]!==!1;k.stripParams.checked=!!L.stripParams,on(),k.url.value=L.url||``,A.showModal()},k.onsubmit=e=>{e.preventDefault();for(let e of an)L[e]=k[e].checked;L.stripParams=k.stripParams.checked,L.url=k.url.value.trim(),A.close(),Y(!0)},C(`help`).onclick=()=>C(`guide`).showModal(),document.querySelectorAll(`dialog`).forEach(e=>{e.querySelector(`.close`).onclick=()=>e.close(),e.onclick=t=>{t.target===e&&!e.matches(`:hover`)&&e.close()}}),C(`theme`).onclick=()=>{let e=document.documentElement.classList.toggle(`dark`);C(`theme`).title=e?`切换浅色模式`:`切换深色模式`,C(`theme`).setAttribute(`aria-label`,C(`theme`).title)};var Q=document.querySelectorAll(`.expand`);function $(){Q.forEach(e=>{let t=e.closest(`section`),n=t.classList.contains(`expanded`);e.title=(n?`还原`:`展开`)+(t.id===`input`?`源码`:`结果`),e.setAttribute(`aria-label`,e.title),e.setAttribute(`aria-pressed`,String(n))})}Q.forEach(e=>{e.onclick=()=>{e.closest(`section`).classList.toggle(`expanded`),$()}}),window.addEventListener(`keydown`,e=>{document.querySelector(`dialog[open]`)||((e.metaKey||e.ctrlKey)&&e.key===`Enter`&&(e.preventDefault(),J(!0)),e.key===`Escape`&&(j.hidden?(document.querySelector(`.expanded`)?.classList.remove(`expanded`),$()):(Z(!1),C(`sample`).focus())))}),nn(`river`);