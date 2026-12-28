'use strict'
// Preparation only. No dispatcher, timer, job claim, receipt or video mutation.
const {createHash} = require('node:crypto')
const {isDeepStrictEqual} = require('node:util')
const {readFile} = require('node:fs/promises')
const path = require('node:path')
const compiled = '../../build/lib/youtube/cloud-executor/'
const {signedReview} = require(compiled+'signed-review.js')
const {stagedReader} = require(compiled+'staged-reader.js')
const {provider} = require(compiled+'scheduled-provider.js')
const digest = bytes => createHash('sha256').update(bytes).digest('hex')
function check(value,code) { if (!value) throw Error(code) }

function identityOnly(request) {
  return async function(url, options={}) {
    const method = options.method || 'GET'
    const allowed = (method === 'POST' && url === 'https://oauth2.googleapis.com/token') ||
      (method === 'GET' && url === 'https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true')
    check(allowed && options.redirect === 'error', 'network_policy')
    return request(url,options)
  }
}

// Read each time from a separate, operator-owned read-only mount. No cached approvals.
function mounts(root) {
  check(path.isAbsolute(root), 'mount_path')
  async function json(name) {
    const raw = await readFile(path.join(root,name),'utf8')
    check(raw.length <= 65536, 'oversize_record')
    return JSON.parse(raw)
  }
  return {
    readCurrent: async id => {
      check(/^[A-Za-z0-9_-]{1,128}$/.test(id),'job_id')
      return json('reviews/'+id+'.json')
    },
    load: () => json('oauth.json'),
    signObject: async key => {
      const record = await json('urls/'+digest(key)+'.json')
      check(record.key === key && Date.parse(record.expiresAt)>Date.now() &&
        Date.parse(record.expiresAt)<=Date.now()+15*60000 && new URL(record.url).search,'url_binding')
      return record.url
    }
  }
}

async function inspect(db,a) {
  const ids = [a.channelId+'/'+a.approvedSha256,
    JSON.stringify([a.channelId,a.kind,a.articleId,a.packageFingerprint])].map(key=>'ev09-'+digest(key))
  await db.query('BEGIN READ ONLY')
  try {
    await db.query("SET LOCAL TIME ZONE 'UTC'")
    await db.query("SET LOCAL statement_timeout = '8s'")
    const result = await db.query(`
      SELECT j.payload FROM "AiJob" j JOIN "YouTubePost" p ON p.id=$2
      WHERE j.id=$1 AND j.status='queued' AND j.result IS NULL AND j.type=$3
        AND j."claimedBy" IS NULL AND j."claimedAt" IS NULL
        AND p."articleId"=$4 AND p."scheduledFor"=$5::timestamptz
        AND j."scheduledAt" < p."scheduledFor" - interval '15 minutes'
        AND CASE WHEN $3='youtube-upload-long' THEN
          p."youtubeVideoId" IS NULL AND p."youtubeUrl" IS NULL
          ELSE p."shortsVideoId" IS NULL AND p."shortsVideoUrl" IS NULL AND p."shortsUploadUrl" IS NULL END
        AND NOT EXISTS (SELECT 1 FROM "AiJob" b WHERE b.id=ANY($6::text[]) OR
          (b.payload->>'executor'='EV-OPS-09' AND (b.status IN ('running','reconcile_required')
           OR b.result->>'observation' IN ('provider_failure','reconcile_required'))))`,
      [a.jobId,a.postId,a.kind,a.articleId,a.publishAt,ids])
    const p = result.rows[0]?.payload
    check(result.rowCount===1 && p?.executor==='EV-OPS-09' && p.authorised===true &&
      p.youtubePostId===a.postId && p.articleId===a.articleId &&
      p.packageFingerprint===a.packageFingerprint,'queue_hold')
  } finally { await db.query('ROLLBACK') }
}

async function preflight(id,h) {
  check(/^[A-Za-z0-9_-]{1,128}$/.test(id),'job_id')
  const review = signedReview(h.readCurrent,Date.now)
  const a = await review(id)
  check(a && a.channelId==='UCmbd1bGgHpnV7RNXd6qG5hg' && a.packageFingerprint?.trim() &&
    ['youtube-upload-long','youtube-upload-shorts'].includes(a.kind) &&
    /^[a-f0-9]{64}$/.test(a.approvedSha256) && /^[\w-]+$/.test(a.articleId),'approval')
  const key = 'youtube-masters/'+a.articleId+(a.kind==='youtube-upload-long'?'/long':'/shorts')
  check([key+'.mp4',key+'.bin'].includes(a.objectKey),'object_kind')
  const timeCheck=()=>check(Date.parse(a.publishAt)>Date.now()+900000 &&
    new Date(a.publishAt).toISOString()===a.publishAt,'lead_time')
  timeCheck()
  await inspect(h.db,a)
  const media = stagedReader(h.origin,h.signObject,h.storageRequest,h.maxBytes)
  const bytes = await media.readBytes(a.objectKey)
  check(digest(bytes)===a.approvedSha256,'media_digest')
  check(isDeepStrictEqual(a,await review(id)),'review_changed')
  const identity = await provider(identityOnly(h.googleRequest),h.load,Date.now)()
  check(identity.channelId===a.channelId,'channel')
  await inspect(h.db,a)
  check(isDeepStrictEqual(a,await review(id)),'review_changed')
  timeCheck()
  return {code:'preflight_only',publishing:false,claimed:false,bytes:bytes.length}
}
module.exports = {preflight,mounts,identityOnly}
