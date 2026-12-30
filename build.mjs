// Turns content/ into a website in dist/. Run: npm run build
// `node build.mjs --preview` also writes preview/, the whole site as one page.
import fs from 'node:fs';import path from 'node:path';
import matter from 'gray-matter';import {marked} from 'marked';
const read=f=>JSON.parse(fs.readFileSync('content/'+f,'utf8'));
const site=read('site.json'),about=read('about.json'),hub=read('hub.json'),ims=read('ims-test2.json');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const inline=s=>marked.parseInline(s);
const load=dir=>fs.readdirSync('content/'+dir).filter(f=>f.endsWith('.md')&&!f.startsWith('_')).map(f=>{
  const {data,content}=matter(fs.readFileSync(`content/${dir}/${f}`,'utf8'));
  return {...data,slug:f.replace(/\.md$/,'').replace(/^\d{4}-\d{2}-\d{2}-/,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),body:content}});
const projects=load('projects').sort((a,b)=>(a.order??99)-(b.order??99));
const posts=load('posts').filter(p=>!p.draft).map(p=>{const d=new Date(p.date);if(isNaN(d))throw Error(`Post "${p.title}" needs a date like 2027-01-15`);return {...p,date:d}}).sort((a,b)=>b.date-a.date);
const day=d=>d.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
const by=s=>projects.find(p=>p.slug===s);
const mins=p=>Math.max(1,Math.round(p.body.split(/\s+/).length/220))+' min read';

// Links are written {{page}} or {{page#anchor}} and resolved per output.
const row=p=>`<li><a href="{{work/${p.slug}}}"><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p><span class="when">${esc(p.year)}</span></a></li>`;
const postRow=p=>`<li data-cat="${esc(p.category)}"><a href="{{writing/${p.slug}}}"><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p><span class="when">${esc(p.category)}<br>${day(p.date)}</span></a></li>`;
const buttons=l=>(l||[]).map((x,i)=>`<a class="btn${i?' alt':''}" href="${esc(x.url)}">${esc(x.label)}</a>`).join('');

const chart=()=>{
  const maxT=164,maxY=.75,pt=([t,y])=>`${(t/maxT*1000).toFixed(1)},${(400-y/maxY*400).toFixed(1)}`;
  const line=(k,st)=>`<polyline points="${ims[k].map(pt).join(' ')}" fill="none" vector-effect="non-scaling-stroke" ${st}/>`;
  return `<figure class="chart" style="margin:0"><div class="plot" role="img" aria-label="Vibration level of four bearings over 164 hours. Bearing 1 leaves its baseline at about 91 hours and peaks at 163 hours. The other three stay low until the end.">
<svg viewBox="0 0 1000 400" preserveAspectRatio="none">${['2','3','4'].map(k=>line(k,'stroke="currentColor" stroke-opacity=".45" stroke-width="1.2"')).join('')}${line('1','stroke="var(--redtext)" stroke-width="2.6"')}</svg>
<div class="mark" style="left:${91.17/maxT*100}%"><span>First warning<br>91 hours</span></div>
<span style="right:4.5%;top:18%;color:var(--redtext);font-weight:650;text-align:right">Bearing 1</span></div>
<div class="axis"><span style="left:0">0 hours</span><span style="left:${50/maxT*100}%">50</span><span style="left:${100/maxT*100}%">100</span><span style="left:100%">164</span></div>
<figcaption>Vibration level (RMS) in IMS bearing Test 2. The three paler lines are the other bearings on the same shaft.</figcaption></figure>`};

const fit=(name,text,hole,shaft)=>`<div><svg viewBox="0 0 200 130" aria-hidden="true"><path fill="currentColor" opacity=".28" d="M0 0H200V${65-hole}H0ZM0 ${65+hole}H200V130H0Z"/><rect x="24" y="${65-shaft}" width="176" height="${shaft*2}" fill="var(--red)"/></svg><b>${name}</b><small>${text}</small></div>`;
const view=(n,x,y,on)=>`<rect x="${x}" y="${y}" width="58" height="40" fill="${on?'var(--red)':'none'}" stroke="currentColor"/><text x="${x+29}" y="${y+25}" text-anchor="middle" font-size="14" fill="${on?'#fff':'currentColor'}">${n}</text>`;
const figures={
  fits:`<div class="fits">${fit('Clearance','Shaft smaller than hole',38,30)}${fit('Transition','Could go either way',34,34)}${fit('Interference','Shaft larger than hole',30,36)}</div>`,
  projection:`<div class="fits two"><div><svg viewBox="0 0 220 130" aria-hidden="true">${view('Right',14,18)}${view('Front',84,18,1)}${view('Top',84,70)}</svg><b>First angle</b><small>Top view goes below, right view goes left</small></div><div><svg viewBox="0 0 220 130" aria-hidden="true">${view('Top',50,18)}${view('Front',50,70,1)}${view('Right',120,70)}</svg><b>Third angle</b><small>Top view goes above, right view goes right</small></div></div>`};

const volumes=v=>v?`<div class="vol">${v.bars.map(b=>`<div><span>${esc(b.label)}</span><i${b.accent?' class="on"':''} style="width:${b.value/v.scale*100}%"></i><b>${b.value.toLocaleString('en-GB')}</b></div>`).join('')}<small>${esc(v.note)}</small></div>`:'';
const pages=[];
const add=(id,title,desc,html,nav)=>pages.push({id,title,desc,html,nav});
const head=(h,p)=>`<header class="pagehead"><div class="wrap"><h1>${h}</h1>${p?`<p>${p}</p>`:''}</div></header>`;
const nLinks=hub.topics.reduce((n,t)=>n+t.links.length,0);

const m=by('maintai'),b=by('bearing-degradation'),w=by('steel-wear');
add('index',site.name,site.description,`
<section class="hero"><canvas id="surface" aria-hidden="true"></canvas><div class="wrap">
<p class="name">${esc(site.name)}</p><h1>${esc(site.headline)}</h1><p class="intro">${esc(site.intro)}</p>
<div class="acts"><a class="btn" href="{{work}}">See my work</a><a class="btn alt" href="{{writing}}">Read my writing</a></div></div>
<small>Simulated steel wear. Drag to add your own.</small></section>
${m?`<section class="band"><div class="wrap split"><div><p class="big">58 of 68</p><h2>failures caught in testing</h2><p>MaintAI turns operating conditions into a maintenance priority. That is its score on 2,000 held-out records from a public synthetic dataset.</p><p><a href="{{work/maintai}}">How MaintAI works</a></p></div><a href="{{work/maintai}}"><img src="{{img}}maintai.jpg" width="1600" height="489" alt="${esc(m.imageAlt)}"></a></div></section>`:''}
${b?`<section class="band darkband"><div class="wrap"><div class="headrow"><h2 style="max-width:21ch">This bearing showed trouble 72 hours before its peak</h2><p style="margin:0;max-width:44ch">I turned raw run-to-failure recordings into signals a maintenance team can read. <a href="{{work/bearing-degradation}}">See the analysis</a></p></div>${chart()}</div></section>`:''}
${w?`<section><img class="strip" src="{{img}}wear-strip.jpg" width="1588" height="260" alt="False-colour height map of a worn steel surface from my MSc tests, 3.15 mm wide"><div class="wrap split flip band"><div><h2>It started with steel rubbing on steel</h2><p>My MSc research wore down three grades of steel under controlled load, then measured the damage in micrometres. The strip above is one of those surfaces, 3.15 mm across.</p></div><p style="margin:0"><a class="btn" href="{{work/steel-wear}}">Read the research</a></p></div></section>`:''}
<section class="band" style="padding-top:0"><div class="wrap"><div class="headrow"><h2>Latest writing</h2><a href="{{writing}}">All posts</a></div><ul class="rows">${posts.slice(0,3).map(postRow).join('')}</ul></div></section>
<section class="band redband"><div class="wrap split"><h2>A free study library for mechanical engineering students</h2><div><p>Plain-language notes on drawing, fits, GD&amp;T, machining and materials, with ${nLinks} hand-picked links to courses, videos, software and books.</p><a class="btn" style="background:#fff;color:#a51815;border-color:#fff" href="{{library}}">Open the library</a></div></div></section>`,'');

add('work','Work','Projects by Vishnu Chinthapatla in reliability, data, AI and mechanical engineering.',head('Work','Tools, research and engineering projects, with what each one showed and where it falls short.')+
`<div class="wrap band" style="padding-top:8px">${['Data and AI','Research','Mechanical engineering'].map(g=>`<section class="group"><h2>${g}</h2><ul class="rows">${projects.filter(p=>p.group===g).map(row).join('')}</ul></section>`).join('')}</div>`,'work');

projects.forEach((p,i)=>{const n=projects[(i+1)%projects.length];
  add('work/'+p.slug,p.title,p.summary,head(esc(p.title),esc(p.subtitle))+`<div class="wrap band">
${p.chart?`<div class="shot">${chart()}</div>`:''}${p.image?`<figure class="shot"><img src="{{img}}${esc(p.image)}" alt="${esc(p.imageAlt)}"></figure>`:''}
<div class="case"><article class="prose">${marked.parse(p.body)}</article><aside><dl>${p.year?`<dt>When</dt><dd>${esc(p.year)}</dd>`:''}${p.tools?`<dt>Tools and methods</dt><dd>${esc(p.tools)}</dd>`:''}</dl>${buttons(p.links)}</aside></div>
<nav class="next" aria-label="More work"><a href="{{work}}">All work</a><a href="{{work/${n.slug}}}">Next: ${esc(n.title)}</a></nav></div>`,'work')});

const cats=[...new Set(posts.map(p=>p.category))];
add('writing','Writing','Posts by Vishnu Chinthapatla on engineering, AI and markets.',head('Writing','Notes on engineering, AI and the markets I follow.')+
`<div class="wrap band">${cats.length>1?`<div class="filters" role="group" aria-label="Filter by topic"><button value="" aria-pressed="true">All</button>${cats.map(c=>`<button value="${esc(c)}" aria-pressed="false">${esc(c)}</button>`).join('')}</div>`:''}<ul class="rows">${posts.map(postRow).join('')}</ul>{{rss}}</div>`,'writing');
posts.forEach(p=>add('writing/'+p.slug,p.title,p.summary,head(esc(p.title),`<span class="meta">${day(p.date)}, ${esc(p.category)}, ${mins(p)}</span>`)+
`<div class="wrap band"><article class="prose">${marked.parse(p.body)}${p.category==='Markets'?'<p class="note">This is my personal view, shared for discussion. It is not financial advice. Please do your own research or speak to a qualified adviser before investing.</p>':''}</article><nav class="next" aria-label="More writing"><a href="{{writing}}">All posts</a></nav></div>`,'writing'));

add('library','Mechanical engineering library','Free study notes and links for mechanical engineering students: drawing, fits, GD&T, CAD, materials and more.',head('Mechanical engineering library',`Short notes and ${nLinks} links I have collected for students starting out. Free to use.`)+
`<div class="wrap band hub"><nav class="toc" aria-label="Topics">${hub.topics.map(t=>`<a href="{{library#${t.id}}}">${esc(t.title)}</a>`).join('')}</nav><div><label class="find" style="margin:0 0 12px"><span>Search the library</span><input id="hub-search" type="search" autocomplete="off"></label><p id="hub-count" role="status" class="meta" style="min-height:1.6em;margin-bottom:28px"></p>
${hub.topics.map(t=>`<section class="topic" id="${t.id}"><h2>${esc(t.title)}</h2><div class="notes">${t.notes.map(n=>`<p>${inline(n)}</p>`).join('')}${figures[t.figure]||''}</div>${t.links.length?`<ul class="links">${t.links.map(l=>`<li><a href="${esc(l.url)}">${esc(l.title)}</a><span>${esc(l.kind)}</span></li>`).join('')}</ul>`:''}</section>`).join('')}
<h3>Something missing or broken?</h3><p>Tell me through <a href="${esc(hub.form)}">this short form</a> or by <a href="mailto:${site.email}">email</a>. Linked material belongs to its owners.</p></div></div>`,'library');

add('about','About','About Vishnu Vardhan Rao Chinthapatla: background, experience, education and certifications.',head('About me')+
`<section class="wrap band person"><div>${about.bio.map(x=>`<p>${esc(x)}</p>`).join('')}{{cv}}</div><figure style="margin:0"><img src="{{img}}vishnu.jpg" width="583" height="728" alt="Portrait of ${esc(site.shortName)}"></figure></section>
<section class="band redband"><div class="wrap split"><h2>What I'm building: ${esc(about.now.title)}</h2><p style="margin:0">${esc(about.now.text)}</p></div></section>
<section class="wrap band"><h2 style="margin-bottom:28px">Experience</h2>${about.experience.map(e=>`<div class="job"><p>${esc(e.dates)}</p><div><h3>${esc(e.role)}</h3><p>${esc(e.org)}</p><ul>${e.points.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>${volumes(e.volumes)}</div></div>`).join('')}
<div class="edu"><div><h2 style="margin-bottom:28px">Education</h2>${about.education.map(e=>`<div class="job"><p>${esc(e.dates)}</p><div><h3>${esc(e.title)}</h3><p>${esc(e.org)}</p></div></div>`).join('')}<p style="margin-top:20px">${esc(about.membership)}</p><h3 style="margin-top:28px">Languages</h3><p>${esc(about.languages)}</p><h3>Recognition</h3><p>${esc(about.award)}</p></div><figure style="margin:0"><img src="{{img}}graduation.jpg" width="900" height="900" loading="lazy" alt="${esc(site.shortName)} in graduation cap and gown"><figcaption>Graduating with my MSc, Preston, December 2024.</figcaption></figure></div></section>
<section class="band" style="background:var(--steel)"><div class="wrap cols"><div><h2>Skills</h2><dl>${about.skills.map(s=>`<dt>${esc(s.name)}</dt><dd>${esc(s.items)}</dd>`).join('')}</dl></div><div><h2>Certifications</h2><dl>${about.certifications.map(c=>`<dt>${c.url?`<a href="${esc(c.url)}">${esc(c.name)}</a>`:esc(c.name)}</dt><dd>${esc(c.by)}, ${esc(c.date)}</dd>`).join('')}</dl></div></div></section>`,'about');

const fonts='';
const nav=cur=>`<a class="skip" href="#main">Skip to content</a><header class="top"><div class="wrap"><a class="brand" href="{{index}}">${esc(site.shortName)}</a><nav aria-label="Main">${[['work','Work'],['writing','Writing'],['library','Library'],['about','About']].map(([k,t])=>`<a href="{{${k}}}" data-nav="${k}"${k===cur?' aria-current="page"':''}>${t}</a>`).join('')}</nav></div></header>`;
const foot=`<footer class="band darkband"><div class="wrap"><div class="contact"><div><h2 style="margin-bottom:18px">Let's talk</h2><p>About a role, a project, or something I got wrong.</p><a class="mail" href="mailto:${site.email}">${site.email}</a></div><ul><li><a href="${site.linkedin}">LinkedIn</a></li><li><a href="${site.github}">GitHub</a></li></ul></div><p class="legal">© ${new Date().getFullYear()<2027?2027:new Date().getFullYear()} ${esc(site.name)}</p></div></footer>`;
const out=(f,s)=>{fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,s)};

// The real site: one folder per page.
fs.rmSync('dist',{recursive:true,force:true});fs.cpSync('public','dist',{recursive:true});
for(const p of pages){
  const up=p.id==='index'?'./':'../'.repeat(p.id.split('/').length),url=site.url+'/'+(p.id==='index'?'':p.id+'/');
  const fix=s=>s.replaceAll('{{cv}}',site.cv?`<p><a class="btn" href="${up}${site.cv}" download>Download my CV (PDF)</a></p>`:'').replaceAll('{{img}}',up+'img/').replaceAll('{{rss}}',`<p style="margin-top:28px"><a href="${up}rss.xml">Follow by RSS</a></p>`).replace(/\{\{([^}]+)\}\}/g,(_,l)=>{const [a,h]=l.split('#');return (a==='index'?up:up+a+'/')+(h?'#'+h:'')}).replace(/(src|href)="\/?img\//g,`$1="${up}img/`);
  const title=p.id==='index'?`${site.name}, mechanical and maintenance engineer`:`${p.title} | ${site.shortName}`;
  out(p.id==='index'?'dist/index.html':`dist/${p.id}/index.html`,`<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(p.desc)}"><link rel="canonical" href="${url}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(p.desc)}"><meta property="og:url" content="${url}"><meta property="og:type" content="${p.id.startsWith('writing/')?'article':'website'}"><meta property="og:image" content="${site.url}/img/wear-surfaces.jpg"><link rel="alternate" type="application/rss+xml" title="Writing" href="${up}rss.xml"><link rel="icon" href="${up}icon.svg">${fonts}<link rel="stylesheet" href="${up}style.css"></head><body>${fix(nav(p.nav))}<main id="main">${fix(p.html)}</main>${fix(foot)}<script src="${up}site.js"></script></body></html>`);
}
out('dist/404.html',`<!DOCTYPE html><html lang="en-GB"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Page not found</title><link rel="stylesheet" href="${site.url}/style.css"><main class="wrap band"><h1>That page isn't here</h1><p style="margin-top:20px"><a href="${site.url}/">Go to the home page</a></p></main></html>`);
out('dist/rss.xml',`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${esc(site.shortName)}</title><link>${site.url}/writing/</link><description>${esc(site.description)}</description>${posts.map(p=>`<item><title>${esc(p.title)}</title><link>${site.url}/writing/${p.slug}/</link><guid>${site.url}/writing/${p.slug}/</guid><pubDate>${p.date.toUTCString()}</pubDate><description>${esc(p.summary)}</description></item>`).join('')}</channel></rss>`);
out('dist/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map(p=>`<url><loc>${site.url}/${p.id==='index'?'':p.id+'/'}</loc></url>`).join('')}</urlset>`);
out('dist/robots.txt',`User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`);
console.log(`Built ${pages.length} pages, ${posts.length} posts, ${projects.length} projects.`);

// One-page preview, with the same pages switched by the address hash.
if(process.argv.includes('--preview')){
  const rid=id=>id==='index'?'home':id.replaceAll('/','-');
  const fix=s=>s.replaceAll('{{cv}}','<p class="meta">The CV download button appears here on the live site.</p>').replaceAll('{{img}}','img/').replaceAll('{{rss}}','').replace(/\{\{([^}]+)\}\}/g,(_,l)=>{const [a,h]=l.split('#');return '#'+(h||rid(a))});
  fs.rmSync('preview',{recursive:true,force:true});fs.cpSync('public','preview',{recursive:true});fs.rmSync('preview/icon.svg',{force:true});if(site.cv)fs.rmSync('preview/'+site.cv,{force:true});
  out('preview/index.html',`<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(site.shortName)}</title><meta name="claude:search" content="Personal portfolio website of an engineer, with projects, a blog, a study library and an about page. Visitors read case studies, filter posts and search study links. The first screen is a ground-steel surface with a red worn track that the pointer can scratch.">${fonts}<link rel="stylesheet" href="style.css"></head><body>${fix(nav(''))}<main id="main">${pages.map(p=>`<div data-route="${rid(p.id)}" data-section="${p.nav}" data-title="${esc(p.title)}"${p.id==='index'?'':' hidden'}>${fix(p.html)}</div>`).join('')}</main>${fix(foot)}<script src="site.js"></script><script>{
const views=[...document.querySelectorAll('[data-route]')];
const show=()=>{const h=location.hash.slice(1)||'home',el=h!=='main'&&document.getElementById(h);let v=views.find(x=>x.dataset.route===h)||(el&&el.closest('[data-route]'));if(!v){if(h==='main')return;v=views[0]}
views.forEach(x=>x.hidden=x!==v);document.querySelectorAll('[data-nav]').forEach(a=>a.dataset.nav===v.dataset.section?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
if(el)el.scrollIntoView();else scrollTo(0,0)};addEventListener('hashchange',show);show()}</script></body></html>`);
}
