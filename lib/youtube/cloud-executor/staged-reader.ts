import type { Ports } from "./approved-dispatch";
// Bind the bucket origin and signing function in trusted host configuration.
export function stagedReader(origin: string, sign: (key: string) => Promise<string>, request: typeof fetch, maxBytes: number): Ports["media"] {
    const host = new URL(origin);
    if (host.protocol !== "https:" || host.origin !== origin ||
        !Number.isSafeInteger(maxBytes) || maxBytes <= 0 || maxBytes > 256 * 1024 * 1024)
        throw Error("invalid_storage_policy");
    return { async readBytes(key) {
            if (!/^youtube-masters\/[\w-]+\/[\w-]+\.(bin|mp4)$/.test(key))
                throw Error("invalid_key");
            const url = new URL(await sign(key));
            if (url.origin !== origin || url.username || url.password || url.hash ||
                url.pathname !== "/" + key)
                throw Error("wrong_object");
            const r = await request(url, { method: "GET", redirect: "error", credentials: "omit",
                signal: AbortSignal.timeout(120000) });
            const size = Number(r.headers.get("content-length"));
            if (r.status !== 200 || !r.body || r.headers.has("content-encoding") ||
                !Number.isSafeInteger(size) || size < 1 || size > maxBytes) {
                await r.body?.cancel();
                throw Error("invalid_size_or_response");
            }
            const reader = r.body.getReader();
            const data = new Uint8Array(size);
            let offset = 0;
            try {
                for (;;) {
                    const part = await reader.read();
                    if (part.done)
                        break;
                    if (offset + part.value.length > size)
                        throw Error("oversize");
                    data.set(part.value, offset);
                    offset += part.value.length;
                }
                if (offset !== size)
                    throw Error("truncated");
                return data;
            }
            finally {
                await reader.cancel();
            }
        } };
}
