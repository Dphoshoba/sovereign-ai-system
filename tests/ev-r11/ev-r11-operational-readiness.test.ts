import { describe, expect, it } from "vitest"
import { classifyCredentialExpiry } from "../../lib/youtube/ev-r11/credential-expiry"
import { HISTORICAL_APPROVED_MASTERS } from "../../lib/youtube/ev-r11/evidence"
import { R11_PREVIEW_FIXTURE_BYTES, R11_PREVIEW_FIXTURE_OBJECT_KEY, R11_PREVIEW_FIXTURE_SHA256 } from "../../lib/youtube/ev-r11/integrity"
import { assessPublicationCandidate } from "../../lib/youtube/ev-r11/publication-candidate"
import { publicationDescriptionIncludesDirection } from "../../lib/youtube/ev-r11/publication-direction"
import { R11_LIVE_ACTIVATION } from "../../lib/youtube/ev-r11/host"

const direction = "Watch the full article at https://www.echoesandvisions.com"
const publishAt = "2027-01-10T08:00:00.000Z"

describe("EV-R11 operational readiness gates", () => {
  it("keeps live activation disabled", () => {
    expect(R11_LIVE_ACTIVATION).toEqual({ preview: false, production: false })
  })

  it("requires the programme site in every publication description", () => {
    expect(publicationDescriptionIncludesDirection(direction)).toBe(true)
    expect(publicationDescriptionIncludesDirection("SIMULATED")).toBe(false)
    expect(publicationDescriptionIncludesDirection("")).toBe(false)
  })

  it("classifies credential expiry without contacting a provider", () => {
    const now = Date.parse("2026-12-30T06:00:00.000Z")
    expect(classifyCredentialExpiry("later", "2027-02-01T00:00:00Z", now).status).toBe("current")
    expect(classifyCredentialExpiry("later", "2027-02-01T00:00:00.000Z", now).status).toBe("current")
    expect(classifyCredentialExpiry("executor", "2027-01-04T00:00:00Z", now).status).toBe("renew_soon")
    expect(classifyCredentialExpiry("soon", "2027-01-10T00:00:00Z", Date.parse("2027-01-01T00:00:00Z")).status).toBe("renew_soon")
    expect(classifyCredentialExpiry("gone", "2026-12-30T00:00:00Z", now).status).toBe("expired")
    expect(classifyCredentialExpiry("bad", "4 January 2027", now).status).toBe("invalid")
    expect(classifyCredentialExpiry("absent", undefined, now).status).toBe("missing")
  })

  it("refuses the Preview fixture and an unsigned candidate", () => {
    const fixture = {
      kind: "youtube-upload-long" as const,
      articleId: "r11-preview-fixture",
      objectKey: R11_PREVIEW_FIXTURE_OBJECT_KEY,
      approvedSha256: R11_PREVIEW_FIXTURE_SHA256,
      byteLength: R11_PREVIEW_FIXTURE_BYTES,
      contentType: "video/mp4",
      baselineSource: "preview-fixture",
    }
    const blocked = assessPublicationCandidate({
      long: fixture,
      shorts: HISTORICAL_APPROVED_MASTERS[1],
      longDescription: direction,
      shortsDescription: direction,
      directorSignedManifest: false,
      independentlyReverified: false,
      publishAt,
    })
    expect(blocked.ok).toBe(false)
    if (!blocked.ok) {
      expect(blocked.reasons).toContain("long_publication_prohibited")
      expect(blocked.reasons).toContain("director_signature_missing")
      expect(blocked.reasons).toContain("independent_reverification_missing")
    }
  })

  it("accepts historical masters only with signature, reverification, direction and exact publishAt", () => {
    const ready = assessPublicationCandidate({
      long: HISTORICAL_APPROVED_MASTERS[0],
      shorts: HISTORICAL_APPROVED_MASTERS[1],
      longDescription: direction,
      shortsDescription: direction,
      directorSignedManifest: true,
      independentlyReverified: true,
      publishAt,
    })
    expect(ready).toEqual({ ok: true, publishAt })
    const missingLink = assessPublicationCandidate({
      long: HISTORICAL_APPROVED_MASTERS[0],
      shorts: HISTORICAL_APPROVED_MASTERS[1],
      longDescription: "No site link",
      shortsDescription: direction,
      directorSignedManifest: true,
      independentlyReverified: true,
      publishAt,
    })
    expect(missingLink.ok).toBe(false)
  })
})
