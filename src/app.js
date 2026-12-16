const $=s=>document.querySelector(s),esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'), num=n=>Number(n).toLocaleString('es-ES',{maximumFractionDigits:4}),eur=c=>(c/100).toLocaleString('es-ES',{style:'currency',currency:'EUR'}),val=x=>x===''?'':Number(x),round=n=>Math.round(n*10000)/10000
const paths={
people:'M15 21v-2a5 5 0 00-5-5H7a5 5 0 00-5 5v2 M12.5 7a4 4 0 11-8 0 4 4 0 018 0M16 3a4 4 0 010 8M18 14a5 5 0 014 5v2',
share:'M9 10l7-4M9 14l7 4M9 12a3 3 0 11-6 0 3 3 0 016 0M22 5a3 3 0 11-6 0 3 3 0 016 0M22 19a3 3 0 11-6 0 3 3 0 016 0',
cart:'M2 3h3l3 13h11l3-9H6M10 20a1 1 0 11-2 0 1 1 0 012 0M20 20a1 1 0 11-2 0 1 1 0 012 0',
menu:'M2 15h20M4 15a8 8 0 0116 0M12 7V4M10 4h4M3 19h18',
wallet:'M21 9V6H5a2 2 0 010-4h13v4M3 4v15q0 2 2 2h16v-5M22 10h-5a3 3 0 000 6h5zM17 13h.1',
person:'M17 8a5 5 0 11-10 0 5 5 0 0110 0M3 22a9 7 0 0118 0',
check:'M5 12l5 5L20 6',circle:'M22 12a10 10 0 11-20 0 10 10 0 0120 0M7 12l3 3 7-7',
clock:'M22 12a10 10 0 11-20 0 10 10 0 0120 0M12 6v6l4 2',
plus:'M4 12h16M12 4v16',minus:'M4 12h16',up:'M6 15l6-6 6 6',down:'M6 9l6 6 6-6',
edit:'M15 5l4 4M4 16L17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1Z',
close:'M5 5l14 14M19 5L5 19',
leaf:'M3 21L15 9M6 18C-3 5 16 6 21 2c0 11-3 20-15 16Z',
cheese:'M2 11l13-8q6 2 7 8v10H2zM2 11h20M10 16a2 2 0 11-4 0 2 2 0 014 0M16 15h.1',
wine:'M6 3H18L19 10a7 7 0 01-14 0ZM6 9h12M12 17v5M7 22h10',
star:'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z',
download:'M12 2v13M6 10l6 6 6-6M3 16v5h18v-5'}
const ico=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'

let s,tab=0,filter=0,fold=new Set(),timer
const qty=i=>i.q!==''?i.q:i.b&&i.a!==''?Math.ceil(round(i.a*s.guests/i.b)):''
const pending=i=>!i.home&&(i.p===''||qty(i)==='')
const cost=i=>pending(i)||i.home?0:Math.round(Math.round(i.p*100)*qty(i))
const sum=arr=>arr.reduce((a,i)=>a+cost(i),0),total=()=>sum(s.items),missing=()=>s.items.filter(pending).length
const paying=()=>s.guests-s.free,remaining=()=>paying()-s.groups.reduce((n,g)=>n+g[1],0)
function notify(msg){$('#toast').textContent=msg;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',3500)}
function step(x,key,title){
return `<div class="step"><button aria-label="Restar · ${esc(title)}" onclick="adjust('${key}',-1)">${ico('minus')}</button><input type="number" step="1" min="0" aria-label="${esc(title)}" placeholder="—" value="${x}" onchange="adjust('${key}',0,this.value)"><button aria-label="Sumar · ${esc(title)}" onclick="adjust('${key}',1)">${ico('plus')}</button></div>`}
function adjust(k,d,v){
 let j=+k.slice(1),isQ=k[0]=='q',gr=k[0]=='g'&&k!='guests',cur=isQ?qty(s.items[j]):gr?s.groups[j][1]:s[k]
 let x=d?(+cur||0)+d:v===''?cur:Math.round(+v)
 if(isQ)s.items[j].q=v===''?'':Math.max(0,Math.min(x,99999))
 else if(gr)s.groups[j][1]=Math.max(1,Math.min(x,cur+remaining()))
 else if(k==='free')s.free=Math.max(0,Math.min(s.guests-1,x))
 else s.guests=Math.min(999,Math.max(1,x))
 s.free=Math.min(s.free,s.guests-1)
 save();render()
}
function stats(){
 const n=missing(),done=s.items.filter(i=>i.done||i.home).length
 $('#stats').innerHTML=[['wallet',n?'Subtotal estimado':'Costo total',eur(total())],['person','Por persona',eur(total()/s.guests)],['circle','Compra lista',done+' de '+s.items.length],['clock','Por completar',n+' '+(n===1?'artículo':'artículos')]].map(([k,t,v],i)=>`<button class="metric" onclick="go(${i==1?2:0},${[0,0,3,2][i]})"><!-- -->${ico(k)}<div><span>${t}</span><b>${v}</b></div></button>`).join('')
}
function go(t,f=0){tab=t;filter=f;fold.clear();render()}
function render(){
 if(!s)return home(archived)
 $('#event').hidden=false;$('#start').hidden=true
 $('header h1').textContent=s.title
 $('.date').textContent=pretty(s.date)+(s.time?' · '+s.time:'')
 $('header img').hidden=s.theme!==1
 $('#hero').hidden=s.theme===1
 if(s.theme!==1)banner($('#hero'),s)
 
 $('#guests').innerHTML=ico('people')+'Comensales'+step(s.guests,'guests','Comensales')
 $('#share').innerHTML=ico('share')+'Compartir menú'
 stats()
 $('nav').innerHTML=['Compra','Menú','Reparto','Invitación'].map((t,j)=>`<button class="${j===tab?'on':''}" onclick="go(${j})">${ico(['cart','menu','people','star'][j])}${t}</button>`).join('')
 $('#content').innerHTML=[shopping,menu,split,invite][tab]()
 if(tab===1)draw();if(tab===3)paint()
}
const options=(a,x)=>a.map((n,j)=>`<option value="${j}" ${x===j?'selected':''}>${n}</option>`).join('')
function row(i){
 let j=s.items.indexOf(i),q=qty(i)
 return `<div data-index="${j}" class="row ${i.done||i.home?'done':''}">
 <button class="check" role="checkbox" aria-checked="${!!(i.done||i.home)}" aria-label="Comprado · ${esc(i.n)}" onclick="toggle(${j})">${i.done||i.home?ico('check'):''}</button>
 <div><button class="name" onclick="edit(${j})">${esc(i.n)}</button><small>${i.home?'En casa':i.b?num(i.b)+' '+esc(i.u):'Formato pendiente'} · ${sourceLink(i)} <button class="compare" onclick="edit(${j},true)">Comparar</button></small><small>${i.store!=null?esc(i.desc):''}${i.checked?' · '+esc(i.checked.split('-').reverse().join('/')):''}${i.until?' · hasta '+esc(i.until):''}</small></div>
 <div>${i.a===''?'—':num(i.a)+' '+esc(i.u)}</div>
 <div>${step(q,'q'+j,i.n+' · cantidad')}</div>
 <div><div class="money"><input class="${i.p===''?'missing':''}" type="number" min="0" step=".01" inputmode="decimal" value="${i.p}" placeholder="—" aria-label="Precio de ${esc(i.n)}" oninput="price(${j},this.value,this)" onchange="this.value=s.items[${j}].p;if(filter===2)render()"><span>€</span></div></div>
 <b class="line ${pending(i)?'pending':''}">${pending(i)?'Pendiente':eur(cost(i))}</b>
 <button class="icon" aria-label="Editar ${esc(i.n)}" onclick="edit(${j})">${ico('edit')}</button></div>`
}
function toggle(j){let i=s.items[j];if(i.home){i.home=false;i.done=false}else i.done=!i.done;save();render()}
function price(j,v,input){
 const item=s.items[j],row=input?.closest('.row')
 if(item.url)item.priceManual=true
 item.p=v===''?'':Math.max(0,Math.round(v*100)/100)
 save();stats()
 if(!row)return
 input.classList.toggle('missing',v==='')
 const line=row.querySelector('.line')
 line.textContent=pending(item)?'Pendiente':eur(cost(item))
 line.classList.toggle('pending',pending(item))
 const cat=row.closest('.panel')
 cat.querySelector('.category b').textContent=eur(sum([...cat.querySelectorAll('.row')].map(r=>s.items[+r.dataset.index])))
}
function shopping(){
 let shown=s.items.filter(i=>[true,!i.done&&!i.home,pending(i),i.done||i.home][filter])
 return `<div class="tools"><h2>Lista de compra</h2><div class="flex"><select class="filter" aria-label="Filtrar artículos" onchange="go(0,+this.value)">${options(['Todos los artículos','Por comprar','Por completar','Listos'],filter)}</select><button class="outline" onclick="newCategory()">Categoría +</button><button class="solid" onclick="edit(-1)">${ico('plus')}Añadir artículo</button></div></div>`+
 categoryList(s).map((c,j)=>{
 let a=shown.filter(i=>i.c===j);if(!a.length)return j>=cats.length+specials.length&&!filter?`<div class="panel"><button class="category" onclick="edit(-1,false,${j})">${ico('plus')}${esc(c)} · Añadir artículo</button></div>`:''
 return `<div class="panel"><button class="category" aria-expanded="${!fold.has(j)}" onclick="fold.has(${j})?fold.delete(${j}):fold.add(${j});render()">${ico(['leaf','cheese','cart','menu','wine','star'][j]||'cart')}${esc(c)}<span>(${a.length})</span><b>${eur(sum(a))}</b>${ico(fold.has(j)?'down':'up')}</button>${fold.has(j)?'':'<div class="cols"><i></i><div>Producto</div><div>Por persona</div><div>Cantidad</div><div>Precio / ud.</div><div class="line">Importe</div></div>'+a.map(row).join('')}</div>`}).join('')+
 (!shown.length?'<p class="panel box">No hay artículos con este filtro.</p>':'')+
 `<p class="note">Los precios iniciales de DIA son del 12/12/2026. Pulsa Comparar para elegir otro producto. BM y Supercor solo tienen ofertas de folleto. Pueden variar por tienda, fecha o disponibilidad. Se cuentan envases completos. El subtotal excluye los pendientes y lo que ya tienes en casa. Marcar una compra como hecha mantiene su costo.</p>`
}
function openDialog(html,fn){
 let d=$('dialog'),f=$('form');d.className=fn?'':'preview';f.oninput=null;f.innerHTML=html;f.onsubmit=e=>{e.preventDefault();if(fn){if(fn(new FormData(f))===false)return;d.close();save();render()}};d.showModal();d.scrollTop=0
}
const closeBtn='<button type="button" aria-label="Cerrar" class="icon" onclick="this.closest(\'dialog\').close()">'+ico('close')+'</button>'
function field(t,k,v='',numeric=false,required=false){return `<label>${t}<input name="${k}" value="${esc(v)}" ${numeric?'type="number" min="0" step="any"':'maxlength="200"'} ${required?'required pattern=".*\\S.*"':''}></label>`}
function buttons(j,list){return `<div class="actions">${j>=0?`<button type="button" onclick="removeEntry('${list}',${j})">Eliminar</button>`:'<span></span>'}<button type="button" class="outline" onclick="this.closest('dialog').close()">Cancelar</button><button class="solid">Guardar</button></div>`}
function removeEntry(list,j){
 const bar=$('form .actions')
 bar.innerHTML='<span>¿Eliminar?</span><button type="button" class="outline" onclick="this.closest(\'dialog\').close()">Cancelar</button><button type="button" class="solid" id="yes">Eliminar</button>'
 $('#yes').onclick=()=>{s[list].splice(j,1);$('dialog').close();save();render()}
}
function edit(j,lookupNow=false,category=0){
 seq++;currentOffer=null;choice=-1;clearTimeout(searchTimer)
 let i=s.items[j]||{c:category,b:1,u:'ud.',q:'',a:''}
 openDialog(`<div class="between"><h2>${j<0?'Añadir':'Editar'} artículo</h2>${closeBtn}</div>
 ${field('Producto','n',i.n,false,true)}
 <button type="button" class="outline" onclick="compare()">Comparar en 5 supermercados</button>
 <small>${cloud||location.protocol==='https:'?'Al buscar, se consulta DIA con el nombre del producto y se revisan los catálogos disponibles.':'Comparación con el catálogo descargado el 12/12/2026.'}</small>
 <div id="picked" class="note">${i.url?sourceLink(i)+' · '+esc(i.desc):''}</div>${searchPanel()}
 <label>Categoría<select name="c" onchange="const h=this.value!='-1';document.querySelector('#addCat').hidden=h;this.form.elements.extra.required=!h">${options(categoryList(s).map(esc),i.c)}<option value="-1">+ Nueva categoría</option></select></label>
 <label hidden id="addCat">Nombre de la nueva categoría<input name="extra" maxlength="60" pattern=".*\\S.*"></label>
 ${field('Uso o notas','t',i.t)}
 <div class="flex">${field('Por persona','a',i.a,true)}${field('Unidad (g, ml, ud.)','u',i.u)}${field('Por envase','b',i.b,true)}</div>
 <div class="flex">${field('Cantidad fija de envases','q',i.q,true)}${field('Precio por envase (€)','p',i.p,true)}</div>
 <p class="note" id="calc"></p>
 <label><input style="display:inline;width:auto" type="checkbox" name="home" ${i.home?'checked':''}> Ya lo tengo en casa · no sumar</label>
 ${buttons(j,'items')}`,fd=>{
 let o={...i,...Object.fromEntries(fd),home:fd.has('home')};for(let k of ['c','a','b','q','p'])o[k]=val(o[k])
 if(o.p!=='')o.p=Math.round(o.p*100)/100
 if(currentOffer&&o.q===''&&(!o.a||!o.b)){$('#picked').textContent='Escribe una cantidad fija de envases o completa la ración y el contenido por envase.';$('form').elements.q.focus();return false}
 if(o.c===-1)o.c=categoryIndex(o.extra)
 delete o.extra
 if(currentOffer){Object.assign(o,currentOffer);o.priceManual=o.p!==currentOffer.selectedPrice;delete o.selectedPrice}
 else if(o.n!==i.n||o.b!==i.b||o.u!==i.u){o.url='';delete o.store;delete o.until;delete o.desc;delete o.checked}
 else if(o.p!==i.p&&i.url)o.priceManual=true
 if(j<0){s.items.push(o);filter=0}else s.items[j]=o
 fold.delete(o.c)
 })
 let update=()=>{let f=Object.fromEntries(new FormData($('form')));$('#calc').textContent=(f.a!==''?'Para '+s.guests+' personas necesitas '+num(round(f.a*s.guests))+' '+f.u+'. ':'')+(f.q!==''?'La cantidad queda fija. Borra el valor para recalcular según los comensales.':+f.b&&f.a!==''?'Compra automática de '+Math.ceil(round(f.a*s.guests/f.b))+' envases.':'Indica una cantidad fija o completa la ración y el formato.')};$('form').oninput=update;update()
 const nameInput=$('form').elements.n
 if(j<0)nameInput.dataset.fresh='yes'
 nameInput.oninput=()=>{currentOffer=null;$('#picked').textContent='';$('#term').value=nameInput.value;choice=-1;scheduleSearch(nameInput.value)}
 $('#term').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();scheduleSearch(e.target.value,true)}}
 if(lookupNow)compare()
}
function draw(id='#card'){
 let el=$(id),ctx=el.getContext('2d'),lines=[],y=105
 function add(txt,font,height,color='#821b32',max=907){
 ctx.font=font;let line=''
 function push(){lines.push([line,font,y,color]);line='';y+=height}
 for(let word of txt.trim().split(/\s+/)){
 if(line&&ctx.measureText(line+' '+word).width>max)push()
 if(line)line+=' '
 for(let letter of word){if(ctx.measureText(line+letter).width>max)push();line+=letter}}
 if(line)push()
 }
 add(pretty(s.date).toUpperCase(),'bold 25px Arial',99)
 add(s.title,'italic '+Math.min(96,1480/s.title.length+24)+'px Georgia',100)
 add('M E N Ú','24px Arial',55,'#88602a')
 visibleCourses(s).forEach(({name:c,items:a})=>{
 y+=37;add('—   '+c.toUpperCase()+'   —','bold 29px Arial',60,'#966328')
 for(let [,n,t] of a){add(n,'44px Georgia',50,'#451d26');if(t){y-=5;add(t,'italic 31px Georgia',37,'#704c44',800);y+=10}y+=10}
 })
 y+=26;add('✦   ¡Buen provecho!   ✦','italic 46px Georgia',92)
 el.width=1080;el.height=y;ctx.fillStyle='#fffbf2';ctx.fillRect(0,0,1080,y)
 for(let pad of [26,39]){ctx.strokeStyle=pad===26?'#801831':'#bc904c';ctx.lineWidth=pad===26?4:2;ctx.strokeRect(pad,pad,1080-2*pad,y-2*pad)}
 for(let x of [68,1012])for(let z of [68,y-68]){ctx.beginPath();for(let i=0;i<16;i++){let r=i%2?7:i%4?15:24;ctx.lineTo(x+r*Math.cos(i*Math.PI/8),z+r*Math.sin(i*Math.PI/8))}ctx.closePath();ctx.fillStyle='#851c34';ctx.fill()}
 ctx.textAlign='center';ctx.textBaseline='middle'
 for(let [t,f,h,c] of lines){ctx.font=f;ctx.fillStyle=c;ctx.fillText(t,540,h)}
}
function shareMenu(){
 openDialog(`<div class="between"><strong>Menú para compartir</strong>${closeBtn}</div><div class="actions"><button type="button" class="outline" onclick="send(false)">${ico('download')}Descargar PNG</button><button type="button" class="solid" onclick="send(true)">${ico('share')}Compartir</button></div><canvas id="shareCard"></canvas><small id="msg"></small>`);draw('#shareCard')
}
async function send(share){
 let blob=await new Promise(r=>$('#shareCard').toBlob(r)),files=[new File([blob],'Menu.png',{type:'image/png'})]
 if(share&&navigator.canShare?.({files})){try{await navigator.share({files});return}catch(e){if(e.name==='AbortError')return}}
 download(blob,files[0].name)
 if(share){$('#msg').textContent='Tu navegador no admite compartir directamente. Envía la imagen descargada.';$('#msg').scrollIntoView()}
}
function download(blob,name){let link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)}
function split(){
 let left=remaining(),base=Math.floor(total()/paying()),extra=total()%paying(),pos=0
 function amount(n){let c=n*base+Math.max(0,Math.min(extra-pos,n));pos+=n;return left<0?'—':eur(c)}
 let rows=s.groups.map(([name,n],j)=>`<div class="group"><input aria-label="Nombre del grupo" maxlength="70" value="${esc(name)}" onchange="s.groups[${j}][0]=this.value;save()">${step(n,'g'+j,'Cuotas de '+name)}<b>${amount(n)}</b><button class="icon" aria-label="Desagrupar" onclick="s.groups.splice(${j},1);save();render()">${ico('close')}</button></div>`).join('')
 for(let j=0;j<left;j++)rows+=`<div class="group"><button onclick="nameOne(${j})">${ico('edit')}Pago individual ${j+1}</button><small>1 cuota</small><b>${amount(1)}</b></div>`
 return `<div class="tools"><h2>Reparto de gastos</h2></div>
 <div class="menuGrid"><div><div class="panel box"><div class="between">Comensales <b>${s.guests}</b></div><br><div class="between">No pagan ${step(s.free,'free','Personas que no pagan')}</div><p class="note">Incluye aquí a los niños y a cualquier invitado que no pague. Todos cuentan para la comida.</p><div class="between">Personas que pagan <b>${paying()}</b></div><h3>Por cuota · ${eur(total()/paying())}</h3>${missing()?'<p class="pending">Reparto provisional. Quedan '+missing()+' artículos por completar.</p>':''}</div>
 <p class="note">Un pago puede cubrir varias cuotas. Por ejemplo, si dos personas pagan juntas, asigna 2 cuotas a su grupo. Si comparten una sola cuota, marca a una como exenta y asigna 1 cuota al grupo. Los céntimos sobrantes se reparten en orden.</p></div>
 <div><div class="between"><h3>Quién paga</h3>${left>0?'<button onclick="addGroup()">'+ico('plus')+'Agrupar personas</button>':''}</div>
 ${left<0?'<p class="panel box pending">Sobran '+(-left)+' cuotas asignadas. Reduce las cuotas o desagrupa un pago con la ×.</p>':''}
 <div class="panel">${rows}<div class="category">Total a repartir<b>${eur(total())}</b></div></div></div></div>`
}
function addGroup(){s.groups.push(['Nuevo grupo',Math.min(remaining(),2)]);save();render()}
function nameOne(j){openDialog('<h2>Asignar una cuota</h2>'+field('Nombre','person','',false,true)+buttons(-1,''),fd=>s.groups.push([fd.get('person').trim(),1]))}
