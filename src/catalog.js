const stores=['Mercadona','DIA','Carrefour','BM','Supercor']
const origins=['https://tienda.mercadona.es','https://www.dia.es','https://www.carrefour.es','https://www.bmsupermercados.es','https://www.tiendeo.com']
const specials=['Carnes y pescados','Postres y dulces','Decoración','Menaje','Música y entretenimiento','Alquileres y servicios','Regalos','Transporte','Otros']
const categoryList=d=>[...cats,...specials,...(d.extraCats||[])]
const cleanName=t=>String(t).trim().replace(/\s+/g,' ')
const normal=t=>String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
function categoryIndex(t){
 const list=categoryList(s),j=list.findIndex(n=>normal(n)===normal(t))
 if(j>=0)return j
 if(!s.extraCats)s.extraCats=[]
 s.extraCats.push(cleanName(t))
 return list.length
}
function newCategory(){
 openDialog(`<div class="between"><h2>Nueva categoría</h2>${closeBtn}</div><label>Nombre<input name="category" maxlength="60" required pattern=".*\\S.*" placeholder="Por ejemplo, Fotografía"></label><p class="note">Se guardará para esta actividad y podrás elegirla al añadir o editar artículos.</p><button class="solid">Guardar categoría</button>`,fd=>{const c=categoryIndex(fd.get('category'));filter=0;fold.delete(c);notify('Categoría disponible en esta actividad')})
}
function sourceLink(i){
 const store=Number.isInteger(i.store)?i.store:1
 if(!i.url||!origins[store]||!/^\/[a-z\d]/i.test(i.url))return 'Manual'
 return `<a href="${origins[store]}${esc(i.url)}" target="_blank" rel="noopener noreferrer" title="${esc(i.desc)}">${stores[store]}</a>`+(i.priceManual?' · ajustado':'')
}
function gram(q){return Math.round(q*100000)/100000}
function sizeOf(text){
 const m=text.toLowerCase().match(/(?:^|[^\d.,])(\d+\s*[x×]\s*)?(\d+(?:[,.]\d+)?)\s*(kg|grs?|g|ml|cl|litros?|l|uds?|unidades|unidad|u)\b/)
 if(!m)return null
 const unit=m[3],multiple=m[1]?parseInt(m[1]):1,amount=+m[2].replace(',','.')
 let factor=unit==='kg'||unit.startsWith('l')?1000:unit==='cl'?10:1
 return {size:gram(multiple*amount*factor),unit:unit.startsWith('u')?'ud.':unit==='kg'||unit.startsWith('g')?'g':'ml',multiple}
}
function unitCost(row){
 const size=sizeOf(row[1]);return size&&size.size>0?eur(row[2]*100*(size.unit==='ud.'?1:1000)/size.size)+' / '+({g:'kg',ml:'L','ud.':'ud.'})[size.unit]:'Ver formato'
}
function convertOffer(n,unit){
 const parsed=sizeOf(n),from=sizeOf('1 '+unit)
 if(!parsed)return null
 if(unit.startsWith('bot')&&parsed.unit==='ml')return [parsed.multiple,unit]
 if(from&&from.unit===parsed.unit)return [gram(parsed.size/from.size),unit]
 return null
}
function queryFor(n){
 return n.split('·')[0].replace(/^Papas$/i,'patata').replace(/petit pois/i,'guisantes').replace(/tocineta/i,'bacon').replace('Cebollín','cebolleta').replace('Queso crema DIA','queso de untar').replace('Pierna de jamón serrano','jamón serrano').replace('Gildas de anchoa','gilda').replace('Petit pois','guisantes').trim()
}
const simplify=t=>normal(t).replace(/\b(papas?|patatas?)\b/g,'patata').replace(/\b(tocineta|bacon)\b/g,'bacon').replace(/\b(untar|crema)\b/g,'crema').replace(/\b([a-z]{4,})s\b/g,'$1').replace(/\b(de|en|de(l)?|una?|por|con|para|y|a|la|los)\b/g,' ').replace(/ +/g,' ').trim()
const indexRows=rows=>rows.map(r=>[r,simplify(r[1])])
let catalogIndex,preview=[],currentOffer=null,seq=0,searchTimer,cacheOffers=new Map(),choice=-1
function findProducts(index,q){
 const str=simplify(q),words=str.split(' ').filter(Boolean)
 if(!words.length)return []
 return index.filter(([r,t])=>words.every(w=>(' '+t).includes(' '+w))).sort((a,b)=>{
 const score=t=>((t+' ').startsWith(str+' ')?-100:(' '+t+' ').includes(' '+str+' ')?-64:t.startsWith(str)?-30:0)+t.length*.35
 return score(a[1])-score(b[1])||a[0][2]-b[0][2]
 }).map(v=>v[0])
}
function searchPanel(){
 return `<section class="searchBox" id="searchBox" hidden>
 <div class="between"><strong>Comparar precios</strong><button type="button" onclick="hideResults()" aria-label="Cerrar comparador">${ico('close')}</button></div>
 <input id="term" placeholder="Ej. leche entera" aria-label="Buscar producto" maxlength="65" oninput="scheduleSearch(this.value)">
 <div class="stores"></div><small id="progress" role="status"></small><div id="offers"></div>
 <small>Catálogo parcial. BM muestra precios sin cuenta. Supercor usa folletos de Tiendeo. Comprueba el formato, la vigencia y el precio de tu tienda.</small></section>`
}
function hideResults(){seq++;clearTimeout(searchTimer);$('#searchBox').hidden=true}
function compare(){
 const n=$('form').elements.n.value
 $('#searchBox').hidden=false;$('#term').value=queryFor(n);choice=-1
 scheduleSearch($('#term').value,true)
 $('#term').focus();$('#term').select()
}
function scheduleSearch(q,instant=false){
 const v=++seq
 clearTimeout(searchTimer)
 if(!$('#searchBox'))return
 $('#searchBox').hidden=false
 if(normal(q).length<2){$('#offers').innerHTML='';$('.stores').innerHTML='';$('#progress').textContent='Escribe al menos dos letras.';return}
 searchTimer=setTimeout(()=>lookup(q,v),instant?0:450)
}
function getFresh(keys,q){
 if(cloud)return new Promise((ok,fail)=>google.script.run.withSuccessHandler(ok).withFailureHandler(fail).shopPrices(keys,q))
 return fetch('/api/precios',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({keys,q}),signal:AbortSignal.timeout(14000)}).then(r=>r.json())
}
async function lookup(q,v){
 if(v!==seq||!$('#term'))return
 if(!catalogIndex)catalogIndex=indexRows(priceRows)
 const local=findProducts(catalogIndex,q)
 const live=cloud||location.protocol==='https:'&&document.querySelector('link[rel=manifest]')
 function show(rows=[],done=false){
  if(v!==seq||!$('#offers'))return
  const seen=new Set()
  preview=[...rows,...local].filter(r=>{
   const id=r[0]+':'+(r[0]>=3?r[1]+r[3].split('?')[0]:r[3])
   if(seen.has(id))return false
   seen.add(id);return true
  })
  $('#progress').textContent=(live&&!done?'Actualizando… · ':rows.length?rows.length+' coincidencias en línea · ':live?'Sin coincidencias en línea · ':'')+'Referencias guardadas el 12/12/2026'
  displayOffers()
 }
 show()
 if(!live)return
 const cached=cacheOffers.get(normal(q))
 if(cached&&Date.now()-cached.time<300000){show(cached.rows,true);return}
 const keys=['dia','ofbm','scnow']
 for(let shop of [0,2,4]){
  const ref=local.find(x=>x[0]===shop)?.[4]
  if(ref)keys.push(ref)
 }
 try{
  const fresh=await getFresh(keys,cleanName(q).slice(0,65))
  const rows=findProducts(indexRows(fresh),q).map(r=>[...r.slice(0,6),true])
  if(rows.length)cacheOffers.set(normal(q),{time:Date.now(),rows})
  show(rows,true)
 }catch{show([],true)}
}
function displayOffers(){
 const bucket=stores.map((_,k)=>preview.map((r,j)=>r[0]===k?j:-1).filter(j=>j>=0))
 $('.stores').innerHTML=['Todos',...stores].map((t,j)=>`<button type="button" aria-pressed="${choice===j-1}" onclick="choice=${j-1};displayOffers()">${t} ${j?bucket[j-1].length:preview.length}</button>`).join('')
 const order=choice<0?Array.from({length:10},(_,i)=>bucket.map(a=>a[i])).flat().filter(i=>i!==undefined):bucket[choice].slice(0,60)
 $('#offers').innerHTML=order.map(j=>{
 const r=preview[j],[store,n,p,url,ref,end,live]=r
 const title=store===4?'Supercor · Tiendeo':stores[store]
 return `<div class="offer"><div><a target="_blank" rel="noopener noreferrer" href="${origins[store]}${esc(url)}">${title}</a> <small>${live?'En línea':'Referencia'}${end?' · hasta '+esc(end.split('-').reverse().join('/')):''}</small><div>${esc(n)}</div>${end&&s.date>end?'<small class="pending">Termina antes de tu evento</small>':''}</div><div><b>${eur(p*100)}</b><small>${unitCost(r)}</small></div><button type="button" class="outline" onclick="choosePrice(${j})">Elegir</button></div>`
 }).join('')||'<p class="note">Sin resultados. Prueba un nombre más corto o introduce el precio manualmente.</p>'
}
function choosePrice(j){
 const r=preview[j],f=$('form').elements,[id,n,p,url,ref,end,live]=r
 let warn='',parsed=sizeOf(n),converted=convertOffer(n,f.u.value)
 if(!f.n.value.trim()||f.n.dataset.fresh==='yes')f.n.value=n
 if((!f.a.value||+f.a.value===0)&&parsed){f.u.value=parsed.unit;f.b.value=parsed.size;if(!f.q.value)f.q.value=1}
 else if(converted&&+f.a.value>0){f.b.value=converted[0];if(f.q.value)warn='Se conserva la cantidad fija. Bórrala para calcular los envases según la ración.'}
 else{f.b.value='';if(!f.a.value&&!f.q.value)f.q.value=1;warn='Confirma la cantidad de envases o el contenido por envase. No se pudo convertir el formato.'}
 f.p.value=p.toFixed(2)
 currentOffer={selectedPrice:p,store:id,desc:n,url,checked:live?new Date().toISOString().slice(0,10):'2026-12-12',until:end,priceManual:false}
 $('#picked').innerHTML=sourceLink(currentOffer)+' · '+esc(n)+' · '+eur(p*100)+'<br>'+esc(warn||'Revisa la cantidad y pulsa Guardar.')
 hideResults();$('form').oninput();$('#picked').scrollIntoView({block:'nearest'})
}
