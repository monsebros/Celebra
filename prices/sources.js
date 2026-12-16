// Entradas públicas. Las rutas que usa el servidor se resuelven desde una lista fija.
function parseStore(id,html,ref){
 const products=[]
 function add(title,p,path='',end=''){
  p=Number(String(p).replace(',','.').replace(/[^\d.]/g,''))
  if(title&&p>0&&p<50000&&!/[<>]/.test(title)&&/^\/[a-z0-9]/i.test(path))products.push([id,title.trim().replace(/\s+/g,' '),p,path,ref,end])
 }
 if(id===0){
  for(const section of JSON.parse(html).categories||[])for(const i of section.products||[]){
   const price=i.price_instructions
   if(!price||!i.published||i.unavailable_from)continue
   const size=price.unit_size,unit=price.size_format
   let format=size&&unit?String(size).replace('.',',')+' '+unit:''
   if(price.total_units>1&&price.pack_size&&Math.abs(price.pack_size*price.total_units-size)<.001)format=price.total_units+' × '+String(price.pack_size).replace('.',',')+' '+unit
   add(i.display_name+(format?' · '+format:''),price.unit_price,'/product/'+i.id)
  }
 }else if(id===1){
  for(const block of html.split('"display_name":"').slice(1)){
   const n=block.split('"')[0],url=block.match(/"url":"(\/[^"]+?\/p\/[a-z\d]+)"/i),p=block.match(/"price":([\d.]+)/)
   if(p&&url&&!block.includes('"units_in_stock":0,')&&!block.includes('"is_club_price":true'))add(n,p[1],url[1])
  }
 }else if(id===2){
  for(const b of html.split('{"app_price":').slice(1)){
   const block=b.replace(/\\u002F/gi,'/')
   const n=block.match(/"name":"([^"]+)","price":"([\d,]+) €/),url=block.match(/"url":"(\/supermercado\/[^"]+\/p)"/)
   if(n&&url&&!block.includes('"units_in_stock":0,'))add(n[1],n[2],url[1])
  }
  if(!products.length)for(const b of html.split('class="product-card__media"').slice(1)){
   const n=b.match(/alt="([^"]+)"/),url=b.match(/href="(\/supermercado\/[^"]+\/p)"/),p=b.match(/class="product-card__price"[^>]*>\s*([\d,]+)/)
   if(n&&url&&p)add(n[1],p[1],url[1])
  }
 }else if(id===3){
  const exp=html.match(/Precios válidos hasta el (\d+) de (\w+) de (\d{4})/i)
  const months='enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' ')
  const until=exp?exp[3]+'-'+String(months.indexOf(exp[2].toLowerCase())+1).padStart(2,'0')+'-'+exp[1].padStart(2,'0'):''
  for(const part of html.split('<article ').slice(1)){
   const b=part.split('</article>')[0],desc=b.match(/<p class="descripcion_producto">([^<]+)</)
   if(!desc)continue
   const brand=(b.match(/class="marca_producto">([^<]+)</)||[])[1]||''
   const p=b.match(/class="precio_oferta_vigente"[^>]*>(\d+)<span[^>]*>(,\d+)/)
   const reg=b.match(/class="precio_habitual">\s*(?:COMPRANDO 1 UD. )?([\d,]+)&euro;([^<]*)</)
   const unit=reg&&reg[2].trim()
   const name=desc[1]+' '+brand.replace(/&nbsp;/g,'')+(unit?' · '+(/^\/\d/.test(unit)?'':'1 ')+unit.replace(/^\//,''):'')
   if(p||reg)add(name,p?p[1]+p[2]:reg[1],'/folleto-ofertas.htm',until)
  }
 }else if(id===4){
  for(const part of html.split('{"id":"').slice(1)){
   const n=part.match(/^[a-z0-9-]+","title":"([^"]+)","type":"crop"/i)||part.match(/^[a-z0-9-]+","type":"crop","flyer_id":"[0-9]+","title":"([^"]+)"/i)
   if(!n||(!part.includes('"retailerName":"Supercor"')&&!part.includes('"retailer":"2187"')))continue
   const p=part.match(/"price":"€\s*([\d.,]+)"/),link=part.match(/"href":"(\/Catalogos\/[^"]+)"/),end=part.match(/"end_date":"([\d-]+)/)
   const fallback=part.match(/"flyer_id":"(\d+)"/)
   if(p&&!link&&fallback&&n[1].length>3&&!/tambi.n disponible|mostrador/i.test(n[1]))add(n[1],p[1],'/Catalogos/'+fallback[1],end?.[1]||'')
   if(p&&link&&n[1].length>3&&!/tambi.n disponible|mostrador|estropajor/i.test(n[1]))add(n[1],p[1],link[1].replace(/\\u0026/g,'&'),end?.[1]||html.match(/"end_date":"([\d-]+)/)?.[1]||'')
  }
 }
 return products
}

function targets_(keys,q,routes_){
 const list=[]
 if(!Array.isArray(keys)||typeof q!=='string'||q.length>65||q.trim().length<2)return []
 for(const ref of [...new Set(keys.slice(0,6))]){
  if(typeof ref!=='string')continue
  if(ref==='dia')list.push([1,'https://www.dia.es/search?q='+encodeURIComponent(q),ref])
  else if(ref==='scnow')list.push([4,'https://www.tiendeo.com/Folletos-Catalogos/supercor',ref])
  else if(Object.prototype.hasOwnProperty.call(routes_,ref))list.push([...routes_[ref],ref])
 }
 return list
}

if (typeof module !== 'undefined') module.exports = {targets_, parseStore}
