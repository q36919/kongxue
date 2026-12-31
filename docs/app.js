const shortNames={"567_2026-05-10_【牢A】血肉灵药源自美国集世界百家之短，把小男孩抽成人干，每年都会出现的“圣遗物”源自人血和尸体交易，欧洲人不吃木乃伊的原因是发现里面的欧洲白人不是埃及人.md": "567_2026-05-10.md", "619_2026-08-08_【牢A】结合现实美国拉片吐槽美剧《汉尼拔》（一）：报警器越好代表住宅越高档，实用性反而越不好，重现在美国如何与“怪胎”相处的场景，用尸虫活动来判断死亡时间这本书.md": "619_2026-08-08.md"}
const homeURL='index.html?v=0.51'
for(const a of document.querySelectorAll('a[href="index.html"],a[href^="index.html#"]')) a.href=homeURL+a.hash
if(location.protocol.startsWith('http') && !document.querySelector('.logo i') && location.pathname.endsWith('/index.html') && !location.search) location.replace(homeURL+location.hash)
const $=s=>document.querySelector(s),el=(t,p,v)=>{let x=document.createElement(t);p.append(x);x.textContent=v;return x},link=(p,n,u)=>{let a=el('a',p,n);a.href=u==='index.html'?homeURL:u;return a}
const nav=$('nav'),dlg=$('dialog'),q=$('input'),res=$('#results')
link(nav,'总目录及使用说明','index.html')
const current=new URLSearchParams(location.search).get('read')
recordings.forEach((file,i)=>docs.push([file.slice(0,-3),homeURL+'&read='+(i+1),'转录文字',[]]))
const section=g=>['概览','导航'].includes(g)?'导航概览':g
const order=['导航概览','打假专题','人物/核心人物','人物/其他人物','事件','热梗','机构','地点','观点']
const overview=['编年史','总地点词条','总观点词条','总机构与家庭词条','总热梗词条','总人物词条','总事件词条']
for(let g of new Set([...order,...docs.map(d=>section(d[2])).sort()])){
let items=docs.filter(d=>section(d[2])===g&&d[1]!='index.html'),group=el('details',nav,'')
if(g==='导航概览')items=overview.map(name=>items.find(([n])=>n===name)).filter(Boolean)
const heading=el('summary',group,g.replace('人物/',''));el('b',heading,items.length)
group.open=g==='导航概览'
for(let [n,u] of items){let a=link(group,n,u);if(current?u.endsWith('&read='+current):location.pathname.endsWith('/'+u)){group.open=true;a.className='active'}}
}
if($('.active'))nav.scrollTop=Math.max(0,$('.active').offsetTop-180)
document.querySelectorAll('article h1,article h2,article h3').forEach(h=>{h.id=h.textContent.trim();let a=link($('aside'),h.id,'#'+encodeURIComponent(h.id));if(h.tagName=='H3')a.style.paddingLeft='15px'})
document.querySelectorAll('article h4,article h5,article h6').forEach(h=>{h.id=h.textContent.trim();h.style.scrollMarginTop='90px'})
if(location.hash)document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView()
$('#menu').onclick=()=>nav.classList.toggle('show')
if(localStorage.theme)document.body.className=localStorage.theme
$('#mode').onclick=()=>{document.body.classList.toggle('dark');localStorage.theme=document.body.className}
const notes=docs.length-recordings.length
let worker,rev=0,timer,limit=40,hits,loaded,failed
q.placeholder='搜索词条、别名和录播全文'
const info=el('div',dlg,'')
dlg.insertBefore(info,res)
info.style='padding:8px 0;color:var(--muted);font-size:14px'
function renderHits(){
 const sorted=[...hits.values()].sort((a,b)=>a.rank-b.rank||a.i-b.i)
 info.textContent=sorted.length+' 篇匹配 · '+(loaded===docs.length?'已查全部 '+loaded+' 篇':'已查正文 '+loaded+' / '+docs.length)+(failed?' · 部分正文加载失败':'')
 if(failed){const retry=el('button',info,'重试');retry.onclick=()=>{worker?.terminate();worker=null;search()}}
 res.replaceChildren()
 for(const {i,snip,match} of sorted.slice(0,limit)){
  const [n,u,g]=docs[i],a=link(res,n,u)
  el('small',a,g)
  if(snip){
   const box=el('div',a,snip[0]);el('mark',box,match);box.append(snip[1])
   if(i>=notes)a.href=u+'#find='+encodeURIComponent(match)
  }
 }
 if(sorted.length>limit)el('button',res,'显示更多').onclick=()=>{limit+=40;renderHits()}
}
function search(){
 const k=q.value.trim().toLowerCase(),id=++rev
 clearTimeout(timer);res.replaceChildren();res.scrollTop=0
 if(!k){info.textContent=notes+' 篇词条 · '+recordings.length+' 篇录播全文 · 篇内查找 Ctrl + F';return}
 hits=new Map();limit=40;loaded=failed=0
 docs.forEach(([n,u,g,b],i)=>{
  const t=n.toLowerCase(),rank=t===k?0:t.includes(k)?1:String(b).toLowerCase().includes(k)?2:3
  if(rank<3)hits.set(i,{i,rank})
 })
 renderHits()
 timer=setTimeout(()=>{
  if(location.protocol==='file:'){if(!window.full){let s=el('script',document.head,'');s.onload=search;s.src='search.js';return}
   window.full.forEach((t,i)=>{const pos=t.indexOf(k);if(pos>=0)hits.set(i,{i,rank:hits.get(i)?.rank??3,snip:[t.slice(Math.max(0,pos-25),pos),t.slice(pos+k.length,pos+k.length+38)],match:k})})
   loaded=notes;renderHits();info.append(' · 录播全文请使用在线版');return}
  if(!worker){
   worker=new Worker('fulltext.js?v=1')
   worker.onmessage=({data})=>{
    if(data.id!==rev)return
    for(const [i,before,match,after] of data.results)hits.set(i,{i,rank:hits.get(i)?.rank??3,snip:[before,after],match})
    loaded+=data.count;failed+=data.failed;renderHits()
   }
   worker.onerror=()=>{failed++;renderHits()}
  }
  worker.postMessage({id,k,notes,total:recordings.length})
 },250)
}
$('#open').onclick=()=>{dlg.showModal();q.focus();q.select();search()}
q.oninput=search
dlg.addEventListener('close',()=>{clearTimeout(timer);rev++})
document.onkeydown=e=>{if(e.key=='/'&&!dlg.open){e.preventDefault();$('#open').click()}}



if(current && recordings[Number(current)-1]){
 const i=Number(current)-1,file=recordings[i],url='transcripts/'+encodeURIComponent(shortNames[file]||file)
 const article=$('article'),side=$('aside')
 article.replaceChildren();side.replaceChildren()
 document.title=file.slice(0,-3)+' · 孔学宇宙 0.51版'
 el('small',article,'转录文字 / '+current+' · '+recordings.length)
 el('h1',article,file.slice(0,-3))
 const tools=el('div',article,'')
 if(i)link(tools,'上一篇　',homeURL+'&read='+i)
 link(tools,'原始 Markdown',url)
 if(i+1<recordings.length)link(tools,'　下一篇',homeURL+'&read='+(i+2))
 const body=el('div',article,'正在载入转录文字…')
 body.style.cssText='white-space:pre-wrap;margin-top:24px'
 fetch(url).then(r=>{if(!r.ok)throw Error();return r.text()}).then(t=>{const text=t.replace(/^# [^\n]*\n/,'')
 const term=location.hash.startsWith('#find=')?decodeURIComponent(location.hash.slice(6)):''
 const at=term?text.indexOf(term):-1
 if(at<0){body.textContent=text;return}
 body.textContent=text.slice(0,at)
 const mark=el('mark',body,term);body.append(text.slice(at+term.length))
 requestAnimationFrame(()=>mark.scrollIntoView({block:'center'}))}).catch(()=>{body.textContent='请点击上方原始 Markdown 查看全文。'})
}

for(const audio of document.querySelectorAll('.clip audio')){
 const cues=audio.nextElementSibling.querySelectorAll('[data-start]')
 audio.onplay=()=>document.querySelectorAll('audio').forEach(x=>{if(x!==audio)x.pause()})
 audio.ontimeupdate=()=>cues.forEach(x=>x.classList.toggle('lit',audio.currentTime>=+x.dataset.start&&audio.currentTime<+x.dataset.end))
}
if(current)window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#find='))location.reload()})
