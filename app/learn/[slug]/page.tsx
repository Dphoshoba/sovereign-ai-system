import type { Metadata } from "next"
import { notFound } from "next/navigation"
import ChapterPageBody from "../../../components/biblical-atlas/ChapterPageBody"
import LearnDraftBanner from "../../../components/biblical-atlas/LearnDraftBanner"
import LearnNav from "../../../components/biblical-atlas/LearnNav"
import { learnGate } from "../../../lib/biblical-atlas/public-launch"
import { getChapterBySlug } from "../../../lib/biblical-atlas/registry"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const chapter = getChapterBySlug(slug)
  return { title: chapter ? chapter.title : "Chapter" }
}

/** Public-tree chapter page — same body as the editor tree, gated per surface. */
export default async function LearnChapterPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  await learnGate("chapters")
  const { slug } = await params
  const chapter = getChapterBySlug(slug)
  if (!chapter) {
    notFound()
  }

  return (
    <>
      <LearnNav />
      <div className="atlas-main">
        <LearnDraftBanner />
      </div>
      <ChapterPageBody chapter={chapter} linkBase="/learn" failClosedOnBlock />
      <footer className="atlas-footer">
        Soli Deo Gloria &mdash; To God Alone Be the Glory.
      </footer>
    </>
  )
}
