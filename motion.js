const reduced=matchMedia('(prefers-reduced-motion:reduce)')
const scene=el('scene')
const tiles=document.createElement('canvas')
tiles.id='tiles'
tiles.setAttribute('aria-hidden','true')
scene.after(tiles)
const ctx=tiles.getContext('2d')
let wipe=0
function changeScene(url){
 if(scene.getAttribute('src')===url)return
 cancelAnimationFrame(wipe)
 tiles.hidden=true
 const w=tiles.width=scene.clientWidth,h=tiles.height=scene.clientHeight
 if(!reduced.matches && scene.complete && scene.naturalWidth){
  tiles.hidden=false
  const scale=Math.max(w/scene.naturalWidth,h/scene.naturalHeight)
  const dw=scene.naturalWidth*scale,dh=scene.naturalHeight*scale
  ctx.drawImage(scene,(w-dw)*(w<=720 ? .6 : .5),(h-dh)/2,dw,dh)
  const size=Math.max(20,Math.round(w/36))
  const blocks=[]
  for(let x=0;x<w;x+=size)for(let y=0;y<h;y+=size){
   blocks.push({x,y,time:340*x/w+80*y/h+Math.random()*150})
  }
  blocks.sort((a,b)=>b.time-a.time)
  let start
  function paint(now){
   if(!start)start=now
   if(reduced.matches){tiles.hidden=true;return}
   while(blocks.length && blocks[blocks.length-1].time<=now-start){
    const {x,y}=blocks.pop()
    ctx.clearRect(x,y,size,size)
   }
   if(blocks.length)wipe=requestAnimationFrame(paint)
   else tiles.hidden=true
  }
  wipe=requestAnimationFrame(paint)
 }
 scene.src=url
}
function reveal(node,delay=0){
 if(reduced.matches || !node.animate)return
 node.getAnimations().forEach(a=>a.cancel())
 node.animate([{opacity:0,transform:'translateY(14px)',clipPath:'inset(0 0 65% 0)'},{opacity:1,transform:'none',clipPath:'inset(0)'}],
 {duration:460,delay,fill:'backwards',easing:'cubic-bezier(.2,.7,.2,1)'})
}
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
   if(!entry.isIntersecting)return
   const node=entry.target
   observer.unobserve(node)
   reveal(node,node.tagName==='ARTICLE' && innerWidth>720?Array.from(node.parentNode.children).indexOf(node)*90:0)
  })
 },{threshold:.12})
 document.querySelectorAll('article,section h2,.stamp').forEach(node=>observer.observe(node))
}

