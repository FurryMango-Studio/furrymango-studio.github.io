(()=>{
 let rows=[]
 const byId=id=>document.getElementById(id)
 const query=byId('query'),product=byId('product'),status=byId('status')
 function update(data){
  if(!Array.isArray(data?.rows))return
  rows=data.rows
  for(const [select,key] of [[product,'project'],[status,'state']]){
  const previous=select.value
  select.length=1
  for(const value of new Set(rows.map(row=>row[key])))select.add(new Option(value,value))
  if(rows.some(row=>row[key]===previous))select.value=previous
 }
 byId('stamp').textContent='数据更新 '+data.updated
 render()
 }
 function render(){
  const body=byId('records')
  body.replaceChildren()
  const term=query.value.trim().toLowerCase()
  for(const row of rows){
   if(product.value && product.value!==row.project || status.value && status.value!==row.state)continue
   if(!('#'+row.id+' '+row.project+' '+row.title+' '+(row.version||'')).toLowerCase().includes(term))continue
   const tr=body.insertRow()
   for(const value of ['#'+row.id,row.project,row.title,row.state,row.date])tr.insertCell().textContent=value
   if(row.version || row.linked){
    const detail=document.createElement('small')
    detail.textContent=row.linked?'见工单 #'+row.linked:(row.state==='已发布'?'版本 ':'预计 ')+row.version
    detail.style.cssText='display:block;font-size:12px;margin-top:6px'
    tr.cells[3].append(detail)
   }
   if(row.sync && row.sync!=='已关联'){
    const note=document.createElement('small')
    note.textContent=row.sync==='本地'?'本地工单':'同步'+row.sync
    note.style.cssText='display:block;font-size:11px;color:#aaa;margin-top:5px'
    tr.cells[3].append(note)
   }
   tr.cells[2].dataset.date=row.date
   if(row.state==='已发布')tr.cells[3].className='done'
  }
  byId('total').textContent='显示 '+body.rows.length+' / '+rows.length+' 条'
  byId('empty').hidden=body.rows.length>0
 }
 query.oninput=product.onchange=status.onchange=render
 byId('reset').onclick=()=>{query.value=product.value=status.value='';render()}
 update(window.publicIssues)
 let busy=false
 function reload(){
  if(busy || document.hidden)return
  busy=true
  const script=document.createElement('script')
  script.src='issues-data.js?v='+Date.now()
  script.onload=()=>{busy=false;script.remove();update(window.publicIssues)}
  script.onerror=()=>{busy=false;script.remove();byId('stamp').textContent='更新失败 · 保留上次数据'}
  document.head.append(script)
 }
 setInterval(reload,30000)
 document.addEventListener('visibilitychange',reload)
 window.addEventListener('focus',reload)
})()
