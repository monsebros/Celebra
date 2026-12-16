const themes=['Navidad','Año Nuevo','Juntadera con amigos','Cumpleaños','Bautizo','Fiestas patrias','Thanksgiving','Día de Reyes','Desayuno','Brunch','Otra celebración']
const motifs=['pino','brindis','amigos','pastel','paloma','banderas','calabaza','corona','café','naranja','flor']
const palette=[['Granate','#801831','#f1b668','#ffefe6'],['Bosque','#145743','#dfab4d','#eff5da'],['Atlántico','#153e74','#ee947c','#eaf5ff'],['Lavanda','#533373','#d59ae2','#f8efff'],['Terracota','#993b1b','#ffbb49','#fff1d2'],['Petróleo','#005765','#fd936b','#e2f5ee']]
const defaults=[1,0,5,3,2,2,4,0,4,5,3]
const cloud=typeof google!=='undefined'&&!!google.script?.run
const key='celebra-blank-v3'
const pretty=d=>d?new Date(d+'T12:00:00').toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'}):'Fecha por confirmar'
const stamp=t=>new Date(t).toLocaleString('es-ES',{dateStyle:'short',timeStyle:'short'})
const meta={title:'Mi actividad',theme:10,date:'',time:'',place:'',message:'¡Te esperamos!',color:0,layout:0}
const copy=o=>JSON.parse(JSON.stringify(o))
const record=data=>({data,versions:[],when:Date.now(),archived:false})
let events=[],active=-1,archived=false,prior='',deferred,writeTimer,writing=false,dirty=false,revision=0,ready=false,accountName='',offlineSource=''
const statusText=t=>$('#saved').textContent=t
function boot(){
 if(cloud){
  $('#get').hidden=true
  $('#start').textContent='Abriendo tu historial de Google…'
  google.script.run.withFailureHandler(failCloud).withSuccessHandler(r=>{
   accountName=r.email;$('#user').textContent=accountName
   events=JSON.parse(r.data);revision=r.rev;ready=true;home();statusText('Historial de tu cuenta de Google')
  }).loadEvents()
 }else{
  offlineSource='<!doctype html>'+document.documentElement.outerHTML
  try{
   const raw=localStorage.getItem(key)
   events=raw?JSON.parse(raw):[]
   if(!Array.isArray(events))throw Error()
   ready=true;statusText('Historial en este navegador')
  }catch{ready=true;events=[];statusText('No se pudo leer el historial. Descarga una copia.')}
  home()
  if(location.protocol==='https:'&&'serviceWorker' in navigator&&document.querySelector('link[rel=manifest]'))navigator.serviceWorker.register('./sw.js').catch(()=>{})
 }
}
function failCloud(e){writing=false;dirty=true;statusText('No se guardó en Google. Descarga una copia.');if(!ready)$('#start').textContent=e.message;else notify(e.message)}
function flush(){
 if(!dirty||writing||!ready)return
 dirty=false;writing=true
 google.script.run.withSuccessHandler(r=>{revision=r;writing=false;if(dirty)flush();else statusText('Guardado en Google')}).withFailureHandler(failCloud).saveEvents(JSON.stringify(events),revision)
}
function storeAll(){
 if(!ready)return
 if(cloud){dirty=true;clearTimeout(writeTimer);statusText('Guardando en Google…');writeTimer=setTimeout(flush,450);return}
 try{localStorage.setItem(key,JSON.stringify(events));statusText('Guardado en este navegador · '+stamp(Date.now()))}
 catch{statusText('Sin espacio para guardar. Descarga una copia.');notify('Guarda una copia antes de salir.')}
}
window.addEventListener('beforeunload',e=>{if(dirty||writing){e.preventDefault();e.returnValue=true}})
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e})
function save(){
 if(!s||active<0)return
 const ev=events[active],snapshot=JSON.stringify(s)
 if(prior===snapshot)return
 if(prior){ev.versions.unshift({when:ev.when,data:JSON.parse(prior)});ev.versions.length=Math.min(12,ev.versions.length)}
 ev.data=s;ev.when=Date.now();prior=snapshot;storeAll()
}
function enter(j,t=0){
 active=j;s=events[j].data;prior=JSON.stringify(s);go(t);window.scrollTo(0,0)
}
function home(hist=false){
 if(!ready)return
 archived=hist;active=-1;s=null;prior=''
 $('#event').hidden=true;$('#start').hidden=false
 let list=events.map((e,j)=>({...e,j})).filter(e=>hist||!e.archived).sort((a,b)=>hist?b.when-a.when:a.data.date.localeCompare(b.data.date))
 $('#start').innerHTML=`<div class="top between"><h1>${hist?'Historial':'Mis <i>actividades</i>'}</h1><button class="solid" onclick="eventEditor()">${ico('plus')}Nueva actividad</button></div>
 <div class="cards">${list.map(({data:d,j,when,archived:a,versions:v})=>`<article class="panel">
 <button class="cover" onclick="enter(${j},3)" aria-label="Invitación de ${esc(d.title)}"><canvas id="cover${j}"></canvas></button>
 <div class="box"><div class="between"><span class="date">${a?'ARCHIVADA':themes[d.theme].toUpperCase()}</span><button aria-label="Editar actividad" onclick="enter(${j});eventEditor(true)">${ico('edit')}</button></div>
 <button class="cardname" onclick="enter(${j})">${esc(d.title)}</button>
 <p class="note">${pretty(d.date)}${d.time?' · '+esc(d.time):''}<br>${d.guests} personas · ${eur(d.items.reduce((z,i)=>z+estimate(i,d.guests),0))}${d.items.some(i=>!i.home&&(i.p===''||i.q===''&&(!i.b||i.a==='')))?' parcial':''}</p>
 ${hist?'<small>Actualizada el '+stamp(when)+'</small>':''}
 <div class="between"><button class="solid" onclick="enter(${j})">Abrir</button><button onclick="enter(${j},3)">Invitación</button><button onclick="versions(${j})">Historial (${v.length})</button></div>
 <div class="between second"><button onclick="cloneEvent(${j})">Duplicar</button><button onclick="shareEvent(${j})">${ico('share')}Compartir</button><button onclick="archive(${j})">${a?'Recuperar':'Archivar'}</button></div></div></article>`).join('')}
 ${hist?'':`<button class="newcard" onclick="eventEditor()">${ico('plus')}Nueva actividad</button>`}</div>
 ${hist&&!list.length?'<p>Aquí verás las actividades y sus versiones guardadas.</p>':''}
 ${hist?'':`<h3>Elige un tema</h3><div class="topics">${themes.map((n,j)=>`<button onclick="eventEditor(false,${j})"><canvas id="topic${j}"></canvas>${n}</button>`).join('')}</div>`}`
 list.forEach(({j,data})=>banner($('#cover'+j),data))
 if(!hist)themes.forEach((_,j)=>banner($('#topic'+j),{theme:j,color:defaults[j]},true))
 window.scrollTo(0,0)
}
function estimate(i,n){const q=i.q===''?(i.b?Math.ceil(round(i.a*n/i.b)):0):i.q;return i.home?0:Math.round(Math.round(i.p*100)*q)}
function eventEditor(editing=false,k=3){
 let d=editing?s:{theme:k,title:themes[k],date:'',time:'',guests:10,place:'',message:'¡Te esperamos!'}
 openDialog(`<div class="between"><h2>${editing?'Editar':'Nueva'} actividad</h2>${closeBtn}</div>
 <label>Tema<select name="theme" onchange="if(themes.includes(this.form.elements.title.value))this.form.elements.title.value=themes[this.value]">${options(themes,d.theme)}</select></label>
 <label>Nombre<input name="title" required maxlength="70" value="${esc(d.title)}"></label>
 <div class="flex"><label>Fecha<input type="date" name="date" value="${esc(d.date)}"></label><label>Hora<input type="time" name="time" value="${esc(d.time)}"></label></div>
 <label>Lugar<input name="place" maxlength="100" value="${esc(d.place)}"></label>
 <label>Mensaje de invitación<textarea name="message" maxlength="200">${esc(d.message)}</textarea></label>
 <label>Comensales<input name="guests" type="number" min="1" max="999" required value="${d.guests}"></label>
 <button class="solid">${editing?'Guardar':'Crear actividad'}</button>`,fd=>{
 let o=Object.fromEntries(fd);o.theme=+o.theme;o.guests=+o.guests;o.title=o.title.trim()||themes[o.theme]
 if(editing){if(o.theme!==s.theme)s.color=defaults[o.theme];Object.assign(s,o);s.free=Math.min(s.free,s.guests-1)}
 else{events.push(record({...o,free:0,groups:[],dishes:[],items:[],layout:0,color:defaults[o.theme]}));storeAll();enter(events.length-1,3)}
 })
}
function versions(j){
 let ev=events[j]
 openDialog(`<div class="between"><h2>Historial</h2>${closeBtn}</div><h3>${esc(ev.data.title)}</h3><p class="note">Se conservan las últimas 12 versiones de cada actividad. Recuperar una versión crea una copia independiente.</p>${ev.versions.map(({when,data:d},i)=>`<div class="dish between"><div>${stamp(when)}<small>${esc(d.title)} · ${d.guests} personas · ${d.items.length} artículos · ${eur(d.items.reduce((a,x)=>a+estimate(x,d.guests),0))}</small></div><button type="button" onclick="cloneEvent(${j},${i})">Recuperar</button></div>`).join('')||'Aún no hay cambios.'}`)
}
function cloneEvent(j,i=-1){$('dialog').close();let d=copy(i<0?events[j].data:events[j].versions[i].data);d.title=(i<0?'Copia · ':'Recuperada · ')+d.title.slice(0,55);events.push(record(d));storeAll();enter(events.length-1)}
function archive(j){events[j].archived=!events[j].archived;storeAll();home(archived)}
function backup(){if(ready)download(new Blob([JSON.stringify({events})],{type:'application/json'}),'Celebra-historial.json')}
async function shareBlob(blob,name){
 const files=[new File([blob],name,{type:blob.type})]
 try{if(navigator.canShare?.({files})){await navigator.share({files});return}}catch(e){if(e.name==='AbortError')return}
 download(blob,name)
}
function shareEvent(j){
 openDialog(`<div class="between"><h2>Compartir</h2>${closeBtn}</div><p class="note">La invitación solo contiene los datos de la celebración.</p><button class="solid" type="button" onclick="this.closest('dialog').close();enter(${j},3)">Preparar invitación</button><p class="note">La copia editable incluye la compra, los precios y los nombres del reparto. Quien la reciba podrá importarla en Celebra. Los cambios serán independientes.</p><button type="button" class="outline" onclick="exportOne(${j})">Compartir copia editable</button>`)
}
function exportOne(j){shareBlob(new Blob([JSON.stringify(events[j].data)],{type:'application/json'}),'Actividad.json')}
function validate(d){
 validateMenu(d)
 const ok=x=>Number.isFinite(x)&&x>=0&&x<=1e7,int=x=>ok(x)&&Number.isInteger(x)
 if(d.extraCats!==undefined&&(!Array.isArray(d.extraCats)||!d.extraCats.every(t=>typeof t==='string'&&t.length<=60)))throw Error()
 if(!int(d.guests)||!d.guests||d.guests>999||!int(d.free)||d.free>=d.guests||!d.items.every(i=>int(i.c)&&i.c<categoryList(d).length&&(!i.checked||typeof i.checked==='string')&&[i.p,i.a,i.b,i.q].every(v=>v===''||ok(v))&&typeof i.n==='string'&&(!i.url||/^\/[a-z\d][a-z\d\/_?&=.%+-]*$/i.test(i.url)))||!d.groups.every(([n,x])=>typeof n==='string'&&int(x)&&x>0)||!d.dishes.every(([j,n,t])=>int(j)&&typeof n==='string'&&typeof t==='string')||![d.title,d.date,d.time,d.message,d.place].every(v=>typeof v==='string'&&v.length<=250)||!int(d.theme)||!themes[d.theme]||!int(d.layout)||d.layout>2||!int(d.color)||!palette[d.color])throw Error()
}
$('#file').onchange=async e=>{
 try{
 if(!ready)return
 let raw=JSON.parse(await e.target.files[0].text()),adding=raw.events||[record({...meta,...raw})]
 for(let ev of adding){validate(ev.data);if(!Array.isArray(ev.versions)||ev.versions.length>12)throw Error();ev.versions.forEach(v=>validate(v.data))}
 events.push(...adding);storeAll();home();notify('Actividades importadas · '+adding.length)
 }catch{notify('No se pudo leer la copia de Celebra.')}e.target.value=''
}
function account(){
 let url=''
 try{url=localStorage.getItem('celebra-google-url')||''}catch{}
 const ok=u=>/^https:\/\/script\.google\.com\/macros\/s\/[a-zA-Z0-9_-]+\/exec$/.test(u)
 if(cloud){openDialog(`<div class="between"><h2>Cuenta de Google</h2>${closeBtn}</div><p class="note">${esc(accountName)} · Tu historial se guarda en tu cuenta. Para cambiar de cuenta, abre el enlace de Google con otro perfil.</p>`);return}
 openDialog(`<div class="between"><h2>Acceso con Google</h2>${closeBtn}</div>
 ${ok(url)?'<a class="solid" target="_blank" rel="noopener" href="'+esc(url)+'">Entrar con Google</a>':''}
 <p class="note">Esta copia guarda los cambios en el navegador. La versión con acceso por correo autorizado se abre desde tu enlace de Google Apps Script.</p>
 ${location.protocol==='https:'?'<a href="./Activar-Google.html" target="_blank" rel="noopener">Abrir el asistente de Google</a>':'<p>Abre el archivo Activar-Google.html para configurar el acceso.</p>'}
 <label>Enlace de tu implementación<input type="url" name="url" placeholder="https://script.google.com/macros/s/…/exec" required value="${esc(url)}"></label>
 <small id="warn">Utiliza «Guardar copia» para llevar tus actividades a Google e importarlas allí.</small>
 <br><button class="solid">Guardar enlace</button>`,fd=>{
 let u=fd.get('url').trim()
 if(!ok(u)){$('#warn').textContent='Usa el enlace de la aplicación web de Google terminado en /exec.';return false}
 try{localStorage.setItem('celebra-google-url',u);notify('Enlace guardado. Pulsa Acceso con Google para entrar.')}catch{notify('No se pudo guardar el enlace.')}
 })
}
function installApp(){
 openDialog(`<div class="between"><h2>Llévate Celebra</h2>${closeBtn}</div>${deferred?'<button class="solid" type="button" onclick="deferred.prompt();this.closest(\'dialog\').close()">Instalar</button>':''}
 <p class="note">Descarga una app HTML independiente para abrirla sin conexión o compartirla. La copia está vacía y no incluye gastos ni actividades. Para trasladar tus datos usa «Guardar copia» e «Importar copia».</p>
 <div class="actions"><button type="button" class="outline" onclick="portable(false)">Descargar HTML</button><button type="button" class="solid" onclick="portable(true)">Compartir app</button></div><p class="note">En el móvil puedes añadir la página web a la pantalla de inicio desde el menú del navegador.</p>`)
}
function portable(share){
 const safe=offlineSource.replace(/<script id="data">[\s\S]*?<\/script>/,'<script id="data">const cats='+JSON.stringify(cats)+';const seed=null;<\/script>').replace(/<link rel="(manifest|apple-touch-icon)"[^>]*>/g,'')
 const blob=new Blob([safe],{type:'text/html;charset=utf-8'})
 if(share)shareBlob(blob,'Celebra.html');else download(blob,'Celebra.html')
}
