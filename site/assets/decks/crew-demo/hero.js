// The opening. Scrolling is the only control: every picture below is a direct function of how far
// the visitor has scrolled. There is no clock, no autoplay and no video.
{
const $=i=>document.getElementById(i),S=$('story'),pin=$('pin'),cv=$('film'),g=cv.getContext('2d',{alpha:false}),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t,seg=(p,a,b)=>cl((p-a)/(b-a));
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;if(still)S.classList.add('still');
// One "beat" is a share of the scroll. END is the total. The section height in index.html sets the real distance.
const END=12.6;
// [picture, starts arriving, fully there, how it arrives, where a phone looks (0 left, 1 right)]
const F=[[1,-1,-1,'',.44],[2,1.3,1.8,'x',.62],[3,2.6,3.0,'x',.5],[4,3.5,3.9,'x',.68],[5,4.2,4.6,'x',.68],[6,4.8,5.2,'x',.68],[7,5.4,5.8,'x',.68],[8,5.95,6.7,'y',.68],[11,10.3,10.7,'',.68],[12,10.9,11.4,'x',.68]];
// Exploded view: the real pieces of the approved building. OUT = coming apart, HOLD = held open, then each piece goes home.
const OUT=[6.75,8.1],HOLD=8.9;
// The two sets of building lines meet at these points, so pieces slide along the building's own perspective.
const A=[2.01,.73],B=[-.154,.696];
// [file, box in the picture, lines it follows, how far it comes out, goes home from, to]
const Q=[['panels',[.24219,.6412,.38854,.10185],A,.17,8.9,9.5],['glass2',[.24219,.52315,.38854,.1287],A,.13,9.0,9.65,.008],['glass3',[.24219,.41713,.38854,.18194],A,.10,9.12,9.8,.02],['glass4',[.24219,.31296,.38854,.23426],A,.07,9.24,9.95,.032],['glass5',[.24219,.21296,.38854,.28426],A,.04,9.36,10.1,.044],['end',[.6224,.21111,.09688,.5338],B,.075,9.1,9.8],['roof',[.22474,.05278,.67604,.32731],0,0,9.6,10.25],['tower',[.71536,.15,.08828,.59398],B,.185,9.2,10.0]];
// words: [beat, headline, line under it]
const C=[[0,'Boots on the ground. Faster.','We find what’s holding up your approval. Then we fix it.'],[.65,'Downtime doesn’t pay.','Contract signed. Equipment scheduled. Crew ready. Still waiting on clearance.'],[1.55,'Get compliant.',''],[2.15,'Get cleared.',''],[2.8,'Get boots on the ground.',''],[3.8,'Get to work.',''],[6.95,'',''],[10.6,'Time saved. Money earned.',''],[11.8,'Safety first. CrewFirst.','']];
let W=0,H=0,dpr=1,phone=false,p=0,shown=-1,dirty=true;const pic={},part={};
const get=(url,box,key)=>new Promise(r=>{const m=new Image();m.decoding='async';m.onload=async()=>{try{box[key]=await createImageBitmap(m)}catch{box[key]=m}dirty=true;r()};m.onerror=()=>r();m.src=url});
// load in story order: first picture now, the rest two at a time, so the page is usable right away
let size='';const load=async()=>{const z=innerWidth*Math.min(devicePixelRatio||1,2)>1300?'':'-sm';if(z===size&&pic[1])return;size=z;const nm=n=>`../crew/${String(n).padStart(2,'0')}-${z?'s':'l'}.webp`;
 if(still){await get(nm(12),pic,12);return}
 await get(nm(1),pic,1);const jobs=F.slice(1,8).map(f=>()=>get(nm(f[0]),pic,f[0])).concat(Q.map(q=>()=>get(`../crew/part-${q[0]}.webp`,part,q[0])),F.slice(8).map(f=>()=>get(nm(f[0]),pic,f[0])));
 const run=async()=>{while(jobs.length)await jobs.shift()()};run();run()};
const fit=()=>{const r=cv.getBoundingClientRect();W=r.width;H=r.height;phone=innerWidth<=innerHeight;dpr=Math.min(devicePixelRatio||1,2);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);dirty=true};
// where the 16:9 picture sits on the canvas
const place=(fx,z=1)=>{const h=Math.max(H,W*9/16)*z,w=h*16/9;return[(W-w)*(w>W?fx:.5),z>1?H-h:(H-h)/2,w,h]};
const soft=document.createElement('canvas'),sg=soft.getContext('2d');
const put=(c,n,b)=>c.drawImage(pic[n],b[0],b[1],b[2],b[3]);
const boxOf=f=>place(f[4],f[0]===2&&!phone?1.22:1).map((v,i)=>i===0&&f[0]===2&&!phone?0:v);
const view=()=>{ // pieces need the phone view to settle on the building
 let i=0;for(let j=1;j<F.length;j++)if(p>=F[j][1])i=j;return i};
const draw=()=>{g.setTransform(dpr,0,0,dpr,0,0);
 if(still){if(pic[12])put(g,12,place(.6));return}
 const i=view(),f=F[i],k=i?ease(seg(p,f[1],f[2])):1;
 // never blank: if a picture is still on its way, the last one that arrived stays up
 let a=i&&k<1?i-1:i;while(a>0&&!pic[F[a][0]])a--;if(!pic[F[a][0]])return;put(g,F[a][0],boxOf(F[a]));
 if(p>OUT[0]&&p<F[8][2])explode(boxOf(F[7]));
 if(a!==i&&k>0&&pic[f[0]]){const b=boxOf(f);if(!f[3]){g.globalAlpha=k;put(g,f[0],b);g.globalAlpha=1}
  else{if(soft.width!==cv.width||soft.height!==cv.height){soft.width=cv.width;soft.height=cv.height}sg.setTransform(dpr,0,0,dpr,0,0);sg.globalCompositeOperation='copy';put(sg,f[0],b);sg.globalCompositeOperation='destination-in';
   const e=.16,t=k*(1+e),m=f[3]==='x'?sg.createLinearGradient(0,0,W,0):sg.createLinearGradient(0,b[1]+b[3]*.76,0,b[1]);m.addColorStop(cl(t-e),'#000');m.addColorStop(cl(t),'#0000');if(t-e<=0){m.addColorStop(0,`rgba(0,0,0,${cl(t/e)})`)}sg.fillStyle=m;sg.fillRect(0,0,W,H);g.setTransform(1,0,0,1,0,0);g.drawImage(soft,0,0);g.setTransform(dpr,0,0,dpr,0,0)}}};
const explode=b=>{const o=ease(seg(p,...OUT));for(const[n,x,v,d,h0,h1,lift=0]of Q){const m=part[n];if(!m)continue;const home=ease(seg(p,h0,h1)),out=1-home,al=cl(seg(p,OUT[0],OUT[0]+.55));g.globalAlpha=al;
  const bx=[b[0]+x[0]*b[2],b[1]+x[1]*b[3],x[2]*b[2],x[3]*b[3]];g.save();
  if(v){const far=phone?(v===B?.42:.7):1,s=1+d*far*out*(1.1+.4*(1-o)),vx=b[0]+v[0]*b[2],vy=b[1]+v[1]*b[3];g.translate(vx,vy-lift*b[3]*out*o);g.scale(s,s);g.translate(-vx,-vy)}
  else{ // the roof: floats above, then settles onto the frame
   const P=[[.227,.362],[.623,.057],[.898,.179]],R=[[.228,.432],[.622,.162],[.898,.274]],up=-.045*out-.10*(1-o)*out,T=P.map((q,j)=>[mix(q[0],R[j][0],home),mix(q[1],R[j][1],home)+up]);
   const u=P.map(q=>[b[0]+q[0]*b[2],b[1]+q[1]*b[3]]),w=T.map(q=>[b[0]+q[0]*b[2],b[1]+q[1]*b[3]]),D=(u[1][0]-u[0][0])*(u[2][1]-u[0][1])-(u[2][0]-u[0][0])*(u[1][1]-u[0][1]),c=j=>{const a1=w[1][j]-w[0][j],a2=w[2][j]-w[0][j],X=(a1*(u[2][1]-u[0][1])-a2*(u[1][1]-u[0][1]))/D,Y=(a2*(u[1][0]-u[0][0])-a1*(u[2][0]-u[0][0]))/D;return[X,Y,w[0][j]-X*u[0][0]-Y*u[0][1]]},[ax,cx,ex]=c(0),[bxx,dx,ey]=c(1);g.transform(ax,bxx,cx,dx,ex,ey)}
  if(out>.02){g.shadowColor=`rgba(8,10,12,${.45*cl(out*2)})`;g.shadowBlur=26*dpr*out;g.shadowOffsetX=8*dpr*out;g.shadowOffsetY=14*dpr*out}
  g.drawImage(m,...bx);g.restore();g.globalAlpha=1}};
const words=()=>{let c=C.length-1;while(p<C[c][0]||phone&&!C[c][1])c--;const q=$('cap');if(c!==shown){shown=c;q.firstChild.textContent=C[c][1];q.lastChild.textContent=C[c][2]}
 const nx=C.slice(c+1).find(e=>!phone||e[1]);q.style.opacity=cl(Math.min(c?(p-C[c][0])/.1:1,((nx?.[0]??99)-p)/.1));
 const k=cl(p/1.2),d=p>1.5,M=$('meter');M.className=d?'g':k>=1?'h':'';M.firstChild.textContent=d?'Example: meter stopped':k<1?`Example: day ${Math.min(4,1+Math.floor(k*4))} of waiting`:'Example: 4 days of waiting';M.lastChild.textContent='$'+Math.round(62868*k).toLocaleString('en-US');M.style.opacity=1-seg(p,2.6,2.8);
 $('shade').style.opacity=1-.55*seg(p,6.9,7.3)*(1-seg(p,10.3,10.6));
 $('bar').style.setProperty('--f',p/END*100+'%')};
const read=()=>{const r=S.getBoundingClientRect(),n=cl(-r.top/Math.max(1,r.height-pin.offsetHeight))*END;if(n!==p){p=n;dirty=true}};
let q=0;const paint=()=>{q=0;read();if(dirty){dirty=false;draw();if(!still)words()}},ask=()=>{q||=requestAnimationFrame(paint)};
addEventListener('scroll',ask,{passive:true});addEventListener('resize',()=>{fit();load();ask()});
if(still){$('cap').firstChild.textContent=C[0][1];$('meter').hidden=true}
new ResizeObserver(()=>{fit();ask()}).observe(cv);setInterval(()=>dirty&&ask(),120);
fit();load();ask();
// where the logo lands when the introduction ends: the top of the paper pile
window.cfPile=()=>{const r=cv.getBoundingClientRect(),b=place(.44);return[r.left+b[0]+b[2]*.5,r.top+b[1]+b[3]*.33]};
window.__cf={get p(){return p},END,to:b=>scrollTo({top:S.offsetTop+(S.offsetHeight-pin.offsetHeight)*b/END,behavior:'instant'}),ready:()=>Object.keys(pic).length+Object.keys(part).length};
}
