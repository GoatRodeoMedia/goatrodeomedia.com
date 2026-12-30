{
const $=i=>document.getElementById(i),hot=window.claude?.hot,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
// opening logo reveal, once per visit
const intro=$('intro'),rv=intro.querySelector('video');let done=false;
const end=()=>{if(done)return;done=true;const[x,y]=window.cfPile?.()||[innerWidth/2,innerHeight/2];intro.style.setProperty('--x',x-innerWidth/2+'px');intro.style.setProperty('--y',y-innerHeight/2+'px');intro.style.setProperty('--s',Math.min(.05,46/innerWidth));intro.classList.add('x');setTimeout(()=>{intro.hidden=true;dispatchEvent(new Event('cf-go'))},980)};
// the logo always opens the page; only a visitor already reading further down skips it
const seen=true;if(seen){done=true;intro.hidden=true;window.cfGo=true}else{scrollTo(0,0);const logo=()=>{if(rv.isConnected){const i=new Image(1400,581);i.src='logo.webp';i.alt='CrewFirst Compliance and Consulting';rv.replaceWith(i)}setTimeout(end,2600)};let guard=setTimeout(logo,6000);rv.onplaying=()=>{clearTimeout(guard);guard=setTimeout(end,15000)};rv.onended=()=>{clearTimeout(guard);setTimeout(end,500)};rv.onerror=()=>{clearTimeout(guard);logo()};if(still||rv.error){clearTimeout(guard);logo()}else rv.play().catch(()=>{clearTimeout(guard);logo()});intro.onclick=end;addEventListener('wheel',end,{once:true,passive:true});addEventListener('keydown',end,{once:true})}
const lbl=()=>$('go2').textContent=$('w-help').checked?'Get my crew cleared':'Request a demo';for(const e of document.querySelectorAll('[name=w]'))e.addEventListener('change',lbl);
for(const a of document.querySelectorAll('[data-w]'))a.addEventListener('click',()=>{$('w-'+a.dataset.w).checked=true;lbl()});

// dashboard preview
const D=[['Demo Steel','Steel erection, 14 workers',[['Insurance certificate','ok'],['Fall training','b','Two workers’ training has expired.','Book a class'],['Lift operator cards','w','One card is missing.','Ask for the card'],['Safety manual','ok'],['Site orientation','ok']]],
['Demo Concrete','Foundations, 9 workers',[['Insurance certificate','ok'],['Silica policy','b','This job requires a written policy. There isn’t one.','Start the policy'],['Safety data sheets','ok'],['Worker training','ok'],['Site orientation','w','Three workers still need it.','Send the invite']]],
['Demo Electric','Temporary power, 6 workers',[['Insurance certificate','ok'],['Electrical license','ok'],['Lockout training','ok'],['Safety manual','ok'],['Site orientation','ok']]],
['Demo Pipe','Process piping, 11 workers',[['Insurance certificate','b','The job owner isn’t named on the policy.','Ask the agent'],['Welder qualifications','ok'],['Hot work policy','ok'],['Worker training','w','Four records have no dates.','Ask for dates'],['Site orientation','ok']]],
['Demo Scaffold','Access, 5 workers',[['Insurance certificate','ok'],['Scaffold builder training','ok'],['Inspection form','w','The form is out of date.','Send the new form'],['Safety manual','ok'],['Site orientation','ok']]]];
let on=0;const rd=d=>d[2].filter(r=>r[1]==='ok').length;
const list=()=>{$('subs').innerHTML=D.map((d,i)=>{const n=rd(d),t=d[2].length,b=d[2].some(r=>r[1]==='b'),k=n===t?'d':b?'b':'';return`<button type="button" aria-pressed="${i===on}"><span>${d[0]}</span><span class="st ${k}">${n===t?'Ready':b?'On hold':'Almost'}</span><small>${d[1]}</small><small>${n} of ${t}</small><span class="bar"><i class="${n===t?'d':''}" style="width:${n/t*100}%"></i></span></button>`}).join('')};
const det=()=>{const d=D[on],n=rd(d),t=d[2].length;$('det').innerHTML=`<div><h3>${d[0]}</h3><span class="st ${n===t?'d':''}">${n===t?'Ready to work':t-n+(t-n>1?' things to fix':' thing to fix')}</span></div><ul>${d[2].map((r,i)=>`<li class="${r[1]==='ok'?'':r[1]}"><b>${r[0]}</b>${r[1]==='ok'?`<span class="st d">${r[4]?'Fixed':'Good'}</span>`:`<button type="button" data-i="${i}">${r[3]}</button><p>${r[2]}</p>`}</li>`).join('')}</ul>`};
$('subs').onclick=e=>{const b=e.target.closest('button');if(!b)return;on=[...$('subs').children].indexOf(b);list();det();$('subs').children[on].focus({preventScroll:true})};
$('det').onclick=e=>{const b=e.target.closest('button');if(!b)return;const r=D[on][2][+b.dataset.i];r[1]='ok';r[4]=1;list();det();const nx=$('det').querySelector('button');nx&&nx.focus({preventScroll:true})};list();det();

// cost of delays
const S=[['wk','Workers delayed',1,200,30,v=>v],['rt','Hourly cost per worker',15.39,150.39,52.39,v=>'$'+v.toFixed(2)],['hr','Hours per day',4,12,10,v=>v],['dy','Days delayed',1,30,4,v=>v]];
$('sl').innerHTML=S.map(([i,n,a,b,v])=>`<label for="${i}">${n}<output id="o-${i}" for="${i}"></output><input type="range" id="${i}" min="${a}" max="${b}" value="${v}"></label>`).join('');
let shown=62868,raf=0;const calc=jump=>{const v=S.map(([i,,a,b,,f])=>{const e=$(i),x=+e.value;e.style.setProperty('--v',(x-a)/(b-a)*100+'%');$('o-'+i).textContent=f(x);return x}),t=v[0]*v[1]*v[2]*v[3];$('how').textContent=`${v[0]} ${v[0]===1?'worker':'workers'} at $${v[1].toFixed(2)} an hour, ${v[2]} hours a day, parked for ${v[3]} ${v[3]===1?'day':'days'}.`;cancelAnimationFrame(raf);const go=()=>{shown=jump||still||Math.abs(t-shown)<2?t:shown+(t-shown)*.18;$('sum').textContent='$'+Math.round(shown).toLocaleString('en-US');if(shown!==t)raf=requestAnimationFrame(go)};go()};
$('sl').oninput=()=>calc();calc(true);

$('f').onsubmit=e=>{e.preventDefault();$('msg').textContent='In this demonstration it went to the sample inbox and nowhere else.'};
// keep what a visitor typed if the page updates
const ids=['nm','co','ct','sd','rq','wk','rt','hr','dy'];hot?.snapshot(()=>({v:Object.fromEntries(ids.map(i=>[i,$(i).value])),w:document.querySelector('[name=w]:checked').value}));hot?.ready?.(d=>{if(d?.v){for(const i of ids)if(d.v[i])$(i).value=d.v[i];const w=$('w-'+d.w);if(w)w.checked=true;lbl();calc(true)}});
}
