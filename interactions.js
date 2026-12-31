(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const line=document.createElement('div')
 line.className='reading-line'
 line.setAttribute('aria-hidden','true')
 document.body.append(line)
 const header=document.querySelector('header')
 const nav=header.querySelector('nav')
 const brand=header.querySelector('.brand')
 const links=Array.from(nav.querySelectorAll('a'))
 const sections=links.filter(a=>a.getAttribute('href').startsWith('#'))
  .map(link=>({link,section:document.querySelector(link.hash)}))
 const developer=nav.querySelector('[aria-current]')
 const marker=document.createElement('i')
 marker.className='nav-marker'
 marker.setAttribute('aria-hidden','true')
 header.append(marker)
 let active=null
 let hovered=null
 let indicated=null
 function drawMarker(){
  if(reduce.matches || !marker.animate)return
  marker.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],
    {duration:390,easing:'steps(12,end)'})
 }
 for(const link of links){
  link.addEventListener('pointerenter',event=>{
   if(event.pointerType==='touch')return
   if(indicated===link)drawMarker()
   hovered=link
   progress()
  })
  function release(){
   if(hovered!==link)return
   hovered=null
   progress()
  }
  link.addEventListener('pointerleave',release)
  link.addEventListener('pointercancel',release)
 }
 function clearPreview(){
  hovered=null
  progress()
 }
 window.addEventListener('blur',clearPreview)
 window.addEventListener('pageshow',clearPreview)
 function updateMarker(){
  let target=developer
  if(sections.length){
   const threshold=Math.min(innerHeight*.32,260)
   target=sections[0].link
   for(const {link,section} of sections){
    if(section.getBoundingClientRect().top<=threshold)target=link
   }
   if(scrollY>0 && innerHeight+scrollY>=document.documentElement.scrollHeight-2){
    target=sections[sections.length-1].link
   }
   if(target===sections[0].link && !target.offsetWidth)target=brand
  }
  if(!target)return
  // A pointer preview moves the marker without changing the current location.
  if(active!==target){
   if(active)active.removeAttribute('aria-current')
   if(!developer)target.setAttribute('aria-current','location')
   active=target
  }
  if(hovered && hovered.offsetWidth)target=hovered
  const box=header.getBoundingClientRect()
  const rect=(target===brand?brand.querySelector('.seal'):target).getBoundingClientRect()
  const x=Math.round(rect.left-box.left-header.clientLeft)
  const y=Math.round(Math.min(rect.top+rect.height/2-box.top-header.clientTop+(target===brand?rect.height/2+2:15),header.clientHeight-9))
  const width=Math.round(rect.width)
  const initial=!indicated
  const start=indicated && indicated!==target?marker.getBoundingClientRect():null
  indicated=target
  marker.style.left=x+'px'
  marker.style.top=y+'px'
  marker.style.width=width+'px'
  if(initial)drawMarker()
  if(start && !reduce.matches && marker.animate){
   const dx=start.left-box.left-header.clientLeft-x
   const dy=start.top-box.top-header.clientTop-y
   marker.getAnimations().forEach(animation=>animation.cancel())
   marker.animate([
    {transform:'translate('+dx+'px,'+dy+'px)',width:start.width+'px'},
    {transform:'translate('+Math.round(dx*.45)+'px,'+Math.round(dy*.4)+'px)',width:Math.max(width,start.width)+14+'px',offset:.45},
    {transform:'translate(0,0)',width:width+'px'}
   ],{duration:290,easing:'steps(12,end)'})
  }
 }
 function pinNav(){
  header.classList.toggle('compact',scrollY>0)
 }
 pinNav()
 window.addEventListener('pageshow',pinNav)
 const layers=Array.from(document.querySelectorAll('main#home,body>section'))
 function parallax(){
  const speed=innerWidth<=760 ? .07 : .12
  const offsets=layers.map(layer=>{
   const rect=layer.getBoundingClientRect()
   if(reduce.matches)return 0
   if(rect.bottom<0 || rect.top>innerHeight)return null
   return Math.round((innerHeight/2-rect.top-rect.height/2)*speed)
  })
  offsets.forEach((offset,i)=>{
   if(offset!==null)layers[i].style.setProperty('--drift',offset+'px')
  })
 }
 let pending=false
 function progress(){
  if(pending)return
  pending=true
  requestAnimationFrame(()=>{
   pinNav()
   updateMarker()
   parallax()
   const height=document.documentElement.scrollHeight-innerHeight
   line.style.transform='scaleX('+Math.max(0,Math.min(1,scrollY/Math.max(1,height)))+')'
   pending=false
  })
 }
 window.addEventListener('scroll',progress,{passive:true})
 window.addEventListener('resize',progress)
 reduce.addEventListener('change',progress)
 if('ResizeObserver' in window){
  const observer=new ResizeObserver(progress)
  for(const node of [document.body,header,nav,brand])observer.observe(node)
 }
 window.addEventListener('pageshow',progress)
 document.fonts?.ready.then(progress)
 progress()

 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(items=>{
   let step=0
   for(const item of items){
    if(!item.isIntersecting)continue
    const node=item.target
    observer.unobserve(node)
    if(reduce.matches)continue
    if(node.matches('.services>*'))node.style.setProperty('--lag',Math.min(5,step++)*65+'ms')
    node.classList.add('seen')
   }
  },{threshold:.1})
  document.querySelectorAll('.services>*,.contact,.kicker,.entry,.directory h2,.guide ol,.filters').forEach(n=>observer.observe(n))
 }

 // A short pixel trail along the selected control's two edges.
 function echo(button){
  if(reduce.matches||!Element.prototype.animate)return
  const rect=button.getBoundingClientRect()
  for(const side of [-1,1]){
   for(let i=0;i<5;i++){
    const square=document.createElement('i')
    square.className='pixel-echo'
    square.setAttribute('aria-hidden','true')
    square.style.left=(rect.left+rect.width*(i+1)/6)+'px'
    square.style.top=(side===1?rect.bottom:rect.top-5)+'px'
    document.body.append(square)
    const pulse=square.animate([{transform:'translateY(0)'},{transform:'translateY('+side*(10+i%3*5)+'px)',opacity:0}],
     {duration:330,delay:i*35,easing:'steps(8)',fill:'both'})
    pulse.onfinish=pulse.oncancel=()=>square.remove()
   }
  }
 }
 document.addEventListener('click',event=>{
  const button=event.target.closest('#copyGroup,.copy,.tabs button,.project,.thumb,#reset')
  if(button)echo(button)
 })
 // Decode cached and lazy images alike. Ignore results for a slide that has since changed.
 const requests=new WeakMap()
 function prepareImage(img){
  const token={}
  requests.set(img,token)
  img.classList.remove('loaded','unavailable')
  if(!img.getAttribute('src'))return
  function finish(){
   if(requests.get(img)!==token)return
   img.classList.add(img.naturalWidth?'loaded':'unavailable')
  }
  if(img.complete){
   if(img.decode)img.decode().then(finish,finish)
   else finish()
  }
 }
 for(const img of document.images){
  img.addEventListener('load',()=>prepareImage(img))
  img.addEventListener('error',()=>img.classList.add('unavailable'))
  prepareImage(img)
  new MutationObserver(()=>prepareImage(img)).observe(img,{attributes:true,attributeFilter:['src']})
 }
 document.documentElement.classList.add('image-fades')
 const scene=document.querySelector('#scene')
 if(scene && scene.animate){
  let zoom
  function settle(){
   if(zoom)zoom.cancel()
   if(!reduce.matches)zoom=scene.animate([{transform:'scale(1.04)'},{transform:'scale(1)'}],{duration:3600,easing:'ease-out'})
  }
  settle()
  reduce.addEventListener('change',settle)
  new MutationObserver(settle).observe(scene,{attributes:true,attributeFilter:['src']})
 }
})()
