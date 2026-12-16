function shopPrices(keys,q){
 usuario_();
 const targets=targets_(keys,q,routes_),cache=CacheService.getScriptCache(),rows=[],pending=[];
 for(const a of targets){
  const name='catalog3:'+a[1]
  const hit=cache.get(name)
  if(hit)rows.push(...JSON.parse(hit))
  else pending.push(a)
 }
 if(pending.length){
  const results=UrlFetchApp.fetchAll(pending.map(a=>({url:a[1],muteHttpExceptions:true,headers:{'Accept-Language':'es-ES'}})))
  results.forEach((result,j)=>{
   const [id,url,key]=pending[j]
   try{
    if(result.getResponseCode()!==200)return
    const list=parseStore(id,result.getContentText('UTF-8'),key)
    rows.push(...list)
    if(list.length)cache.put('catalog3:'+url,JSON.stringify(list),1800)
   }catch(e){}
  })
 }
 return rows
}
