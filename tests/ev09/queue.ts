import { test } from "node:test";
import assert from "node:assert/strict";
// Node 24 rehearsal runtime, repository-wide declarations still target Node 20.
import { createRequire } from "node:module";
type Value = string | number | null;
const { DatabaseSync } = createRequire(__filename)("node:sqlite") as {
    DatabaseSync: new (path: string) => {
        close(): void;
        exec(sql: string): void;
        prepare(sql: string): {
            run(...args: Value[]): {changes: number};
            all(...args: Value[]): Record<string, unknown>[];
            get(...args: Value[]): Record<string, unknown> | undefined;
        };
    };
};
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { queuePass, type Host, type Approved } from "../../lib/youtube/cloud-executor/queue-pass";
import { stagedReader } from "../../lib/youtube/cloud-executor/staged-reader";
const bytes = Buffer.from("approved-media");
const channelId = "UCmbd1bGgHpnV7RNXd6qG5hg";
const origin = "https://test.invalid";
const sign = async (key: string) => origin + "/" + key;
function media(n = bytes.length, body = bytes) {
    return stagedReader(origin, sign, async () => new Response(new Uint8Array(body), { headers: { "Content-Length": String(n) } }), 128);
}
const key = "youtube-masters/article/long.bin";
test("bounded cloud media response", async () => {
    assert.deepEqual(Buffer.from((await media().readBytes(key))!), bytes);
    for (const n of [0, 1, 127, 129])
        await assert.rejects(media(n).readBytes(key));
    await assert.rejects(media().readBytes("youtube-masters/../long.bin"));
    await assert.rejects(stagedReader(origin, async () => "https://other.invalid/" + key, async () => assert.fail("unexpected network"), 128).readBytes(key));
});
for (const mode of ["long", "shorts", "crash", "prior", "late", "revoke", "collision", "future", "loss", "wrongpost", "unrelated", "cross-kind"]) {
    test("durable queue " + mode, async (t) => {
        const folder = mkdtempSync(join(tmpdir(), "ev09-")), path = join(folder, "db");
        let db = new DatabaseSync(path);
        t.after(() => { db.close(); rmSync(folder, { recursive: true, force: true }); });
        db.exec(`CREATE TABLE AiJob(id TEXT PRIMARY KEY,type TEXT,status TEXT,payload TEXT,result TEXT,
      scheduledAt TEXT,claimedBy TEXT,claimedAt TEXT,createdAt TEXT,updatedAt TEXT,completedAt TEXT);
      CREATE TABLE YouTubePost(id TEXT PRIMARY KEY,articleId TEXT,scheduledFor TEXT,youtubeVideoId TEXT,
      shortsVideoId TEXT,youtubeUrl TEXT,shortsVideoUrl TEXT,shortsUploadUrl TEXT,uploadStatus TEXT,updatedAt TEXT)`);
        let clock = Date.parse("2030-01-01T10:00:00Z"), calls = 0, reviews = 0;
        const a: Approved = { kind: mode === "shorts" || mode === "cross-kind" ? "youtube-upload-shorts" : "youtube-upload-long", postId: "p",
            jobId: "j", articleId: "article", packageFingerprint: "fp", channelId, objectKey: mode === "shorts" ? key.replace("long","shorts") : key,
            approvedSha256: createHash("sha256").update(bytes).digest("hex"), title: "Test", description: "Test",
            publishAt: new Date(clock + (mode === "late" ? 1000 : 3600000)).toISOString() };
        const payload = { executor: mode === "unrelated" ? "other" : "EV-OPS-09", articleId: "article", youtubePostId: mode === "wrongpost" ? "other" : "p", authorised: true, packageFingerprint: "fp" };
        db.prepare("INSERT INTO AiJob(id,type,status,payload,scheduledAt) VALUES(?,?,?,?,?)")
            .run("j", a.kind, "queued", JSON.stringify(payload), new Date(clock + (mode === "future" ? 60000 : 0)).toISOString());
        db.prepare("INSERT INTO YouTubePost(id,articleId,scheduledFor,youtubeVideoId) VALUES(?,?,?,?)")
            .run("p", "article", a.publishAt, mode === "prior" ? "exists" : null);
        if (mode === "collision") {
            const hash = createHash("sha256").update(JSON.stringify([channelId, a.kind, a.articleId, a.packageFingerprint])).digest("hex");
            db.prepare("INSERT INTO AiJob(id,status) VALUES(?,?)").run("ev09-" + hash, "reserved");
        }
        const host: Host = { now: () => clock, media: media(), review: async () => mode === "revoke" && ++reviews >= 4 ? null : a,
            refresh: async () => ({ channelId, uploadPrivate: async () => {
                    calls++;
                    if (mode === "loss")
                        throw Error("response lost");
                    return { channelId, id: "12345678901", privacyStatus: "private", publishAt: a.publishAt };
                } }),
            async query(sql, args) {
                if (mode === "crash" && sql.startsWith('UPDATE "YouTubePost"')) {
                    db.close();
                    db = new DatabaseSync(path);
                    throw Error("lost connection");
                }
                const values: (string | number | null)[] = [];
                const text = sql.replace("BEGIN ISOLATION LEVEL SERIALIZABLE", "BEGIN IMMEDIATE").replace(" FOR UPDATE", "")
                    .replace(/\$(\d+)/g, (_, n) => { values.push(args[Number(n) - 1] as string); return "?"; });
                const stmt = db.prepare(text);
                if (/^(SELECT)|RETURNING/.test(text)) {
                    const rows = stmt.all(...values);
                    return { rows, rowCount: rows.length };
                }
                return { rows: [], rowCount: Number(stmt.run(...values).changes) };
            } };
        const job = () => db.prepare("SELECT * FROM AiJob WHERE id='j'").get()!;
        const markers = () => db.prepare("SELECT id FROM AiJob WHERE status='reserved'").all().length;
        if (mode === "crash") {
            await assert.rejects(queuePass(host));
            assert.equal(job().status, "running");
            assert.equal(job().result, null);
            assert.equal(markers(), 2);
            clock += 31 * 60000;
            assert.equal((await queuePass(host))[0].code, "abandoned_claim");
            assert.equal(job().status, "reconcile_required");
        }
        else {
            const result = await queuePass(host);
            if (mode === "long" || mode === "shorts") {
                assert.equal(result[0].code, "scheduled_accepted");
                assert.equal(job().status, "completed");
                const post = db.prepare("SELECT * FROM YouTubePost").get()!;
                assert.equal(post[mode === "long" ? "youtubeVideoId" : "shortsVideoId"], "12345678901");
                assert.equal(markers(), 2);
            }
            else if (mode === "loss") {
                assert.equal(job().status, "reconcile_required");
            }
            else {
                assert.equal(calls, 0);
                assert.equal(markers(), mode === "collision" ? 1 : 0);
                assert.notEqual(job().status, "completed");
                if (mode === "future" || mode === "unrelated")
                    assert.deepEqual(result, []);
                return;
            }
        }
        db.close();
        db = new DatabaseSync(path);
        assert.deepEqual(await queuePass(host), []);
        if (mode === "crash" || mode === "loss") {
            db.exec("UPDATE AiJob SET status='queued',result=NULL WHERE id='j'");
            assert.equal((await queuePass(host))[0].code, "reservation_blocked");
        }
        assert.equal(calls, 1);
    });
}
import { signedReview } from "../../lib/youtube/cloud-executor/signed-review";
test("forged approval is rejected", async () => {
    const a: Approved = { kind: "youtube-upload-long", postId: "p", jobId: "j", articleId: "a", packageFingerprint: "f",
        channelId, objectKey: key, approvedSha256: "a".repeat(64), title: "Test", description: "", publishAt: "2030-01-01T10:00:00.000Z" };
    const check = signedReview(async () => ({ approval: a, validFrom: "2029-01-01T10:00:00.000Z",
        validUntil: a.publishAt, signature: Buffer.alloc(64).toString("base64") }), () => Date.parse("2029-12-01"));
    assert.equal(await check("j"), null);
});
import { observe, isolatedPass } from "../../lib/youtube/cloud-executor/isolated-runner";
test("unsigned jobs never load credentials or use outbound transport", async () => {
    const never = async () => assert.fail("unexpected external action");
    const report = await isolatedPass({ query: async (sql) => ({ rows: sql.startsWith("SELECT") ? [{ id: "j" }] : [], rowCount: 0 }),
        readCurrent: async () => null, load: never, signObject: never, origin, maxBytes: 128, googleRequest: never, storageRequest: never });
    assert.deepEqual(report, [{ id: "j", code: "review_missing" }]);
});
test("public observation is distinct from upload acceptance", () => {
    const r = { channelId, id: "12345678901", publishAt: new Date(1000).toISOString(), privacyStatus: "private" };
    const v = { id: r.id, snippet: { channelId }, status: { privacyStatus: "private", publishAt: r.publishAt, uploadStatus: "uploaded" } };
    assert.equal(observe(r, v, 1), "processing");
    v.status.uploadStatus = "processed";
    assert.equal(observe(r, v, 1), "scheduled_processed");
    assert.equal(observe(r, v, 1001), "reconcile_required");
    v.status.privacyStatus = "public";
    assert.equal(observe(r, v, 1), "reconcile_required");
    assert.equal(observe(r, v, 1001), "public_observed");
    v.status.uploadStatus = "rejected";
    assert.equal(observe(r, v, 1001), "provider_failure");
    assert.equal(observe(r, null, 1001), "reconcile_required");
});

import { scheduledTick } from "../../lib/youtube/cloud-executor/monitor"
test("disabled tick performs no I/O",async()=>{
    const fail=async()=>assert.fail("I/O in disabled mode")
    assert.deepEqual(await scheduledTick({query:fail,origin:"",maxBytes:0,
        readCurrent:fail,signObject:fail,load:fail,googleRequest:fail,storageRequest:fail}),[])
})
