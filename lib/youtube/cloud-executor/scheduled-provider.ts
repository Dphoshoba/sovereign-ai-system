import { randomBytes } from "node:crypto";
import { leadMs, type Ports } from "./approved-dispatch";
type Credential = {
    client_id: string;
    client_secret: string;
    refresh_token: string;
};
const scopes = ["youtube.readonly", "youtube.upload"].map(s => "https://www.googleapis.com/auth/" + s);
// No default network transport or secret source. Supply a single-attempt transport.
async function authenticate(request: typeof fetch, load: () => Promise<Credential>) {
        const { client_id, client_secret, refresh_token } = await load();
        if (client_id !== "357062661911-34258jpipbtmojhumj7cnvhhqq5p1bm0.apps.googleusercontent.com" ||
            !client_secret || !refresh_token)
            throw Error("credentials");
        const token = await request("https://oauth2.googleapis.com/token", {
            method: "POST", redirect: "error", signal: AbortSignal.timeout(20000),
            body: new URLSearchParams({ client_id, client_secret, refresh_token, grant_type: "refresh_token" })
        });
        if (!token.ok)
            throw Error("refresh");
        const t = await token.json();
        const granted = new Set(String(t.scope).split(/\s+/));
        if (t.token_type !== "Bearer" || !t.access_token || granted.size !== 2 || !scopes.every(s => granted.has(s)))
            throw Error("scope");
        const headers = { Authorization: "Bearer " + t.access_token };
        const res = await request("https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true", { headers, redirect: "error", signal: AbortSignal.timeout(20000) });
        if (!res.ok)
            throw Error("identity");
        const info = await res.json();
        if (info.nextPageToken || info.items?.length !== 1)
            throw Error("identity");
        const channel = info.items[0];
        if (channel.id !== "UCmbd1bGgHpnV7RNXd6qG5hg" ||
            channel.snippet.title.trim().replace(/\s+/g, " ") !== "The Automation Architect" ||
            channel.snippet.customUrl.toLowerCase() !== "@automationarchitectlab")
            throw Error("destination");
        return {headers, channel};
}
export async function readVideos(request: typeof fetch, load: () => Promise<Credential>, ids: string[]) {
    if (!ids.length || ids.length > 50 || ids.some(id => !/^[\w-]{11}$/.test(id))) throw Error("video_ids");
    const { headers } = await authenticate(request, load);
    const query = new URLSearchParams({part:"snippet,status",id:ids.join(",")});
    const result = await request("https://www.googleapis.com/youtube/v3/videos?"+query,
        {method:"GET", headers, redirect:"error", signal:AbortSignal.timeout(20000)});
    if (!result.ok) throw Error("read_failed");
    const list = await result.json();
    if (!Array.isArray(list.items) || list.nextPageToken) throw Error("incomplete");
    return list.items as Array<{id:string,snippet:{channelId:string},status:{uploadStatus:string,privacyStatus:string,publishAt?:string}}>;
}
export function provider(request: typeof fetch, load: () => Promise<Credential>, now: () => number): Ports["refresh"] {
    return async () => {
        const {headers,channel}=await authenticate(request,load);
        return { channelId: channel.id, async uploadPrivate(a, bytes) {
                if (a.channelId !== channel.id || !(Date.parse(a.publishAt) > now() + leadMs))
                    throw Error("schedule");
                const boundary = "ev" + randomBytes(24).toString("hex");
                const metadata = { snippet: { title: a.title, description: a.description },
                    status: { privacyStatus: "private", publishAt: a.publishAt } };
                const body = new Blob(["--" + boundary + "\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n",
                    JSON.stringify(metadata), "\r\n--" + boundary + "\r\nContent-Type: video/mp4\r\n\r\n",
                    bytes as Uint8Array<ArrayBuffer>, "\r\n--" + boundary + "--\r\n"]);
                if (!(Date.parse(a.publishAt) > now() + leadMs))
                    throw Error("schedule");
                const reply = await request("https://www.googleapis.com/upload/youtube/v3/videos?uploadType=multipart&part=snippet,status&notifySubscribers=false", { method: "POST", redirect: "error", signal: AbortSignal.timeout(300000), body,
                    headers: { ...headers, "Content-Type": "multipart/related; boundary=" + boundary } });
                if (!reply.ok)
                    throw Error("reconcile");
                const v = await reply.json();
                return { id: v.id, channelId: v.snippet.channelId, privacyStatus: v.status.privacyStatus, publishAt: v.status.publishAt };
            } };
    };
}
