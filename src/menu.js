// Los índices 0, 1 y 2 identifican las secciones de las cenas anteriores.
const courseGroups=[
 ['Momentos del día',['Desayuno','Media mañana','Brunch','Almuerzo','Comida','Merienda','Cena','Recena']],
 ['Para empezar',['Para picar','Aperitivos','Entremeses','Entrantes','Tapas','Canapés','Pinchos','Bocaditos']],
 ['Por tiempos',['Primeros','Segundos','Terceros','Platos principales','Acompañamientos','Postres']],
 ['Formas de servir',['Buffet','Degustación','Cóctel de bienvenida','Para compartir','Estaciones de comida','Barbacoa','Menú infantil']],
 ['Especialidades',['Panes y bollería','Huevos','Frutas','Yogures y cereales','Sopas y cremas','Ensaladas','Verduras','Arroces y pastas','Carnes','Pescados y mariscos','Quesos y embutidos','Opciones vegetarianas','Opciones veganas']],
 ['Dulces y bebidas',['Mesa de dulces','Tartas','Helados','Bebidas','Zumos y batidos','Café e infusiones','Vinos y espumosos','Cócteles','Bebidas sin alcohol','Brindis']]
]
const courses=[...new Set(['Para picar','Platos principales','Acompañamientos',...courseGroups.flatMap(g=>g[1])])]
function courseName(d,k){return k>=1000?d.customCourses?.[k-1000]:courses[k]}
function courseOrder(d){
 if(d.menuOrder)return [...d.menuOrder]
 const morning=d.theme===8||d.theme===9
 const start=morning?[d.theme===8?'Desayuno':'Brunch','Frutas','Bebidas'].map(x=>courses.indexOf(x)):[0,1,2]
 return [...new Set([...start,...d.dishes.map(a=>a[0])])]
}
function validateMenu(d){
 const valid=k=>Number.isInteger(k)&&k>=0&&!!courseName(d,k)
 if(d.customCourses!==undefined&&(!Array.isArray(d.customCourses)||!d.customCourses.every(n=>typeof n==='string'&&n.trim()&&n.length<=60)))throw Error()
 if(d.menuOrder!==undefined&&(!Array.isArray(d.menuOrder)||!d.menuOrder.every(valid)||new Set(d.menuOrder).size!==d.menuOrder.length))throw Error()
 if(d.showMenu!==undefined&&typeof d.showMenu!=='boolean')throw Error()
 if(!d.dishes.every(([k])=>valid(k)))throw Error()
}
function visibleCourses(d){
 return courseOrder(d).map(k=>({name:courseName(d,k),items:d.dishes.filter(r=>r[0]===k)})).filter(c=>c.items.length)
}
function sections(d){
 const list=courseGroups.map(([title,names])=>[title,names.map(n=>courses.indexOf(n))])
 if(d.customCourses?.length)list.unshift(['Mis secciones',d.customCourses.map((_,j)=>1000+j)])
 return list
}
function customCourse(text){
 const n=cleanName(text)
 const match=sections(s).flatMap(g=>g[1]).find(k=>courseName(s,k).toLowerCase()===n.toLowerCase())
 if(match!==undefined)return match
 if(!s.customCourses)s.customCourses=[]
 return 1000+s.customCourses.push(n)-1
}
function chooseSections(){
 const order=courseOrder(s)
 const groups=sections(s).map(([label,ids])=>`<fieldset><legend>${label}</legend><div class="sectionOptions">${ids.map(k=>{
 const count=s.dishes.filter(r=>r[0]===k).length
 return `<label><input type="checkbox" name="use" value="${k}" ${order.includes(k)?'checked':''}><span>${esc(courseName(s,k))}${count?' ('+count+')':''}</span></label>`
 }).join('')}</div></fieldset>`).join('')
 openDialog(`<div class="between"><h2>Secciones del menú</h2>${closeBtn}</div>
 <p class="note">Marca las que quieras usar en esta actividad. Si desmarcas una sección, sus platos quedarán ocultos hasta que vuelvas a marcarla.</p>
 <label>Crear una sección<input name="custom" maxlength="60" placeholder="Ej. Rincón dominicano"></label>
 ${groups}
 <div class="actions pinActions"><button type="button" class="outline" onclick="this.closest('dialog').close()">Cancelar</button><button class="solid">Guardar secciones</button></div>`,fd=>{
 const selected=fd.getAll('use').map(Number)
 const title=cleanName(fd.get('custom'))
 if(title)selected.push(customCourse(title))
 s.menuOrder=[...new Set([...order.filter(k=>selected.includes(k)),...selected])]
 })
}
function moveCourse(index,step){
 const order=courseOrder(s),other=index+step
 if(other<0||other>=order.length)return
 ;[order[index],order[other]]=[order[other],order[index]]
 s.menuOrder=order;save();render()
}
function menuToggle(){
 return `<label class="showMenu"><input type="checkbox" ${s.showMenu!==false?'checked':''} onchange="s.showMenu=this.checked;save();render()"> Incluir el menú en la invitación</label>`
}
function menu(){
 const order=courseOrder(s)
 return `<div class="tools"><h2>Menú</h2><div class="flex"><button class="outline" onclick="chooseSections()">Elegir secciones</button><button class="solid" onclick="dish(-1)">${ico('plus')}Añadir plato</button></div></div>
 <div class="menuGrid"><div>
 ${menuToggle()}<p class="note">Solo se comparten las secciones con platos o bebidas. Cambia el orden con las flechas.</p>
 ${order.map((k,pos)=>{
 const title=esc(courseName(s,k))
 return `<section class="panel menuSection"><div class="between sectionTitle"><h3>${title}</h3>
 <button class="icon" aria-label="Subir ${title}" onclick="moveCourse(${pos},-1)" ${pos===0?'disabled':''}>${ico('up')}</button>
 <button class="icon" aria-label="Bajar ${title}" onclick="moveCourse(${pos},1)" ${pos===order.length-1?'disabled':''}>${ico('down')}</button></div>
 ${s.dishes.map(([g,n,t],j)=>g!==k?'':`<div class="dish flex"><div>${esc(n)}<small>${esc(t)}</small></div><button class="icon" aria-label="Editar ${esc(n)}" onclick="dish(${j})">${ico('edit')}</button></div>`).join('')}
 <button class="addHere" onclick="dish(-1,${k})">${ico('plus')}Añadir en ${title}</button></section>`
 }).join('')||'<button class="newcard" style="width:100%" onclick="chooseSections()">Elige tus primeras secciones</button>'}
 </div><div><div class="between menuPreview"><strong>Tarjeta del menú</strong><button onclick="go(3)">Ver invitación</button></div><canvas id="card" aria-label="Vista previa del menú"></canvas></div></div>`
}
function dish(j,section){
 const order=courseOrder(s)
 const [g,n,t]=s.dishes[j]||[section??order[0]??0,'','']
 const groups=sections(s).map(([title,ids])=>`<optgroup label="${title}">${ids.map(k=>`<option value="${k}" ${k===g?'selected':''}>${esc(courseName(s,k))}</option>`).join('')}</optgroup>`).join('')
 openDialog(`<div class="between"><h2>${j<0?'Añadir':'Editar'} plato o bebida</h2>${closeBtn}</div>
 <label>Sección<select name="g" onchange="const create=this.value==='new';this.form.elements.custom.required=create;document.querySelector('#customLabel').hidden=!create"><option value="new">+ Crear sección</option>${groups}</select></label>
 <label id="customLabel" hidden>Nueva sección<input name="custom" maxlength="60" pattern=".*\\S.*"></label>
 ${field('Nombre','n',n,false,true)}${field('Descripción','t',t)}${buttons(j,'dishes')}`,fd=>{
 const key=fd.get('g')==='new'?customCourse(fd.get('custom')):+fd.get('g')
 if(!order.includes(key))order.push(key)
 s.menuOrder=order
 s.dishes[j<0?s.dishes.length:j]=[key,fd.get('n').trim(),fd.get('t').trim()]
 })
}
function menuLines(ctx,groups){
 const lines=[]
 let y=0
 function text(txt,font,height,max,kind){
  ctx.font=font
  let row=''
  function push(){if(row){lines.push({row,y,font,kind});row='';y+=height}}
  for(const word of txt.trim().split(/\s+/)){
   if(row&&ctx.measureText(row+' '+word).width>max)push()
   if(row)row+=' '
   for(const letter of word){if(ctx.measureText(row+letter).width>max)push();row+=letter}
  }
  push()
 }
 for(const {name,items} of groups){
  y+=35;text('—  '+name.toUpperCase()+'  —','bold 30px Arial',42,790,0);y+=14
  for(const [,n,t] of items){
   text(n,'43px Georgia',51,810,1)
   if(t)text(t,'italic 32px Georgia',39,780,2)
   y+=11
  }
 }
 return {lines,height:y}
}
function invitationMenu(ctx,layout,ink,accent,dark){
 ctx.save()
 ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.fillStyle=dark?accent:ink;ctx.font='bold 32px Arial';ctx.fillText('M E N Ú',540,1278)
 for(const line of layout.lines){
  ctx.font=line.font;ctx.fillStyle=dark&&line.kind===0?accent:ink
  ctx.fillText(line.row,540,1325+line.y,810)
 }
 ctx.restore()
}
