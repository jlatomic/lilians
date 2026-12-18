import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import PageBlocks from '@/components/pages/PageBlocks'
import { getPageByPath } from '@/lib/site'

type Props = { params: Promise<{ slug: string[] }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const page = await getPageByPath(slug)
  if (!page) return {}
  return { title: page.seoTitle || page.titulo, description: page.seoDescription || undefined }
}

const Pagina = async ({ params }: Props) => {
  const { slug } = await params
  const page = await getPageByPath(slug)
  if (!page) notFound()
  return <PageBlocks bloques={page.bloques ?? []} />
}

export default Pagina
