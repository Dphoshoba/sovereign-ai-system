import { observe, isolatedPass } from "./isolated-runner"
import { readVideos } from "./scheduled-provider"
import type { Receipt } from "./approved-dispatch"

type Host = Parameters<typeof isolatedPass>[0]
type Report = {id:string,code:string}[]
// Read only from YouTube. Do not upload again on missing or delayed processing.
export async function monitor(h:Pick<Host,"query"|"googleRequest"|"load">,now=Date.now):Promise<Report>{
    const q=h.query
    const selected=await q(`SELECT id,result FROM "AiJob" WHERE status='completed'
      AND type IN ('youtube-upload-long','youtube-upload-shorts') AND payload->>'executor'='EV-OPS-09'
      AND result->>'code'='scheduled_accepted'
      AND COALESCE(result->>'observation','') IN ('','processing','scheduled_processed')
      ORDER BY "updatedAt",id LIMIT 50`,[])
    if(!selected.rows.length)return []
    const rows=selected.rows.map(x=>({id:String(x.id),result:x.result as {receipt:Receipt}}))
    const videos=await readVideos(h.googleRequest,h.load,rows.map(x=>x.result.receipt.id))
    const report:Report=[]
    for(const row of rows){
        const r=row.result.receipt
        const matches=videos.filter(v=>v.id===r.id)
        const at=now()
        const code=observe(r,matches.length===1?matches[0]:null,at)
        const saved=await q(`UPDATE "AiJob" SET result=$1,"updatedAt"=$2
            WHERE id=$3 AND status='completed' AND result=$4 AND payload->>'executor'='EV-OPS-09'`,
            [JSON.stringify({...row.result,observation:code,observedAt:new Date(at).toISOString()}),
             new Date(at).toISOString(),row.id,JSON.stringify(row.result)])
        report.push({id:row.id,code:saved.rowCount===1?code:"observation_conflict"})
    }
    return report
}

// Dedicated, non-pooled session. Called by an external timer. No default enablement.
export async function scheduledTick(h:Host,mode:"disabled"|"monitor"|"dispatch"="disabled"):Promise<Report>{
    if(mode!=="monitor" && mode!=="dispatch")return []
    const q=h.query
    const lock=await q('SELECT pg_try_advisory_lock(357062661911) AS held',[])
    if(lock.rows[0]?.held!==true)return [{id:"worker",code:"busy"}]
    try{
        await q("SET TIME ZONE 'UTC'",[])
        const seen=await monitor(h)
        if(mode==="monitor"||seen.some(r=>!["processing","scheduled_processed","public_observed"].includes(r.code)))return seen
        const outstanding=await q(`SELECT id FROM "AiJob" WHERE payload->>'executor'='EV-OPS-09'
          AND (status='reconcile_required' OR result->>'observation' IN ('provider_failure','reconcile_required')) LIMIT 1`,[])
        if(outstanding.rows.length)return [...seen,{id:String(outstanding.rows[0].id),code:"hold_for_review"}]
        return [...seen,...await isolatedPass(h)]
    }finally{
        await q('SELECT pg_advisory_unlock(357062661911)',[])
    }
}
