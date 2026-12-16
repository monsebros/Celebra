const routes_ = require('../prices/routes.json')
const {targets_, parseStore} = require('../prices/sources.js')
module.exports=async function handler(req,res) {
  res.setHeader('Cache-Control','private, no-store')
  if(req.method!=='POST')return res.status(405).end()
  if(!String(req.headers['content-type']).includes('application/json'))return res.status(415).end()
  try{
   const body=req.body
   if(!body || JSON.stringify(body).length>500)return res.status(400).json([])
   const chunks=await Promise.all(targets_(body.keys,body.q,routes_).map(async ([id,url,ref])=>{
    try{
     const response=await fetch(url,{headers:{'Accept-Language':'es-ES,es;q=0.9'},signal:AbortSignal.timeout(8000)})
     if(!response.ok)return []
     return parseStore(id,await response.text(),ref)
    }catch{return []}
   }))
   return res.status(200).json(chunks.flat())
  }catch{return res.status(400).json([])}
}
