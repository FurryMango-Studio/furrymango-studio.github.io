(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const line=document.createElement('div')
 line.className='reading-line'
 line.setAttribute('aria-hidden','true')
 document.body.append(line)
 const header=document.querySelector('header')
 function pinNav(){
  header.classList.toggle('compact',scrollY>0 && scrollY>=Math.min(64,document.documentElement.scrollHeight-innerHeight-1))
 }
 pinNav()
 window.addEventListener('pageshow',pinNav)
 let pending=false
 function progress(){
  if(pending)return
  pending=true
  requestAnimationFrame(()=>{
   pinNav()
   const height=document.documentElement.scrollHeight-innerHeight
   line.style.transform='scaleX('+Math.max(0,Math.min(1,scrollY/Math.max(1,height)))+')'
   pending=false
  })
 }
 window.addEventListener('scroll',progress,{passive:true})
 window.addEventListener('resize',progress)
 reduce.addEventListener('change',progress)
 if('ResizeObserver' in window)new ResizeObserver(progress).observe(document.body)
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
