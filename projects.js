function addProject(i,title,sub,desc,ids){
 const icon=['memory.jpg','hi.png','sea.png'][i]
 const locations=[['水岸老镇','花园庭院','海上遗迹'],['街区','城门','俯瞰地图'],['海上楼阁','夜航','暗室']][i]
 const card=document.createElement('article')
 card.innerHTML=`
  <button class="project" aria-expanded="false" aria-controls="details${i}">
   <img src="images/${icon}" alt="">
   <span><b>${title}</b><small>${sub}</small><em>＋ 展开详情</em></span>
  </button>
  <aside aria-label="${title}场景轮播">
   <button class="shift" aria-label="上一张">‹</button>
   <section class="strip"></section>
   <button class="shift" aria-label="下一张">›</button>
  </aside>
  <section hidden id="details${i}" class="details">
   <p>${desc}</p>
   <nav aria-label="跳转到场景"></nav>
  </section>`
 const toggle=card.querySelector('.project'),details=card.querySelector('.details')
 toggle.onclick=()=>{
  details.hidden=!details.hidden
  toggle.setAttribute('aria-expanded',String(!details.hidden))
  toggle.querySelector('em').textContent=details.hidden?'＋ 展开详情':'－ 收起详情'
  if(!details.hidden)reveal(details)
 }
 const strip=card.querySelector('.strip')
 ids.forEach((id,n)=>{
  const slide=document.createElement('button')
  slide.innerHTML=`<img loading="lazy" src="images/${id}.webp" alt="${title} · ${locations[n]}"><span>0${n+1}</span>`
  slide.onclick=()=>openWork(i,n)
  strip.append(slide)
  const link=document.createElement('button')
  link.textContent=`0${n+1}　${locations[n]} ↗`
  link.onclick=slide.onclick
  details.querySelector('nav').append(link)
 })
 function move(direction){
  if(direction>0)strip.append(strip.firstElementChild)
  else strip.prepend(strip.lastElementChild)
  if(!reduced.matches)strip.animate([{opacity:.5,transform:'translateX('+direction*12+'px)'},{opacity:1,transform:'none'}],{duration:270})
 }
 const panel=card.querySelector('aside')
 panel.firstElementChild.onclick=()=>move(-1)
 panel.lastElementChild.onclick=()=>move(1)
 panel.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault()
   move(e.key==='ArrowLeft'?-1:1)
   if(strip.contains(e.target))strip.firstElementChild.focus()
  }
 }
 let x,y
 panel.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY}
 panel.ontouchend=e=>{
  const dx=e.changedTouches[0].clientX-x
  if(Math.abs(dx)>40 && Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-y))move(dx<0?1:-1)
 }
 el('cards').append(card)
}
