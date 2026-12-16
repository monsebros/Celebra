// Incluye tu propia cuenta y cada correo autorizado. Guarda y publica una nueva versión si cambias la lista.
const PERMITIDOS = ['tu-correo@example.invalid', 'otro-correo@example.invalid'];

function usuario_(){
  const mail=Session.getActiveUser().getEmail().trim().toLowerCase();
  if (!mail || !PERMITIDOS.map(x=>x.trim().toLowerCase()).includes(mail) || mail!==Session.getEffectiveUser().getEmail().trim().toLowerCase()){
    throw new Error('Esta cuenta no está autorizada. Prueba con el correo invitado.');
  }
  return mail;
}
function doGet(){
  try { usuario_() } catch(e) { return HtmlService.createHtmlOutput('<h2>Acceso restringido</h2>Abre este enlace con la cuenta de Google invitada.'); }
  const html=Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(PAGINA_),'application/x-gzip')).getDataAsString('UTF-8');
  return HtmlService.createHtmlOutput(html).setTitle('Celebra').addMetaTag('viewport','width=device-width, initial-scale=1');
}
function loadEvents(){
  const email=usuario_();
  const all=PropertiesService.getUserProperties().getProperties();
  const rev=Number(all.rev||0);
  if (!rev)return {email,rev,data:'[]'};
  let text='';
  for(let n=0;n<Number(all.count);n++) text+=all['p'+(rev%2)+'_'+n];
  const data=Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(text),'application/x-gzip')).getDataAsString('UTF-8');
  return {email,rev,data};
}
function saveEvents(data,expected){
  usuario_();
  if(typeof data!=='string'||!Array.isArray(JSON.parse(data)))throw new Error('Historial no válido.');
  const lock=LockService.getUserLock();
  lock.waitLock(12000);
  try{
    const prop=PropertiesService.getUserProperties();
    const rev=Number(prop.getProperty('rev')||0)+1;
    if(rev!==expected+1)throw new Error('Hay cambios en otro dispositivo. Descarga una copia y vuelve a abrir la app.');
    const encoded=Utilities.base64Encode(Utilities.gzip(Utilities.newBlob(data,'application/json')).getBytes());
    if(encoded.length>220000)throw new Error('Historial lleno. Guarda una copia local.');
    const chunks=encoded.match(/.{1,7600}/g),values={};
    chunks.forEach((v,n)=>values['p'+(rev%2)+'_'+n]=v);
    prop.setProperties(values);
    prop.setProperties({rev:String(rev),count:String(chunks.length)});
    return rev;
  }finally{lock.releaseLock()}
}
// Aplicación integrada. No modifiques las siguientes líneas.
const PAGINA_ = 'ENCODED';
