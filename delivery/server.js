'use strict'
const http=require('node:http'),crypto=require('node:crypto'),fs=require('node:fs')
const {webhooks}=require('stripe')
const html=fs.readFileSync(__dirname+'/complete.html')
const digest=s=>crypto.createHash('sha256').update(s).digest('hex')
const session=/^cs_live_[a-zA-Z0-9]{12,200}$/
function accountCode(s){
 const value=s.custom_fields?.find(f=>f.key==='pdaccount')?.text?.value
 return typeof value==='string'&&/^[0-9a-f]{20}$/i.test(value)?value.toLowerCase():null
}
function license(key,s){
 const account=accountCode(s)
 if(!account)throw Error('Missing account code')
 const payload='proxydoctor.pro.v2.'+account+'.'+digest(s.id)
 return {payload,signature:crypto.sign(null,Buffer.from(payload),key).toString('hex')}
}
function eligible(event,link){
 const s=event.data?.object
 return event.livemode===true&&['checkout.session.completed','checkout.session.async_payment_succeeded'].includes(event.type)
 &&s?.object==='checkout.session'&&s.livemode===true&&session.test(s.id)
 &&s.mode==='payment'&&s.status==='complete'&&s.payment_status==='paid'
 &&s.payment_link===link&&s.metadata?.sku==='proxydoctor.pro.v1'
 &&((s.currency==='usd'&&s.amount_total===1900)||
 (s.currency_conversion?.source_currency==='usd'&&s.currency_conversion.amount_total===1900&&s.amount_total>0))
}
function server({db,key,secret,link}){
 const ready=()=>db.isReady&&key&&secret&&link
 return http.createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'")
  function send(status,data='',type='text/plain'){res.writeHead(status,{'Content-Type':type});res.end(data)}
  try{
   if(req.method==='GET'&&req.url==='/healthz')return send(db.isReady?200:503,ready()?'ready':'setup')
   if(req.method==='GET'&&req.url==='/complete')return send(200,html,'text/html; charset=utf-8')
   if(req.method!=='POST'||!['/stripe','/claim'].includes(req.url))return send(404)
   if(!ready())return send(503)
   const chunks=[]
   let size=0
   for await(const chunk of req){size+=chunk.length;if(size>262144)return send(413);chunks.push(chunk)}
   const raw=Buffer.concat(chunks)
   if(req.url==='/stripe'){
    let event
    try{event=webhooks.constructEvent(raw,req.headers['stripe-signature'],secret)}catch{return send(400)}
    if(eligible(event,link)){
     const id=event.data.object.id
     const s=event.data.object
     const doc=accountCode(s)?license(key,s):{error:'account'}
     await db.set('pd:'+digest(id),JSON.stringify(doc),{EX:604800})
    }
    return send(200)
   }
   const id=raw.toString()
   if(!session.test(id))return send(400)
   const data=await db.get('pd:'+digest(id))
   return data?send(200,data,'application/json'):send(202)
  }catch{return send(503)}
 })
}
if(require.main===module){
 const env=process.env
 const db=require('redis').createClient({url:env.REDIS_URL,disableOfflineQueue:true})
 db.on('error',()=>console.error('Delivery cache unavailable'))
 const key=env.ISSUER?crypto.createPrivateKey(Buffer.from(env.ISSUER,'base64')):null
 if(key&&crypto.createPublicKey(key).export({format:'der',type:'spki'}).subarray(-32).toString('hex')!=='fabd3dd244dcb79d48df37503a5cb1054a4a017d8a4cfa1f3d30a08c6267c7a8')throw Error('Incorrect issuer')
 db.connect().catch(()=>process.exit(1))
 server({db,key,secret:env.STRIPE_WEBHOOK_SECRET,link:env.PAYMENT_LINK}).listen(Number(env.PORT||10000),'0.0.0.0')
}
module.exports={server,eligible,license}
