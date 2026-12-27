'use strict';
const one=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const toggle=one('.menubtn'),nav=one('header nav');
function menu(open){toggle.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open)}
toggle.onclick=()=>menu(!nav.classList.contains('open'));
nav.onclick=()=>menu(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
const slides=all('.heroimage');
if(slides.length){
 let i=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const [prev,pause,next]=all('.carousel button'),icon=pause.innerHTML;
 function move(n){i=(i+n+slides.length)%slides.length;slides.forEach((s,j)=>{s.classList.toggle('visible',j===i);s.setAttribute('aria-hidden',String(j!==i))});one('.carousel span').firstChild.nodeValue='0'+(i+1)}
 function draw(){pause.setAttribute('aria-label',paused?'Play slideshow':'Pause slideshow');pause.innerHTML=paused?'&#9654;&#xfe0e;':icon}
 draw();prev.onclick=()=>move(-1);next.onclick=()=>move(1);pause.onclick=()=>{paused=!paused;draw()};setInterval(()=>{if(!paused&&!document.hidden)move(1)},5000)
}
const forms=all('form[data-kind]'),choices=all('.choices button'),tabs=all('.tabs button');
function show(kind){forms.forEach(f=>f.hidden=f.dataset.kind!==kind)}
if(tabs.length){
 function sync(){const quote=location.hash==='#quote';show(quote?'quote':'contact');tabs.forEach((b,i)=>b.classList.toggle('selected',quote===(i===0)))}
 tabs[0].onclick=()=>location.hash='quote';tabs[1].onclick=()=>{history.replaceState(null,'',location.pathname);sync()};window.addEventListener('hashchange',sync);sync()
}
choices.forEach((b,i)=>b.onclick=()=>{choices.forEach(c=>c.setAttribute('aria-pressed',String(c===b)));one('#partner-form h3').textContent=b.textContent;show(forms[i].dataset.kind);one('#partner-form').scrollIntoView()});
const topics={quote:'Freight quote request',contact:'General inquiry',application:'Driver application',packet:'Carrier packet request',insurance:'Certificate of insurance request',dispatch:'Dispatch inquiry',status:'Load status request'};
function prepare(kind,data){
 const dispatch=kind==='quote',dept=['info','dispatch','safety','billing','accounting','claims'].includes(data.Department)?data.Department:'info';
 const email=({contact:dept,application:'safety',packet:'info',insurance:'safety',dispatch:'dispatch',status:'dispatch'})[kind]+'@abidsarwanllc.com';
 const title=kind==='contact'?dept.toUpperCase()+' inquiry':topics[kind];
 const message=[title,'',...Object.entries(data).filter(([k,v])=>k!=='website'&&String(v).trim()).map(([k,v])=>k+': '+String(v).trim())].join('\r\n');
 const url=dispatch?'https://wa.me/12108736946?text='+encodeURIComponent(message):'mailto:'+email+'?subject='+encodeURIComponent(title)+'&body='+encodeURIComponent(message);
 return {message,url,target:dispatch?'WhatsApp +1 (210) 873-6946':email}
}
forms.forEach(form=>{
 const backup=form.querySelector('.backup'),status=form.querySelector('[role=status]'),area=backup.querySelector('textarea');
 form.oninput=()=>{backup.hidden=true;status.textContent=''};
 backup.querySelector('button').onclick=async()=>{try{await navigator.clipboard.writeText(area.value);status.textContent='Message copied.'}catch{area.select();status.textContent='Select Copy to copy your message.'}};
 form.onsubmit=e=>{
  e.preventDefault();const data=Object.fromEntries(new FormData(form)),kind=form.dataset.kind;
  if(data.website)return;
  if(data['Pickup Date']&&data['Delivery Date']&&data['Pickup Date']>data['Delivery Date']){status.textContent='Delivery must be on or after pickup.';return}
  const {message,url,target}=prepare(kind,data);area.value=message;backup.hidden=false;
  backup.querySelector('p').textContent='If the app does not open, copy this message to '+target+'.';
  status.textContent='Press Send in '+(kind==='quote'?'WhatsApp':'your email app')+' to finish.';
  if(kind==='quote')window.open(url,'_blank','noopener,noreferrer');else location.href=url
 }
});
