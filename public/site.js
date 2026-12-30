{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];

/* Hero: a ground steel surface. A pin wears a track into it, and so does your pointer.
   It is an illustration of a pin-on-disc test, not measured data. */
const cv=$('#surface');
if(cv){
  const cx=cv.getContext('2d'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,darkMq=matchMedia('(prefers-color-scheme:dark)');
  let W=0,H=0,base,depth,img,ang=0,raf=0,last=null,ring,target;
  const isDark=()=>{const t=document.documentElement.dataset.theme;return t?t==='dark':darkMq.matches};
  const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
  const paint=()=>{
    const d=img.data,dk=isDark(),g0=dk?36:224,amp=dk?9:11;
    for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){
      const w=depth[i],slope=(depth[i+1]||0)-(depth[i-1]||0),g=g0+base[i]*amp;
      let r=g,gr=g,b=g-(dk?0:3);
      if(w>.02){
        const t=Math.min(1,w),k=Math.min(1,w*5.5),e=slope*150+base[i]*16;
        /* shallow wear is bright red, deep wear goes towards black */
        const R=214-150*t*t,G=52-44*t,B=42-32*t;
        r=r*(1-k)+(R+e)*k;gr=gr*(1-k)+(G+e*.75)*k;b=b*(1-k)+(B+e*.65)*k;
      }
      const j=i*4;d[j]=r;d[j+1]=gr;d[j+2]=b;d[j+3]=255;
    }
    cx.putImageData(img,0,0);
  };
  const stamp=(x,y,rad,amt)=>{
    const x0=Math.max(1,x-rad|0),x1=Math.min(W-2,x+rad|0),y0=Math.max(0,y-rad|0),y1=Math.min(H-1,y+rad|0);
    for(let yy=y0;yy<=y1;yy++)for(let xx=x0;xx<=x1;xx++){
      const q=((xx-x)**2+(yy-y)**2)/(rad*rad);if(q>=1)continue;
      const i=yy*W+xx;depth[i]=Math.min(1,depth[i]+amt*(1-q)*(.55+.45*Math.abs(base[i])));
    }
  };
  /* The finished track: concentric grooves with a hard edge, deepest in the middle. */
  const track=()=>{const rnd=seeded(9),g=Array.from({length:400},()=>rnd());target=new Float32Array(W*H);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const i=y*W+x,r=Math.hypot(x-ring.x,y-ring.y),q=(r-ring.r)/ring.w;if(Math.abs(q)>1.02)continue;
      const n=(q+1.05)*30,a=n|0,f=n-a,groove=g[a]*(1-f)+g[a+1]*f,edge=Math.min(1,(1.02-Math.abs(q))*9);
      target[i]=Math.max(0,Math.min(1,edge*(.2+.62*(1-q*q)*(.35+.9*groove)+.1*base[i])));
    }};
  const orbit=(n,amt)=>{for(let k=0;k<n;k++){ang+=.012;
    const px=ring.x+Math.cos(ang)*ring.r,py=ring.y+Math.sin(ang)*ring.r,R=ring.w*1.1;
    for(let y=Math.max(0,py-R|0);y<=Math.min(H-1,py+R|0);y++)for(let x=Math.max(0,px-R|0);x<=Math.min(W-1,px+R|0);x++){
      const i=y*W+x;if(target[i]>depth[i])depth[i]+=(target[i]-depth[i])*amt}}};
  const pin=()=>{const s=cv.clientWidth/W,x=ring.x+Math.cos(ang)*ring.r,y=ring.y+Math.sin(ang)*ring.r;
    cx.fillStyle=isDark()?'#f1f1f0':'#171717';cx.beginPath();cx.arc(x,y,Math.max(4,13/s),0,7);cx.fill()};
  const draw=()=>{paint();pin()};
  let turns=0;
  const tick=()=>{raf=0;if(turns<620){orbit(3,.05);turns+=3;draw();raf=requestAnimationFrame(tick)}else draw()};
  const go=()=>{if(!raf)raf=requestAnimationFrame(tick)};
  const size=()=>{
    const cw=cv.clientWidth,ch=cv.clientHeight;if(!cw||!ch)return;
    const s=Math.max(2,cw/620);W=cw/s|0;H=ch/s|0;cv.width=W;cv.height=H;
    img=cx.createImageData(W,H);base=new Float32Array(W*H);depth=new Float32Array(W*H);
    const rnd=seeded(77),line=Array.from({length:W+H},()=>rnd()*2-1);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++)base[y*W+x]=.72*line[(x+y*.12)|0]+.28*(rnd()*2-1);
    const narrow=cw<861;
    ring=narrow?{x:W*.5,y:H-158/s,r:88/s,w:20/s}:{x:W*.79,y:H*.47,r:Math.min(W*.155,H*.33),w:36/s};
    ang=-1.2;turns=calm?620:0;track();for(let i=0;i<depth.length;i++)depth[i]=target[i]*(calm?1:.62);draw();if(!calm)go();
  };
  new ResizeObserver(()=>{const w=cv.clientWidth;if(w&&w!==size.w){size.w=w;size()}}).observe(cv);
  cv.addEventListener('pointermove',e=>{
    if(!W)return;const b=cv.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*W,y=(e.clientY-b.top)/b.height*H;
    if(last){const n=Math.max(1,Math.hypot(x-last.x,y-last.y)/2|0);for(let k=1;k<=n;k++)stamp(last.x+(x-last.x)*k/n,last.y+(y-last.y)*k/n,Math.max(4,W/110),.085)}
    last={x,y};if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw();if(turns<620&&!calm)go()});
  });
  cv.addEventListener('pointerleave',()=>last=null);
  darkMq.addEventListener('change',()=>W&&draw());
  new MutationObserver(()=>W&&draw()).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
}

/* Writing: filter by topic */
$$('.filters').forEach(f=>f.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  $$('button',f).forEach(x=>x.setAttribute('aria-pressed',x===b));
  $$('[data-cat]',f.parentElement).forEach(li=>li.hidden=b.value&&li.dataset.cat!==b.value);
}));

/* Study library: search */
const q=$('#hub-search');
if(q){const run=()=>{
  const words=q.value.toLowerCase().trim().split(/\s+/).filter(Boolean);let n=0;
  $$('.topic').forEach(t=>{
    const head=$('h2',t).textContent.toLowerCase(),text=$('.notes',t).textContent.toLowerCase();
    let any=false;
    $$('.links li',t).forEach(li=>{const s=head+' '+li.textContent.toLowerCase(),ok=words.every(w=>s.includes(w));li.hidden=!ok;if(ok){any=true;n++}});
    t.hidden=!(any||words.every(w=>(head+' '+text).includes(w)));
  });
  const shown=$$('.topic:not([hidden])').length;
  $('#hub-count').textContent=words.length?(shown?`${n} link${n===1?'':'s'} in ${shown} topic${shown===1?'':'s'}`:'Nothing matches that. Try a shorter word, such as "CAD" or "fits".'):'';
};q.addEventListener('input',run);if(q.value)run();}
}
