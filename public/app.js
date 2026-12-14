const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const motion=window.gsap&&window.ScrollTrigger&&!matchMedia('(prefers-reduced-motion: reduce)').matches
const nav=$('nav'),burger=$('#burger')
$('#links').innerHTML=nav.innerHTML
function toggle(open){nav.classList.toggle('open',open);burger.setAttribute('aria-expanded',open)}
burger.onclick=()=>toggle(!nav.classList.contains('open'))
nav.onclick=()=>toggle(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
const anchors=all('nav a')
function progress(){
 $('#progress').style.width=100*scrollY/(document.documentElement.scrollHeight-innerHeight)+'%'
 let active=anchors.filter(a=>$(a.hash).getBoundingClientRect().top<=150).pop()
 anchors.forEach(a=>a.classList.toggle('active',a===active))
}
addEventListener('scroll',progress,{passive:true});progress()
$('#strip').innerHTML=('<span>   ★   L’ORÉAL PROFESSIONNEL   ★   KERATIN & BOTOX   ★   BRIDAL MAKEOVER   ★   HYDRA FACIAL   ★   KÉRASTASE   ★   NAIL ART   </span>'.repeat(2)).repeat(2)
let slide=0
function change(d){
 slide=(slide+d+3)%3
 const img=$('#cover')
 img.src=[3,2,5][slide]+'.webp'
 img.alt=['Soft caramel waves','Precision barber cut','Copper hair colour'][slide]
 $('#num').value='0'+(slide+1)
 $('.slides').style.setProperty('--pos',(slide+1)*100/3+'%')
 if(motion)img.animate([{opacity:.3},{opacity:1}],500)
}
$('#prev').onclick=()=>change(-1);$('#next').onclick=()=>change(1)
function tabs(id,cb){
 const btns=all(id+' button'),line=$(id+' i')
 let index=0
 function move(){line.style.width=btns[index].offsetWidth+'px';line.style.left=btns[index].offsetLeft+'px'}
 function select(i){index=i;btns.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));move();cb(i)}
 btns.forEach((b,i)=>b.onclick=()=>select(i))
 addEventListener('resize',move);document.fonts.ready.then(move);select(0);return select
}
function card([name,desc,min,price],pkg=''){
 return `<button class="card" data-book="${name}">${pkg?'<label>'+pkg+'</label>':''}<b>${name}</b><p>${desc}</p><small>${min} min <span>From ₹${price.toLocaleString('en-IN')} &nbsp; →</span></small></button>`
}
function reveal(nodes){
 if(motion)ScrollTrigger.batch(nodes,{start:'top 96%',once:true,onEnter:items=>gsap.fromTo(items,{y:40,opacity:0},{y:0,opacity:1,stagger:.065,duration:.65,ease:'power2.out',clearProps:'transform,opacity'})})
}
const groups=Object.keys(menu)
const filter=tabs('#filters',i=>{
 if(motion)ScrollTrigger.getAll().filter(t=>$('#catalog').contains(t.trigger)).forEach(t=>t.kill())
 $('#catalog').innerHTML=groups.slice(0,-1).map(g=>{
 const list=menu[g].filter(s=>!i||String(s[4]).includes(i))
 return list.length?`<h3>${g}</h3><div class="grid3">${list.map(s=>card(s)).join('')}</div>`:''
 }).join('')
 reveal(all('#catalog .card,#catalog h3'));if(motion)ScrollTrigger.refresh()
})
all('[data-filter]').forEach(b=>b.onclick=()=>{filter(+b.dataset.filter);$('#services').scrollIntoView()})
$('#packages').innerHTML=menu.Packages.map((s,i)=>card(s,['Grooming','✦ Most Popular','Wedding'][i])).join('')
const range=$('#compare input')
range.oninput=()=>$('#compare').style.setProperty('--x',range.value+'%')
tabs('#types',i=>{
 const [after,before]=all('#compare img')
 before.src=after.src=[5,1,10][i]+'.webp'
 before.style.filter=['saturate(.16) brightness(.8)','contrast(.75) brightness(.78) blur(1px)','saturate(.22) contrast(.8)'][i]
 after.style.filter=['saturate(1.35)','contrast(1.15) brightness(1.06)','saturate(1.25) contrast(1.1)'][i]
 range.value=50;range.oninput()
})
const viewer=$('#viewer')
;[0,7,16,8,11,15].forEach((n,i)=>{
 const b=document.createElement('button'),img=new Image()
 img.loading='lazy';img.src=n+'.webp';img.alt=['Monochrome salon interior','Colour application','Black gel manicure','Beard grooming','Natural curls','Pink styling chairs'][i]
 b.append(img);$('#photos').append(b)
 b.onclick=()=>{viewer.querySelector('img').replaceWith(img.cloneNode());viewer.showModal()}
})
all('dialog').forEach(d=>{d.querySelector('.close').onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()}})
const form=$('#request'),modal=$('#modal'),f=form.elements,err=$('#error'),success=$('#success')
function options(el,values){el.replaceChildren(...values.map(v=>new Option(v,v)))}
options(f.category,groups)
const nowIST=()=>new Date(Date.now()+19800000).toISOString()
function slots(){
 const now=nowIST(),day=now.slice(0,10),old=f.time.value
 f.date.min=day
 const min=menu[f.category.value].find(s=>s[0]===f.service.value)[2],times=[]
 for(let m=540;m+min<=1320;m+=30){
 const t=String(Math.floor(m/60)).padStart(2,'0')+':'+(m%60?'30':'00')
 if(f.date.value+'T'+t>now.slice(0,16))times.push(t)
 }
 options(f.time,times)
 if(times.includes(old))f.time.value=old
 if(!times.length)f.time.add(new Option('Choose another date',''))
 err.textContent=times.length?'':'Please choose a later date.'
}
function services(){options(f.service,menu[f.category.value].map(s=>s[0]));slots()}
f.category.onchange=services;f.date.onchange=f.service.onchange=slots
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-book]');if(!b)return
 toggle(false);success.hidden=true;form.hidden=false
 f.category.value=groups.find(g=>menu[g].some(s=>s[0]===b.dataset.book))||groups[0]
 f.date.value=nowIST().slice(0,10);services()
 if(b.dataset.book)f.service.value=b.dataset.book
 slots()
 if(!f.time.value){f.date.value=new Date(Date.now()+106200000).toISOString().slice(0,10);slots()}
 modal.showModal();modal.scrollTop=0
})
$('#success button').onclick=()=>modal.close()
form.onsubmit=async e=>{
 e.preventDefault()
 const data=Object.fromEntries(new FormData(form))
 if(data.date+'T'+data.time<=nowIST().slice(0,16)){slots();err.textContent='Please select a future time.';return}
 if(e.submitter?.value==='wa'){
 const msg='Hello Creative Unisex Salon! I would like to request an appointment.\n'+Object.entries(data).map(([k,v])=>k[0].toUpperCase()+k.slice(1)+': '+(v||'—')).join('\n')
 window.open('https://wa.me/918087456886?text='+encodeURIComponent(msg),'_blank','noopener');return
 }
 const buttons=all('#request button');buttons.forEach(b=>b.disabled=true)
 err.textContent='Sending…'
 try{
 const r=await fetch('/api/book',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(12000)})
 const result=await r.json();if(!r.ok||!result.id)throw Error()
 form.hidden=true;success.hidden=false
 $('#success p').textContent='Request '+result.id+' for '+data.service+' on '+data.date+' at '+data.time+' IST is saved. The salon will contact you to confirm the slot.'
 form.reset()
 }catch{err.textContent='Could not verify your request. Please contact us via WhatsApp or call +91 8087456886.'}
 finally{buttons.forEach(b=>b.disabled=false)}
}
if(motion){
 gsap.registerPlugin(ScrollTrigger)
 gsap.from('.intro>*',{opacity:0,y:40,stagger:.14,duration:.85,delay:.85,ease:'power3.out'})
 reveal(all('h2,section:not(#services) h3,#packages .card,blockquote,.pair button,.pillars div'))
 all('[data-end]').forEach(el=>{
 const end=+el.dataset.end,v={n:0}
 gsap.to(v,{n:end,duration:2,scrollTrigger:{trigger:el,start:'top 95%',once:true},onUpdate:()=>el.textContent=end===4.9?v.n.toFixed(1)+'★':Math.round(v.n).toLocaleString('en-IN')+'+'})
 })
}
