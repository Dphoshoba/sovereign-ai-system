/**
 * Report A / Report B gate (EV-OPS-08G).
 * Simulated delivery cannot grant live PASS.
 * Historical YouTube outcomes stay UNKNOWN unless independent evidence exists.
 */

import { articleContentIsReaderFacing } from "./bound-fingerprint-integrity"
import {
  classifyDestinationOutcome,
  reportBMayPassFromClassifiedOutcomes,
  type ClassifiedDestinationOutcome,
} from "./destination-outcome"
import { generateReportA, type ReportAFixture } from "./reports/report-a"
import { assessWebsiteInvitation } from "../editorial/website-invitation"

export type ReportAGateInput = {
  fixture: ReportAFixture
  articleContent: string
  l2Documented: boolean
  destinationEligibility: Record<string, boolean>
}

export type ReportAGateResult = {
  decision: "PASS" | "HOLD"
  report: ReturnType<typeof generateReportA>
  reasons: string[]
}

export function evaluateReportAGate(input: ReportAGateInput): ReportAGateResult {
  const report = generateReportA({ fixture: input.fixture })
  const reasons: string[] = []
  if (!input.l2Documented) reasons.push("l2_approval_missing")
  if (!articleContentIsReaderFacing(input.articleContent)) {
    reasons.push("article_content_not_reader_facing")
  }
  if (assessWebsiteInvitation(input.articleContent)) {
    reasons.push("website_invitation_missing_or_invalid")
  }
  if (input.fixture.destinations.length !== 8) reasons.push("destination_count")
  for (const destination of input.fixture.destinations) {
    if (input.destinationEligibility[destination] !== true) {
      reasons.push(`destination_ineligible:${destination}`)
    }
  }
  if (report.decision !== "PASS") reasons.push("report_a_fixture_hold")
  return {
    decision: reasons.length === 0 ? "PASS" : "HOLD",
    report,
    reasons,
  }
}

export type ReportBGateRow = {
  destination: string
  outcome?: string | null
  providerReceiptId?: string | null
  simulated?: boolean
  independentLiveEvidence?: boolean
}

export type ReportBGateResult = {
  decision: "PASS" | "PARTIAL" | "HOLD"
  livePass: boolean
  classified: Array<ClassifiedDestinationOutcome & { destination: string }>
  outstanding: string[]
}

export function evaluateReportBGate(rows: ReportBGateRow[]): ReportBGateResult {
  const classified = rows.map((row) => {
    const youtube = row.destination === "youtube-long" || row.destination === "youtube-shorts"
    const historicalUnknown =
      youtube &&
      row.independentLiveEvidence !== true &&
      (row.outcome == null || row.outcome === "UNKNOWN" || row.simulated === true)
    const outcome = historicalUnknown ? "UNKNOWN" : row.outcome
    return {
      destination: row.destination,
      ...classifyDestinationOutcome({
        outcome,
        providerReceiptId: historicalUnknown ? null : row.providerReceiptId,
        simulated: row.simulated === true || historicalUnknown,
      }),
    }
  })

  const outstanding = classified
    .filter((row) => row.class !== "SUCCESS" || !row.liveSuccess)
    .map((row) => `${row.destination}:${row.class}`)

  const livePass = reportBMayPassFromClassifiedOutcomes(classified)
  const anySuccess = classified.some((row) => row.class === "SUCCESS" && row.liveSuccess)
  const decision = livePass ? "PASS" : anySuccess ? "PARTIAL" : "HOLD"

  return { decision, livePass, classified, outstanding }
}
