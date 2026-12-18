/**
 * Cloud-relative object keys for YouTube masters — never laptop/Windows paths.
 */

export function cloudMediaObjectKey(
  articleId: string,
  kind: "long" | "shorts" | "thumb",
): string {
  return `youtube-masters/${articleId}/${kind}.bin`
}

export function isCloudRelativeObjectKey(objectKey: string): boolean {
  if (!objectKey) return false
  if (objectKey.includes("\\")) return false
  if (/^[A-Za-z]:/.test(objectKey)) return false
  if (objectKey.startsWith("/Users/") || objectKey.startsWith("/home/")) {
    return false
  }
  if (objectKey.startsWith("C:") || objectKey.startsWith("c:")) return false
  return !objectKey.startsWith("/")
}
