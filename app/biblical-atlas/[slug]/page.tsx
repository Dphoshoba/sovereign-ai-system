import { notFound } from "next/navigation"
import AtlasNav from "../../../components/biblical-atlas/AtlasNav"
import ChapterPageBody from "../../../components/biblical-atlas/ChapterPageBody"
import { getChapterBySlug } from "../../../lib/biblical-atlas/registry"

export default async function AtlasChapterPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const chapter = getChapterBySlug(slug)
  if (!chapter) {
    notFound()
  }

  // Fail-closed: the guard inside ChapterPageBody decides whether teaching
  // content renders as publicly available; blocked chapters render inside the
  // editor-only layout with an explicit draft banner (public /learn tree
  // passes failClosedOnBlock and 404s instead).
  return (
    <>
      <AtlasNav />
      <ChapterPageBody chapter={chapter} />
      <footer className="atlas-footer">
        Soli Deo Gloria &mdash; To God Alone Be the Glory.
      </footer>
    </>
  )
}
