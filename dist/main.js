const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const html=document.documentElement, reduced=matchMedia('(prefers-reduced-motion: reduce)')
const btn=$('#menu'),nav=$('nav'),bar=$('.bar'),dialog=$('dialog'),ar=$('#lang')
function menu(show){
  nav.classList.toggle('open',show)
  btn.setAttribute('aria-expanded',String(show))
  btn.setAttribute('aria-label',html.lang==='ar'?(show?'إغلاق القائمة':'فتح القائمة'):(show?'Close menu':'Open menu'))
}
btn.onclick=()=>menu(!nav.classList.contains('open'))
document.addEventListener('click',ev=>{if(!btn.contains(ev.target)&&nav.classList.contains('open'))menu(false)})
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&nav.classList.contains('open')){menu(false);btn.focus()}})
$('[data-quick]').onclick=()=>{menu(false);dialog.showModal();dialog.scrollTop=0}
$('.close').onclick=()=>dialog.close()
dialog.addEventListener('click',ev=>{if(ev.target===dialog){const b=dialog.getBoundingClientRect();if(ev.clientX<b.left||ev.clientX>b.right||ev.clientY<b.top||ev.clientY>b.bottom)dialog.close()}})
const details=all('details')
const groups=all('.expand-group').map(button=>({
  button, rows:[...button.closest('.more').querySelectorAll('details')]
}))
function setExpand(){
  const rtl=html.lang==='ar'
  for(const {button,rows} of groups){
    const expanded=rows.every(d=>d.open)
    button.textContent=rtl?(expanded?'طي الكل':'عرض الكل'):(expanded?'Collapse all':'Expand all')
    button.setAttribute('aria-expanded',String(expanded))
  }
}
for(const {button,rows} of groups){
  button.onclick=()=>{
    const open=!rows.every(d=>d.open)
    rows.forEach(d=>d.open=open)
    setExpand()
  }
}
details.forEach(d=>d.ontoggle=()=>{setExpand();resize()})
function language(which) {
  const rtl=which==='ar'
  html.lang=which;html.dir=rtl?'rtl':'ltr'
  $('#lang span').textContent=rtl?'English':'العربية'
  ar.setAttribute('aria-label',rtl?'View résumé in English':'عرض السيرة بالعربية')
  $('.close').setAttribute('aria-label',rtl?'إغلاق':'Close')
  $('.road').setAttribute('aria-label',rtl?'مسيرتي المهنية':'Career history')
  $('.yearnav').setAttribute('aria-label',rtl?'سنوات الخبرة':'Career dates')
  document.title=rtl?'محمد الزبيدي — تمويل السيارات وإدارة المعارض':'Mohammed Al-Zubaidi — Automotive Finance & Dealership Operations'
  menu(false);setExpand();resize()
}
ar.onclick=()=>{
  const anchor=(scrollY>$('.road').offsetTop-100&&scrollY<$('.desk').offsetTop-80)?chapters[active]:null
  const before=anchor?.getBoundingClientRect().top
  language(html.lang==='ar'?'en':'ar')
  if(anchor)scrollBy({top:anchor.getBoundingClientRect().top-before,behavior:'instant'})
  try{localStorage.setItem('resume-language',html.lang)}catch{}
}
const years=all('.yearnav a'), chapters=all('.chapter'), panel=$('.panorama'),world=$('.world')
const beam=$('#beam'),path=$('#track'),len=path.getTotalLength()
path.style.strokeDasharray=len+' '+len
const progress=$('#progress'),navlinks=all('nav a')
const sceneY=[343,1034,1744,2570],trail=[0,400,1094,1740,2610]
const lengths=trail.map(y=>{
  let s=0,e=len
  for(let i=0;i<17;i++){let k=(s+e)/2;if(path.getPointAtLength(k).y<y)s=k;else e=k}
  return s
})
let active=0,raf=0,frames=[],height=0,focusLine=0,canvasH=0,roadTop=0,end=0,pageEnd=1,sections=[],navH=0
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t, position=el=>el.getBoundingClientRect().top+scrollY
function measure(){
  height=panel.offsetHeight;canvasH=world.offsetHeight;navH=bar.offsetHeight
  roadTop=position($('.road'))-navH
  end=position($('.desk'))-height-navH
  const mobile=getComputedStyle(chapters[0]).scrollMarginTop!=='0px'
  const dateBar=$('.yearnav')
  focusLine=(height-dateBar.offsetHeight-parseFloat(getComputedStyle(dateBar).marginBottom))*.5
  const viewHeight=mobile ? parseFloat(getComputedStyle(chapters[0]).minHeight) : height
  frames=chapters.map(el=>({top:position(el)-navH-(mobile?height:0),size:el.offsetHeight}))
  for(const f of frames)f.center=f.top+Math.max(0,f.size-viewHeight)*.5
  pageEnd=Math.max(1,html.scrollHeight-innerHeight)
  sections=navlinks.map(a=>position($(a.hash))-navH-35)
}
function render(){
  raf=0
  const y=scrollY,r=!reduced.matches
  bar.classList.toggle('lit',y>28)
  progress.style.transform='scaleX('+clamp(y/pageEnd)+')'
  const current=y>=pageEnd-5?3:sections.findLastIndex(t=>y>=t)
  navlinks.forEach((a,i)=>i===current?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
  if(!frames.length||y<roadTop-innerHeight*1.2||y>end+height+innerHeight)return
  let i=y<frames[1].center?0:y<frames[2].center?1:2
  let t=clamp((y-frames[i].center)/(frames[i+1].center-frames[i].center))
  active=i+(t>=.5?1:0)
  years.forEach((a,j)=>{if(j===active)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current')})
  t=clamp((t-.11)/.78)
  t=r?t*t*(3-2*t):Math.round(t)
  const mid=lerp(sceneY[i],sceneY[i+1],t)
  const translate=clamp(mid*canvasH/3100-focusLine,0,Math.max(0,canvasH-height))
  world.style.transform='translate3d(0,'+(-translate).toFixed(2)+'px,0)'
  if(r){
    let depth=lerp(lengths[i+1],lengths[i+2],t)
    if(y<frames[0].center)depth=lerp(lengths[0],lengths[1],clamp(1-(frames[0].center-y)/(height*.87)))
    if(y>frames[3].center)depth=lerp(lengths[4],len,clamp((y-frames[3].center)/(height*.85)))
    path.style.strokeDashoffset=len-depth
    const point=path.getPointAtLength(depth)
    beam.setAttribute('cx',point.x);beam.setAttribute('cy',point.y)
  }
}
function onscroll(){if(!raf)raf=requestAnimationFrame(render)}
function resize(){measure();onscroll()}
let printState=[]
addEventListener('beforeprint',()=>{printState=details.map(d=>d.open);details.forEach(d=>d.open=true)})
addEventListener('afterprint',()=>{details.forEach((d,i)=>d.open=printState[i]);resize()})
addEventListener('scroll',onscroll,{passive:true})
addEventListener('resize',resize)
addEventListener('load',resize)
reduced.addEventListener('change',resize)
new ResizeObserver(resize).observe(document.body)
document.fonts.ready.then(resize)
let pref='en'
try{if(localStorage.getItem('resume-language')==='ar')pref='ar'}catch{}
language(pref)
