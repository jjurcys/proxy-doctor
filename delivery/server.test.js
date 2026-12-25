const test=require('node:test'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const {server,eligible}=require('./server'),{webhooks}=require('stripe')
const link='plink_example',secret='local-test',id='cs_live_0123456789abcdef'
const session={custom_fields:[{key:'pdaccount',text:{value:'ABCD1234567890123456'}}],object:'checkout.session',id,livemode:true,payment_link:link,status:'complete',payment_status:'paid',mode:'payment',metadata:{sku:'proxydoctor.pro.v1'},amount_total:1900,currency:'usd'}
const event={type:'checkout.session.completed',livemode:true,data:{object:session}}
test('refuse unpaid, wrong link, wrong SKU, wrong price and test sessions',()=>{
 for(const delta of [{payment_status:'unpaid'},{payment_link:'other'},{metadata:{}},{currency:'eur'},{amount_total:100},{livemode:false},{status:'open'}]){
  assert(!eligible({...event,data:{object:{...session,...delta}}},link))
 }
})
test('signed callback, retry and private download',async t=>{
 const db=new Map();db.isReady=true
 const {privateKey:key,publicKey}=crypto.generateKeyPairSync('ed25519')
 const app=server({db,key,secret,link}).listen(0,'127.0.0.1')
 await new Promise(r=>app.once('listening',r))
 t.after(()=>app.close())
 const post=(route,body,sig='')=>fetch('http://127.0.0.1:'+app.address().port+route,{method:'POST',body,headers:{'stripe-signature':sig}})
 const payload=JSON.stringify(event),sig=webhooks.generateTestHeaderString({payload,secret})
 assert.equal((await post('/stripe',payload)).status,400)
 assert.equal((await post('/claim',id)).status,202)
 for(let i=0;i<2;i++)assert.equal((await post('/stripe',payload,sig)).status,200)
 assert.equal(db.size,1)
 assert.equal((await post('/claim',id+'x')).status,202)
 const doc=await (await post('/claim',id)).json()
 assert(crypto.verify(null,Buffer.from(doc.payload),publicKey,Buffer.from(doc.signature,'hex')))
 assert(!JSON.stringify(doc).includes(id))
 assert(doc.payload.startsWith('proxydoctor.pro.v2.abcd1234567890123456.'))
})

test('missing or malformed account never issues a license',()=>{
 for(const custom_fields of [undefined,[],[{key:'pdaccount',text:{value:'bad'}}]]){
  assert.throws(()=>require('./server').license(null,{...session,custom_fields}),/Missing account/)
 }
})
