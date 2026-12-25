/**
 * Durable publication receipts (EV-OPS-08A).
 * scheduled_publish_summary OperationalEvent shape + YouTube outcome slots.
 * Additive — does not alter publishDueArticles six-destination behaviour.
 */

import type { PublishDueArticlesResult } from "./publish-due-articles"

export const SCHEDULED_PUBLISH_SUMMARY_EVENT = "scheduled_publish_summary"

export type DestinationOutcomeRow = {
  id: string
  outcome: string
  detail?: string
}

export type YoutubeKindOutcome = {
  articleId: string
  kind: "long-form" | "shorts"
  outcome:
    | "SUCCESS"
    | "UNKNOWN"
    | "ambiguous"
    | "skipped_already_published"
    | "blocked"
    | "failed"
    | "missing_provider_receipt"
  videoId?: string | null
  detail?: string
}

export type ScheduledPublishSummary = {
  v: 1
  event: typeof SCHEDULED_PUBLISH_SUMMARY_EVENT
  invocationId: string
  source: string
  startedAt: string
  finishedAt: string
  publishedIds: string[]
  skippedItems: { id: string; category: string }[]
  failedItems: { id: string; category: string }[]
  xOutcomes: DestinationOutcomeRow[]
  linkedinOutcomes: DestinationOutcomeRow[]
  newsletterOutcomes: DestinationOutcomeRow[]
  threadsOutcomes: DestinationOutcomeRow[]
  facebookOutcomes: DestinationOutcomeRow[]
  /** Website publish path outcomes (article ids that transitioned to published). */
  websiteOutcomes: DestinationOutcomeRow[]
  youtubeLongOutcomes: YoutubeKindOutcome[]
  youtubeShortsOutcomes: YoutubeKindOutcome[]
}

export type ScheduledPublishSummaryStore = {
  operationalEvent: {
    create: (args: { data: Record<string, unknown> }) => Promise<unknown>
  }
}

export function buildScheduledPublishSummary(input: {
  result: PublishDueArticlesResult
  youtubeLongOutcomes?: YoutubeKindOutcome[]
  youtubeShortsOutcomes?: YoutubeKindOutcome[]
}): ScheduledPublishSummary {
  const { result } = input
  return {
    v: 1,
    event: SCHEDULED_PUBLISH_SUMMARY_EVENT,
    invocationId: result.invocationId,
    source: result.source,
    startedAt: result.startedAt,
    finishedAt: result.finishedAt,
    publishedIds: [...result.publishedIds],
    skippedItems: [...result.skippedItems],
    failedItems: [...result.failedItems],
    xOutcomes: [...(result.xOutcomes ?? [])],
    linkedinOutcomes: [...(result.linkedinOutcomes ?? [])],
    newsletterOutcomes: [...(result.newsletterOutcomes ?? [])],
    threadsOutcomes: [...(result.threadsOutcomes ?? [])],
    facebookOutcomes: [...(result.facebookOutcomes ?? [])],
    websiteOutcomes: result.publishedIds.map((id) => ({
      id,
      outcome: "SUCCESS",
      detail: "Article lifecycle publish transition succeeded.",
    })),
    youtubeLongOutcomes: [...(input.youtubeLongOutcomes ?? [])],
    youtubeShortsOutcomes: [...(input.youtubeShortsOutcomes ?? [])],
  }
}

/**
 * Persist summary when a ledger store is injected. Opt-in — default publish-due
 * path remains console-only so Production behaviour is unchanged until wired.
 */
export async function recordScheduledPublishSummary(input: {
  store: ScheduledPublishSummaryStore
  summary: ScheduledPublishSummary
}): Promise<void> {
  await input.store.operationalEvent.create({
    data: {
      type: SCHEDULED_PUBLISH_SUMMARY_EVENT,
      source: "publish-due-articles",
      payload: input.summary,
    },
  })
}

export function eightDestinationReportRows(
  summary: ScheduledPublishSummary,
  articleId: string,
): Array<{ destination: string; outcome: string; detail?: string }> {
  const pick = (rows: DestinationOutcomeRow[]) =>
    rows.find((r) => r.id === articleId)

  const ytLong = summary.youtubeLongOutcomes.find((r) => r.articleId === articleId)
  const ytShorts = summary.youtubeShortsOutcomes.find(
    (r) => r.articleId === articleId,
  )

  return [
    {
      destination: "website",
      outcome: pick(summary.websiteOutcomes)?.outcome ?? "UNKNOWN",
      detail: pick(summary.websiteOutcomes)?.detail,
    },
    {
      destination: "x",
      outcome: pick(summary.xOutcomes)?.outcome ?? "UNKNOWN",
      detail: pick(summary.xOutcomes)?.detail,
    },
    {
      destination: "newsletter",
      outcome: pick(summary.newsletterOutcomes)?.outcome ?? "UNKNOWN",
      detail: pick(summary.newsletterOutcomes)?.detail,
    },
    {
      destination: "linkedin",
      outcome: pick(summary.linkedinOutcomes)?.outcome ?? "UNKNOWN",
      detail: pick(summary.linkedinOutcomes)?.detail,
    },
    {
      destination: "threads",
      outcome: pick(summary.threadsOutcomes)?.outcome ?? "UNKNOWN",
      detail: pick(summary.threadsOutcomes)?.detail,
    },
    {
      destination: "facebook",
      outcome: pick(summary.facebookOutcomes)?.outcome ?? "UNKNOWN",
      detail: pick(summary.facebookOutcomes)?.detail,
    },
    {
      destination: "youtube-long",
      outcome: ytLong?.outcome ?? "UNKNOWN",
      detail: ytLong?.detail,
    },
    {
      destination: "youtube-shorts",
      outcome: ytShorts?.outcome ?? "UNKNOWN",
      detail: ytShorts?.detail,
    },
  ]
}
