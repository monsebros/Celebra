function invite(){
 return `<div class="tools"><h2>Invitación</h2><button class="outline" onclick="eventEditor(true)">${ico('edit')}Editar datos</button></div>
 <div class="menuGrid"><div>
 <label>Tema<select onchange="s.theme=+this.value;s.color=defaults[s.theme];save();render()">${options(themes,s.theme)}</select></label>
 <h3>Plantilla</h3><div class="templates">${['Clásica','Fiesta','Nocturna'].map((t,j)=>`<button class="${s.layout===j?'chosen':''}" onclick="s.layout=${j};save();render()"><canvas id="sample${j}"></canvas>${t}</button>`).join('')}</div>
 <h3>Color</h3><div class="flex colors">${palette.map(([n,c,a],j)=>`<button style="background:linear-gradient(125deg,${c} 55%,${a} 55%)" aria-label="${n}" title="${n}" class="${s.color===j?'chosen':''}" onclick="s.color=${j};save();render()">${s.color===j?ico('check'):''}</button>`).join('')}</div>
 <div class="invMenu">${menuToggle()}<button onclick="go(1)">Editar menú</button></div>
 <p class="note">${s.showMenu===false?'Se compartirá la invitación sin el menú.':visibleCourses(s).length?'El menú aparece después de los datos de la celebración, sin precios ni lista de compra.':'Añade platos o bebidas en Menú para que aparezcan en la invitación.'}</p>
 <div class="actions"><button class="outline" onclick="sendInvite(false)">${ico('download')}Descargar PNG</button><button class="solid" onclick="sendInvite(true)">${ico('share')}Compartir</button></div></div>
 <canvas id="invitation" aria-label="Vista previa de la invitación"></canvas></div>`
}
function sendInvite(share){
 $('#invitation').toBlob(blob=>share?shareBlob(blob,'Invitacion.png'):download(blob,'Invitacion.png'))
}
function paint(){
 for(let j=0;j<3;j++)design($('#sample'+j),{...s,layout:j},.28)
 design($('#invitation'),s,1)
}
function star(c,x,y,r,color,spokes=4){
 c.save();c.translate(x,y);c.beginPath()
 for(let n=0;n<2*spokes;n++){let l=n%2?r*.28:r;c.lineTo(0,-l);c.rotate(Math.PI/spokes)}
 c.closePath();c.fillStyle=color;c.fill();c.restore()
}
function illustration(c,k,x,y,scale,ink,accent,paper){
 c.save();c.translate(x,y);c.scale(scale,scale);c.lineJoin='round';c.lineCap='round'
 function path(str,fill='',color=ink,w=4){
 let p=new Path2D(str);if(fill){c.fillStyle=fill;c.fill(p)}if(color){c.strokeStyle=color;c.lineWidth=w;c.stroke(p)}
 }
 function circle(x,y,r,fill=accent,stroke=ink){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.lineWidth=3;c.strokeStyle=stroke;c.stroke()}}
 switch(k){
 case 0:
 path('M-8 59H8V80H-8Z',accent);path('M0 -71L-42 -14H-25L-58 26H-35L-71 65Q0 77 71 65L35 26H58L25 -14H42Z',ink)
 path('M-36 -9Q0 19 42 -11M-49 29Q0 64 50 29','',paper,3)
 for(let [x,y] of [[-13,-21],[16,8],[-31,18],[34,49],[-26,55],[1,36]])circle(x,y,5,accent,null)
 star(c,0,-68,23,accent,5);break
 case 1:case 2:
 for(let m of [-1,1]){c.save();c.scale(m,1);c.translate(38,2);c.rotate(-.43)
 if(k===1){
 path('M-25 -78H25Q21 19 0 16Q-21 19 -25 -78Z',paper)
 path('M-20 -44Q0 -37 20 -44Q16 10 0 13Q-16 10 -20 -44Z',accent,null)
 for(let i=0;i<5;i++)circle(Math.sin(i*4)*8,2-i*12,2.4,paper,null)
 path('M0 16V71M-23 74Q0 68 23 74M-18 -69L-13 -21','',ink,3)
 }else{
 path('M-46 -36H46L0 21Z',paper)
 path('M-31 -22H31L0 17Z',accent,null)
 path('M0 22V72M-28 72H28M-10 -2L26 -73')
 circle(32,-40,15,accent)
 }
 c.restore()}
 star(c,0,-88,15,accent);break
 case 3:
 path('M-82 68H82M-66 63V-3H66V63Z',accent)
 path('M-66 32H66M-44 -5V-39H44V-5Z',paper)
 path('M-66 -3Q-50 30 -33 -3Q-16 30 0 -3Q16 30 33 -3Q50 30 66 -3',paper)
 for(let a of [-25,0,25]){path('M'+a+' -39v-25');star(c,a,-74,10,accent)}
 break
 case 4:
 path('M-33 7Q-57 -18 -47 -68Q-7 -50 12 -5Q17 -56 65 -81Q58 -17 34 8L72 -4L51 25L75 46L18 37Q-18 77 -53 23L-84 16L-61 8Q-52 -12 -33 7Z',paper)
 circle(-49,11,3,ink);path('M-81 17Q-68 57 -24 69','',ink,3)
 path('M-65 47Q-94 53 -97 36Q-73 28 -65 47M-48 59Q-65 75 -80 62Q-64 51 -48 59',accent)
 break
 case 5:
 path('M-119 -55Q0 35 119 -55M-100 0Q0 85 100 0')
 for(let j=-2;j<=2;j++){c.save();c.translate(42*j,-10-5.8*j*j);c.rotate(-.27*j);path('M-19 0H19L0 40Z',j%2?accent:ink);c.restore()}
 star(c,0,-50,21,accent,5);break
 case 6:
 path('M-1 -30Q3 -77 -25 -78L-11 -87Q12 -80 10 -38M-2 -52Q39 -99 61 -75Q33 -44 -2 -52',ink)
 for(let j of [-44,44,0]){c.beginPath();c.ellipse(j,12,39,58,j/120,0,7);c.fillStyle=accent;c.fill();c.strokeStyle=ink;c.lineWidth=4;c.stroke()}
 path('M0 -43Q-28 8 0 69Q28 8 0 -43');break
 case 7:
 path('M-68 49L-89 -38L-39 4L0 -64L39 4L89 -38L68 49Z',accent)
 path('M-68 34H68V60H-68Z',paper)
 for(let x of [-89,0,89])circle(x,x?-40:-66,8,paper)
 star(c,0,6,16,ink);break
 case 8:
 path('M45 -20C116 -52 94 44 45 21M-92 59Q0 85 92 59Z',accent)
 path('M-68 -28H55Q55 55 0 55H-11Q-68 55 -68 -28Z',paper)
 path('M-66 -28Q-7 -51 53 -28Q-5 -7 -66 -28',accent)
 for(let x of [-26,8])path('M'+x+' -51q-12 -10 0 -20t0 -20','',ink,3)
 star(c,-6,9,16,accent);break
 case 9:
 circle(0,9,65,accent);circle(0,9,54,accent,paper)
 for(let n=0;n<8;n++){c.save();c.translate(0,9);c.rotate(n*Math.PI/4);path('M0 0V-54','',paper,3);c.restore()}
 path('M0 -56Q18 -93 65 -75Q33 -41 0 -56',ink);break
 default:for(let i=0;i<10;i++){c.rotate(Math.PI/5);path('M0 0C-66 -99 66 -99 0 0Z',accent)}circle(0,0,21,paper)
 }
 c.restore()
}
function banner(el,d,tiny=false){
 const [,ink,a,p]=palette[d.color];el.width=tiny?280:780;el.height=tiny?238:300
 let c=el.getContext('2d');c.fillStyle=p;c.fillRect(0,0,el.width,el.height)
 if(!tiny)for(let i=0;i<14;i++){let x=i%2?85+(i*61)%142:565+(i*53)%156;star(c,x,30+(i*77)%234,7+i%4*4,i%3?ink:a,i%4?4:8)}
 illustration(c,d.theme,el.width/2,el.height/2,tiny?1.05:1.26,ink,a,'#fffaf1')
}
function design(el,d,scale){
 const [,ink,a,p]=palette[d.color],style=d.layout,dark=style===2,bg=dark?ink:style?p:'#fffbf5',fg=dark?p:ink
 const groups=d.showMenu!==false&&Array.isArray(d.dishes)&&scale===1?visibleCourses(d):[]
 const layout=groups.length?menuLines(el.getContext('2d'),groups):null
 const extra=layout?layout.height+110:0
 const height=1350+extra
 scale=Math.min(scale,8192/height)
 el.width=Math.ceil(1080*scale);el.height=Math.ceil(height*scale)
 const c=el.getContext('2d');c.scale(scale,scale);c.fillStyle=bg;c.fillRect(0,0,1080,height)
 c.lineWidth=4;c.strokeStyle=fg
 if(!style){
 c.strokeRect(40,40,1000,1270+extra);c.lineWidth=2;c.strokeStyle=a;c.strokeRect(55,55,970,1240+extra)
 for(let x of [85,995])for(let y of [86,1264+extra])star(c,x,y,33,ink,8)
 for(let x of [260,820]){star(c,x,204,21,ink);star(c,x+48,152,12,a);star(c,x-50,260,16,a)}
 }else if(style===1){
 for(let i=0;i<20;i++){c.fillStyle=i%2?a:ink;c.fillRect(i*54,0,54,95);c.fillRect(i*54,1255+extra,54,95)}
 c.fillStyle='#fffcf5';c.beginPath();c.roundRect(75,70,930,1210+extra,155);c.fill()
 for(let j=0;j<22;j++)star(c,j%2?120+j*9:960-j*9,140+(j*61)%158,10+j%3*6,j%3?ink:a,j%2?4:7)
 }else{
 c.strokeStyle=a;c.lineWidth=2
 for(let j=0;j<4;j++){let t=42+11*j;c.beginPath();c.roundRect(t,t,1080-2*t,height-2*t,[456-t,456-t,20,20]);c.stroke()}
 for(let j=-3;j<=3;j++)star(c,540+49*j,1174+Math.abs(j)*8,20-Math.abs(j)*3,a)
 }
 illustration(c,d.theme,540,style?226:205,1.28,fg,a,dark?ink:'#fffdf8')
 c.textAlign='center';c.textBaseline='middle'
 function line(text,y,size,font,max=820,color=fg){c.fillStyle=color;c.font=font.replace('SIZE',size);c.fillText(text,540,y,max)}
 function block(text,y,size,font,max,maxLines){
 if(!text)return
 let rows=[]
 do{
 rows=[];let row='';c.font=font.replace('SIZE',size)
 for(let w of text.trim().split(/\s+/)){
 if(row&&c.measureText(row+' '+w).width>max){rows.push(row);row=''}
 row+=(row?' ':'')+w
 }
 rows.push(row)
 if(rows.length<=maxLines||size<=24)break
 size-=2
 }while(true)
 rows.forEach((v,j)=>line(v,y+(j-(rows.length-1)/2)*size*1.14,size,font,max))
 }
 line(style===1?'¡VEN A CELEBRAR!':'T E   I N V I T A M O S',390,30,'bold SIZEpx Arial',730,dark?a:ink)
 block(d.title,550,style===1?88:100,style===1?'bold SIZEpx Arial':dark?'SIZEpx Georgia':'italic SIZEpx Georgia',810,2)
 star(c,540,694,18,dark?a:ink)
 line(pretty(d.date),771,49,'bold SIZEpx Georgia')
 if(d.time)line(d.time+' h',839,41,'SIZEpx Arial')
 block(d.place,933,39,'SIZEpx Arial',808,2)
 block(d.message,1086,39,'italic SIZEpx Georgia',790,3)
 if(!dark)star(c,540,1212,24,ink,8)
 if(layout)invitationMenu(c,layout,fg,a,dark)
}
