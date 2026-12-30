'use strict'
const {Client}=require('pg'), assert=require('node:assert/strict'), https=require('node:https')
const {readFileSync}=require('node:fs'),crypto=require('node:crypto')
const path=require('node:path'),tmp=process.argv[2]
const read=f=>readFileSync(path.join(tmp,f))
const config={host:'127.0.0.1',user:'ev09',port:56439,database:'postgres',password:read('pass').toString().trim(),ssl:false}
const client=async()=>{const c=new Client(config);await c.connect();return c}
const keypair=crypto.generateKeyPairSync('ed25519')
const prefix='../../../build/lib/youtube/cloud-executor/'
// Replace the production PUBLIC key only inside this test process. No signing key is saved.
const reviewPath=require.resolve(prefix+'signed-review.js')
const original=readFileSync(reviewPath,'utf8')
const patched=original.replace(/-----BEGIN PUBLIC KEY-----[\s\S]*?-----END PUBLIC KEY-----/,keypair.publicKey.export({type:'spki',format:'pem'}).trim())
assert.notEqual(original,patched)
const Module=require('node:module')
const testModule=new Module(reviewPath)
testModule.filename=reviewPath
testModule._compile(patched,reviewPath)
require.cache[reviewPath]=testModule
const {scheduledTick}=require(prefix+'monitor.js')
const {isolatedPass}=require(prefix+'isolated-runner.js')
const channelId='UCmbd1bGgHpnV7RNXd6qG5hg'
const data=Buffer.alloc(122*1024*1024,77)
const digest=crypto.createHash('sha256').update(data).digest('hex')
const short=Buffer.from('synthetic-short')
const server=https.createServer({key:read('key'),cert:read('cert')},(req,res)=>{
  if(!['/youtube-masters/article/long.bin?fixture=1','/youtube-masters/article/shorts.bin?fixture=1'].includes(req.url)||req.headers.authorization){
    res.writeHead(403);res.end();return
  }
  const body=req.url.includes('shorts')?short:data
  res.writeHead(200,{'Content-Length':body.length});res.end(body)
})
function signed(id,kind){
  const publishAt=new Date(Date.now()+3600000).toISOString()
  const a={jobId:id,postId:'post',articleId:'article',kind,channelId,packageFingerprint:'fp',
    objectKey:'youtube-masters/article/'+(kind.endsWith('long')?'long':'shorts')+'.bin',
    approvedSha256:kind.endsWith('long')?digest:crypto.createHash('sha256').update(short).digest('hex'),title:'Test',description:'Dummy',publishAt}
  const validFrom=new Date(Date.now()-10000).toISOString(),validUntil=new Date(Date.now()+1800000).toISOString()
  const message=Buffer.from('EV-OPS-09/private-then-public/v1\n'+JSON.stringify([...Object.values(a),validFrom,validUntil]))
  return {approval:a,validFrom,validUntil,signature:crypto.sign(null,message,keypair.privateKey).toString('base64')}
}
async function main(){
  const db=await client(),other=await client()
  try {
    await db.query(`CREATE TABLE "AiJob"(id TEXT PRIMARY KEY,type TEXT,status TEXT,payload JSONB,result JSONB,
      "scheduledAt" TIMESTAMP(3),"claimedBy" TEXT,"claimedAt" TIMESTAMP(3),"createdAt" TIMESTAMP(3),"updatedAt" TIMESTAMP(3),"completedAt" TIMESTAMP(3));
      CREATE TABLE "YouTubePost"(id TEXT PRIMARY KEY,"articleId" TEXT,"scheduledFor" TIMESTAMP(3),"youtubeVideoId" TEXT,
      "shortsVideoId" TEXT,"youtubeUrl" TEXT,"shortsVideoUrl" TEXT,"shortsUploadUrl" TEXT,"uploadStatus" TEXT,"updatedAt" TIMESTAMP(3))`)
    const origin='https://127.0.0.1:'+server.address().port
    let sends=0,refreshes=0,mode,record
    const mock=async(url,opts)=>{
      if(url==='https://oauth2.googleapis.com/token'){
        assert.equal(opts.body.get('grant_type'),'refresh_token')
        refreshes++
        return Response.json({access_token:'offline-'+refreshes,token_type:'Bearer',scope:'https://www.googleapis.com/auth/youtube.readonly https://www.googleapis.com/auth/youtube.upload'})
      }
      assert.equal(opts.headers.Authorization,'Bearer offline-'+refreshes)
      if(url.includes('/channels?'))return Response.json({items:[{id:channelId,snippet:{title:'The Automation Architect',customUrl:'@AutomationArchitectLab'}}]})
      if(url.includes('/v3/videos?') && opts.method==='GET'){
        return Response.json({items:[{id:'12345678901',snippet:{channelId},status:{privacyStatus:'private',
          publishAt:firstTime,uploadStatus:'processed'}}]})
      }
      assert(url.includes('/upload/youtube/v3/videos?'))
      const meta=JSON.parse((await opts.body.slice(0,512).text()).split('\r\n')[3])
      assert.deepEqual(meta.status,{privacyStatus:'private',publishAt:record.approval.publishAt})
      assert(opts.body.size>(mode==='loss'?short:data).length)
      sends++
      if(mode==='loss')throw Error('simulated response loss')
      return Response.json({id:'12345678901',snippet:{channelId},status:meta.status})
    }
    const host=c=>({query:(sql,args)=>c.query(sql,args),readCurrent:async id=>id===record.approval.jobId?record:null,
      load:async()=>({client_id:'357062661911-34258jpipbtmojhumj7cnvhhqq5p1bm0.apps.googleusercontent.com',client_secret:'dummy',refresh_token:'dummy'}),
      origin,maxBytes:data.length,signObject:async key=>origin+'/'+key+'?fixture=1',googleRequest:mock,
      storageRequest:(url,opts)=>{assert.equal(url.origin,origin);return fetch(url,opts)}})
    const run=c=>isolatedPass(host(c))
    async function seed(id,kind){
      record=signed(id,kind)
      await db.query('INSERT INTO "AiJob" (id,type,status,payload,"scheduledAt") VALUES ($1,$2,\'queued\',$3,now())',[id,kind,{executor:'EV-OPS-09',authorised:true,articleId:'article',youtubePostId:'post',packageFingerprint:'fp'}])
      await db.query('INSERT INTO "YouTubePost"(id,"articleId","scheduledFor") VALUES ($1,$2,$3) ON CONFLICT(id) DO UPDATE SET "scheduledFor"=excluded."scheduledFor"',['post','article',record.approval.publishAt])
    }
    await seed('a','youtube-upload-long')
    const {preflight,mounts,identityOnly}=require('../../../ops/ev09/preflight.cjs')
    const fs=require('node:fs')
    const put=(name,value)=>fs.writeFileSync(path.join(tmp,name),JSON.stringify(value),{mode:0o600})
    for(const dir of ['reviews','urls'])fs.mkdirSync(path.join(tmp,dir))
    const key=record.approval.objectKey
    const urlFile='urls/'+crypto.createHash('sha256').update(key).digest('hex')+'.json'
    const link={key,url:origin+'/'+key+'?fixture=1',expiresAt:new Date(Date.now()+300000).toISOString()}
    put('reviews/a.json',record)
    put('oauth.json',await host(db).load())
    put(urlFile,link)
    const {assertReader}=require('../../../ops/ev09/check-one.cjs')
    await assert.rejects(assertReader(other))
    await db.query('CREATE ROLE rehearsal_reader; GRANT SELECT ON "AiJob","YouTubePost" TO rehearsal_reader')
    await other.query('SET ROLE rehearsal_reader')
    await other.query('SET default_transaction_read_only=on')
    await assertReader(other)
    const binding={...host(other),...mounts(tmp),db:other}
    const before=async()=>JSON.stringify((await db.query('SELECT * FROM "AiJob" ORDER BY id')).rows)
    const snapshot=await before()
    await assert.rejects(identityOnly(mock)('https://www.googleapis.com/upload/youtube/v3/videos',{method:'POST',redirect:'error'}),/network_policy/)
    await assert.rejects(preflight('a',{...binding,storageRequest:async()=>new Response('bad',{headers:{'content-length':'3'}})}),/media_digest/)
    await assert.rejects(preflight('a',{...binding,readCurrent:async()=>null}),/approval/)
    await assert.rejects(preflight('a',{...binding,signObject:async()=> 'https://wrong.invalid/'+key}),/wrong_object/)
    put(urlFile,{...link,expiresAt:new Date(0).toISOString()})
    await assert.rejects(preflight('a',binding),/url_binding/)
    put(urlFile,link)
    assert.equal(refreshes,0)
    const safe=await preflight('a',binding)
    assert.deepEqual(safe,{code:'preflight_only',publishing:false,claimed:false,bytes:data.length})
    assert.equal(await before(),snapshot)
    assert.equal(sends,0)
    assert.equal(refreshes,1)
    await other.query('RESET default_transaction_read_only')
    await other.query('RESET ROLE')
    refreshes=0
    console.log('PASS read-only R7, signed mounts, identity only, bad digest, missing review, wrong origin and expiry blocked, zero claims or uploads')
    const firstTime=record.approval.publishAt
    const reports=await Promise.all([run(db),run(other)])
    assert.equal(reports.flat().filter(r=>r.code==='scheduled_accepted').length,1,JSON.stringify(reports))
    assert.equal(sends,1)
    assert.equal((await db.query('SELECT * FROM "YouTubePost"')).rows[0].youtubeVideoId,'12345678901')
    console.log('PASS two PostgreSQL workers / one claim, one simulated insert and one committed Long receipt')
    console.log('PASS ephemeral signed review, 122 MiB HTTPS fixture, digest, refresh and exact private schedule')
    await db.query('SELECT pg_advisory_lock(357062661911)')
    assert.equal((await scheduledTick(host(other),'dispatch'))[0].code,'busy')
    await db.query('SELECT pg_advisory_unlock(357062661911)')
    assert.equal((await scheduledTick(host(db),'monitor'))[0].code,'scheduled_processed')
    assert.equal(sends,1)
    console.log('PASS concurrent timer excluded, videos.list observation recorded without upload')
    await seed('b','youtube-upload-shorts')
    mode='loss'
    await db.query(`INSERT INTO "AiJob" (id,type,status,payload,"scheduledAt")
        SELECT 'c',type,status,payload,now() FROM "AiJob" WHERE id='b'`)
    const interrupted=await scheduledTick(host(db),'dispatch')
    assert.equal(interrupted.at(-1).code,'reconcile_required')
    assert.equal(interrupted.some(x=>x.id==='c'),false)
    console.log('PASS uncertain response stops the current batch and holds the next timer')
    assert.equal((await scheduledTick(host(other),'dispatch')).at(-1).code,'hold_for_review')
    await db.query("UPDATE \"AiJob\" SET status='queued',result=null WHERE id='b'")
    assert.equal((await run(other))[0].code,'reservation_blocked')
    assert.equal(sends,2)
    assert.equal(refreshes,6)
    assert.equal((await db.query("SELECT id FROM \"AiJob\" WHERE status='reserved'")).rowCount,4)
    console.log('PASS Shorts response loss and forced requeue on separate connection, no duplicate send')
  }finally{await db.end();await other.end()}
}
server.listen(0,'127.0.0.1',()=>main().finally(()=>server.close()).catch(e=>{console.error(e);process.exitCode=1}))
