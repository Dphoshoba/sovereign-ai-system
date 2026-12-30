'use strict'
// Manual preflight for a separately provisioned host. No upload mode exists.
const {readFile} = require('node:fs/promises')
const path = require('node:path')
async function assertReader(db){
    const guard=await db.query(`SELECT current_setting('transaction_read_only')='on' AND
      NOT EXISTS (SELECT FROM pg_roles WHERE rolname=current_user AND (rolsuper OR rolbypassrls))
      AND NOT EXISTS (SELECT FROM (VALUES ('"AiJob"'),('"YouTubePost"')) AS targets(rel)
        WHERE has_table_privilege(current_user,rel,'INSERT,UPDATE,DELETE,TRUNCATE')
        OR has_any_column_privilege(current_user,rel,'INSERT,UPDATE')) AS safe`)
    if(guard.rows[0]?.safe!==true)throw Error()
}
module.exports={assertReader}
async function run(){
  if(process.argv.length!==4 || process.argv[2]!=='--inspect-only')throw Error()
  const root=process.env.EV09_READ_ONLY_MOUNT
  if(!root || !path.isAbsolute(root))throw Error()
  const {mounts,preflight}=require('./preflight.cjs')
  const {Client}=require('pg')
  const cfg=JSON.parse(await readFile(path.join(root,'host.json'),'utf8'))
  if(!/^[a-z0-9.-]+$/.test(cfg.host) || !cfg.database || !cfg.user || !cfg.password ||
    !/^https:\/\/[a-z0-9.-]+$/.test(cfg.origin) || !/^[\w-]{1,128}$/.test(process.argv[3])) throw Error()
  const db=new Client({host:cfg.host,port:5432,database:cfg.database,user:cfg.user,
    password:cfg.password,ssl:{rejectUnauthorized:true,...(cfg.ca?{ca:cfg.ca}:{})},
    connectionTimeoutMillis:10000,options:'-c default_transaction_read_only=on'})
  try {
    await db.connect()
    await assertReader(db)
    const result=await preflight(process.argv[3],{db,...mounts(root),origin:cfg.origin,
      maxBytes:cfg.maxBytes,googleRequest:fetch,storageRequest:fetch})
    console.log(JSON.stringify(result))
  }finally{await db.end()}
}
if(require.main===module) run().catch(()=>{
  console.error('HOLD: preflight incomplete. Publishing disabled.')
  process.exitCode=1
})
