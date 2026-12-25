import fs from "node:fs"
import { expect, it } from "vitest"

const page = fs.readFileSync("app/privacy/page.tsx", "utf8")
  .replace(/<[^>]+>/g, "").replace(/\s+/g, " ")

it("explains the account boundary and the purpose of each permission", () => {
  expect(page).toContain("Only an authorised operator connects a channel")
  expect(page).toContain("Confirm the channel. With youtube.readonly")
  expect(page).toContain("Upload an approved video. With youtube.upload")
  expect(page).toContain("video ID and status")
})

it("identifies storage locations, processing and public visibility", () => {
  expect(page).toContain("operator credential files")
  expect(page).toContain("GitHub Actions environment secrets")
  expect(page).toContain("workflow providers may process")
  expect(page).toContain("according to the visibility settings")
})
