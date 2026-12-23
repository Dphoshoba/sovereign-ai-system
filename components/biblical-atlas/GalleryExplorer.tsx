"use client"

import Link from "next/link"
import { useCallback, useEffect, useRef, useState } from "react"
import { bibleGatewayHref } from "../../lib/biblical-atlas/explorer"
import type { GalleryPlateView } from "../../lib/biblical-atlas/gallery"
import ScriptureReference from "./ScriptureReference"

/**
 * Lightbox contents — exported separately so the open state is testable
 * without simulating clicks (static render of the explorer shows the closed
 * dialog only).
 */
export function GalleryLightbox({
  plate,
  position,
  total,
  onPrev,
  onNext,
  onClose,
  linkBase = "/biblical-atlas",
}: {
  plate: GalleryPlateView
  position: number
  total: number
  onPrev: () => void
  onNext: () => void
  onClose: () => void
  linkBase?: string
}) {
  return (
    <div className="atlas-lightbox-body">
      <div className="atlas-lightbox-bar">
        <button
          type="button"
          className="atlas-focus"
          onClick={onPrev}
          aria-label="Previous illustration"
        >
          ← Previous
        </button>
        <span className="atlas-lightbox-position">
          {position} / {total}
        </span>
        <button
          type="button"
          className="atlas-focus"
          onClick={onNext}
          aria-label="Next illustration"
        >
          Next →
        </button>
        <button
          type="button"
          className="atlas-focus atlas-lightbox-close"
          onClick={onClose}
          aria-label="Close full-screen viewer (Esc)"
        >
          Close ✕
        </button>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="atlas-lightbox-image"
        src={plate.src}
        alt={plate.alt}
        width={plate.widthPx}
        height={plate.heightPx}
      />
      <div className="atlas-lightbox-info">
        <h2 className="atlas-lightbox-title">{plate.title}</h2>
        <p className="atlas-badge-row">
          <span className="atlas-badge" data-state={plate.artworkState}>
            Artwork: {plate.artworkState}
          </span>{" "}
          <span className="atlas-badge" data-kind="classification">
            {plate.theologicalClassification}
          </span>{" "}
          <span className="atlas-badge" data-kind="origin">
            {plate.format.toUpperCase()} · {plate.widthPx}×{plate.heightPx}
          </span>
        </p>
        {/* Typeset caption — authoritative over any text inside the artwork (§5). */}
        <p className="atlas-lightbox-caption">{plate.caption}</p>
        <p className="atlas-body">{plate.description}</p>
        {plate.scriptures.length > 0 ? (
          <p className="atlas-entry-scriptures">
            <strong>Scripture cited in caption:</strong>{" "}
            {plate.scriptures.map((reference, i) => (
              <span key={`${reference.reference}-${i}`}>
                {i > 0 ? "; " : ""}
                <a
                  className="atlas-focus"
                  href={bibleGatewayHref(reference)}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <ScriptureReference
                    reference={reference.reference}
                    translation={reference.translation}
                  />
                </a>
              </span>
            ))}
          </p>
        ) : null}
        {plate.versionRelations.length > 0 ? (
          <p className="atlas-lightbox-versions">
            <strong>Versions:</strong> {plate.versionRelations.join(" ")}
          </p>
        ) : null}
        {plate.correctionIds.length > 0 ? (
          <p className="atlas-lightbox-corrections">
            <strong>Open corrections:</strong> {plate.correctionIds.join(", ")} — see the
            artwork correction register.
          </p>
        ) : null}
        {plate.chapterSlug ? (
          <p className="atlas-entry-related">
            <Link className="atlas-focus" href={`${linkBase}/${plate.chapterSlug}`}>
              Chapter {String(plate.chapterSequence).padStart(2, "0")} · {plate.chapterTitle}
            </Link>
          </p>
        ) : null}
        <p className="atlas-event-status">
          Draft · unverified · sha256 {plate.sha256.slice(0, 16)}… · editorial proof, not for
          public exposure
        </p>
      </div>
    </div>
  )
}

/**
 * Illustration gallery (EV-ATLAS-05 §5). Client component — interaction is
 * filtering + a native <dialog> lightbox (Esc closes, focus-trapped by the
 * platform) with prev/next controls and arrow-key navigation. Typeset
 * captions are authoritative; text embedded in artwork is not (caption is
 * always displayed alongside). Listing shows thumbnails only — full
 * resolution loads inside the dialog (§13).
 */
export default function GalleryExplorer({
  plates,
  linkBase = "/biblical-atlas",
}: {
  plates: GalleryPlateView[]
  linkBase?: string
}) {
  const [chapterFilter, setChapterFilter] = useState("all")
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)

  const chapters = plates
    .filter((p) => p.chapterSlug !== null)
    .map((p) => ({ slug: p.chapterSlug!, title: p.chapterTitle!, sequence: p.chapterSequence! }))

  const filtered = plates.filter((plate) => {
    if (chapterFilter === "all") return true
    if (chapterFilter === "front-matter") return plate.chapterSlug === null
    return plate.chapterSlug === chapterFilter
  })

  const current = openIndex === null ? null : filtered[openIndex]

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (openIndex !== null && !dialog.open) dialog.showModal()
    if (openIndex === null && dialog.open) dialog.close()
  }, [openIndex])

  const step = useCallback(
    (delta: number) => {
      setOpenIndex((index) =>
        index === null ? null : (index + delta + filtered.length) % filtered.length,
      )
    },
    [filtered.length],
  )

  return (
    <>
      <div className="atlas-gallery-controls">
        <label className="atlas-gallery-filter" htmlFor="atlas-gallery-chapter">
          Chapter / theme
          <select
            id="atlas-gallery-chapter"
            className="atlas-focus"
            value={chapterFilter}
            onChange={(event) => {
              setChapterFilter(event.target.value)
              setOpenIndex(null)
            }}
          >
            <option value="all">All ({plates.length})</option>
            <option value="front-matter">Front matter</option>
            {chapters.map((chapter) => (
              <option key={chapter.slug} value={chapter.slug}>
                {String(chapter.sequence).padStart(2, "0")} · {chapter.title}
              </option>
            ))}
          </select>
        </label>
        <p className="atlas-gallery-count" role="status">
          Showing {filtered.length} of {plates.length} illustrations
        </p>
      </div>

      <ul className="atlas-gallery-grid">
        {filtered.map((plate, index) => (
          <li key={plate.file} className="atlas-gallery-item">
            <button
              type="button"
              className="atlas-gallery-card atlas-focus"
              aria-haspopup="dialog"
              aria-label={`Enlarge ${plate.title} (artwork ${plate.artworkState})`}
              onClick={() => setOpenIndex(index)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="atlas-gallery-thumb"
                src={plate.thumbnailSrc}
                alt={plate.alt}
                loading="lazy"
                width={480}
                height={Math.round((480 * plate.heightPx) / plate.widthPx)}
              />
              <span className="atlas-gallery-card-title">{plate.title}</span>
              <span className="atlas-badge" data-state={plate.artworkState}>
                Artwork: {plate.artworkState}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        className="atlas-lightbox"
        aria-label={current ? current.title : "Illustration viewer"}
        onClose={() => setOpenIndex(null)}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") step(1)
          if (event.key === "ArrowLeft") step(-1)
        }}
      >
        {current ? (
          <GalleryLightbox
            plate={current}
            position={(openIndex ?? 0) + 1}
            total={filtered.length}
            onPrev={() => step(-1)}
            onNext={() => step(1)}
            onClose={() => setOpenIndex(null)}
            linkBase={linkBase}
          />
        ) : null}
      </dialog>
    </>
  )
}