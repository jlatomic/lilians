import type { ComponentProps } from 'react'
import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Config } from '@/payload-types'
import { isMedia, mediaUrl } from '@/lib/media'
import { withBasePath } from '@/lib/base'
import Gallery, { type GalleryImage } from '@/components/gallery/Gallery'
import RegistroForm from '@/components/forms/RegistroForm'

type PageBlocksProps = {
  bloques: NonNullable<Config['collections']['paginas']['bloques']>
}

const getHref = (enlace?: string | null) => (/^https?:\/\//.test(enlace ?? '') ? (enlace as string) : (enlace ?? '/'))

const Curva = ({ color = '#fef9fa' }: { color?: string }) => (
  <svg className="curva-inferior" viewBox="0 0 1440 56" preserveAspectRatio="none" aria-hidden>
    <path d="M0 56 C 420 -10, 1020 -10, 1440 56 Z" fill={color} />
  </svg>
)

const RichTextBlock = ({ data, className = '' }: { data: unknown; className?: string }) =>
  data ? <RichText data={data as ComponentProps<typeof RichText>['data']} className={`texto-rico ${className}`} /> : null

const Hero = ({ block }: { block: Extract<PageBlocksProps['bloques'][number], { blockType: 'hero' }> }) => {
  const image = mediaUrl(block.image, 'large')
  const overlay =
    block.estilo === 'banda' ? 'rgba(87, 69, 51, 0.4)' : block.estilo === 'centrado' ? 'rgba(21, 21, 21, 0.5)' : 'none'
  const background = image
    ? `${overlay !== 'none' ? `linear-gradient(${overlay}, ${overlay}), ` : ''}url('${image}')`
    : undefined

  return (
    <section
      className={`hero-pagina${block.estilo === 'banda' ? ' bg-boton' : ''}${block.curvaInferior ? ' pb-14' : ''}`}
      style={{ backgroundImage: background }}
    >
      <div className="contenedor w-full">
        {block.estilo === 'tarjeta' ? (
          <div className="hero-tarjeta">
            <h1>
              <strong>{block.texto}</strong>
            </h1>
            {block.entradilla && <p className="mt-4">{block.entradilla}</p>}
          </div>
        ) : (
          <h1>
            <strong>{block.texto}</strong>
          </h1>
        )}
      </div>
      {block.curvaInferior && <Curva />}
    </section>
  )
}

const Titulo = ({ block }: { block: Extract<PageBlocksProps['bloques'][number], { blockType: 'titulo' }> }) => {
  const Tag = block.nivel
  return (
    <div className="contenedor pt-12">
      <Tag id={block.ancla || undefined} className={block.fuente === 'serif' ? 'titulo-serif' : undefined}>
        {block.texto}
      </Tag>
    </div>
  )
}

const DosColumnas = ({ block }: { block: Extract<PageBlocksProps['bloques'][number], { blockType: 'dosColumnas' }> }) => {
  const image = mediaUrl(block.image, 'large')
  return (
    <section
      className="dos-columnas"
      style={{ backgroundColor: block.fondo || '#e9e3dd', backgroundImage: image ? `url('${image}')` : undefined }}
    >
      {image && (
        <img src={mediaUrl(block.image, 'gallery') ?? image} alt={block.alt ?? ''} className="dos-columnas-imagen" />
      )}
      <div className="contenedor">
        <div className="dos-columnas-texto">
          {block.titulo && <h2 className={block.fuente === 'serif' ? 'titulo-serif' : undefined}>{block.titulo}</h2>}
          <RichTextBlock data={block.contenido} />
        </div>
      </div>
    </section>
  )
}

const Galeria = ({ block }: { block: Extract<PageBlocksProps['bloques'][number], { blockType: 'galeria' }> }) => {
  const images: GalleryImage[] = []
  for (const item of block.imagenes) {
    const url = mediaUrl(item.image, 'gallery')
    const full = mediaUrl(item.image, 'large')
    if (!url || !full) continue
    images.push({ url, full, alt: item.alt || (isMedia(item.image) ? item.image.alt : ''), pie: item.pie ?? undefined })
  }
  return (
    <div className="contenedor pb-16 pt-8">
      <Gallery images={images} perView={Number(block.porVista ?? '3')} />
    </div>
  )
}

const Imagen = ({ block }: { block: Extract<PageBlocksProps['bloques'][number], { blockType: 'imagen' }> }) => {
  const url = mediaUrl(block.image, 'gallery')
  if (!url) return null
  const external = /^https?:\/\//.test(block.enlace ?? '')
  const rawHref = getHref(block.enlace)
  const href = external ? rawHref : withBasePath(rawHref.startsWith('/') ? rawHref : `/${rawHref}`)
  return (
    <div className="contenedor pb-16">
      {external || block.nuevaPestana ? (
        <a href={href} target="_blank" rel="noopener noreferrer">
          <img src={url} alt={block.alt ?? ''} loading="lazy" className="mx-auto max-h-[520px] w-auto object-contain" />
        </a>
      ) : (
        <a href={href}>
          <img src={url} alt={block.alt ?? ''} loading="lazy" className="mx-auto max-h-[520px] w-auto object-contain" />
        </a>
      )}
    </div>
  )
}

const Formulario = ({ block }: { block: Extract<PageBlocksProps['bloques'][number], { blockType: 'formulario' }> }) => {
  return (
    <section className="pb-20 pt-12">
      <div className="contenedor grid gap-10 md:grid-cols-2 md:gap-12">
        <RegistroForm tipo={block.tipo} textoLegal={block.textoLegal} />
        <div className="md:pt-2">
          {block.tituloLateral && <h2 className="titulo-serif">{block.tituloLateral}</h2>}
          <RichTextBlock data={block.textoLateral} className="mt-4" />
        </div>
      </div>
    </section>
  )
}

const Texto = ({ block }: { block: Extract<PageBlocksProps['bloques'][number], { blockType: 'texto' }> }) => (
  <section className="pb-16 pt-8">
    <div className="contenedor">
      <RichTextBlock data={block.contenido} />
    </div>
  </section>
)

const PageBlocks = ({ bloques }: PageBlocksProps) => (
  <>
    {(bloques ?? []).map((block) => {
      switch (block.blockType) {
        case 'hero':
          return <Hero key={block.id} block={block} />
        case 'titulo':
          return <Titulo key={block.id} block={block} />
        case 'texto':
          return <Texto key={block.id} block={block} />
        case 'dosColumnas':
          return <DosColumnas key={block.id} block={block} />
        case 'galeria':
          return <Galeria key={block.id} block={block} />
        case 'imagen':
          return <Imagen key={block.id} block={block} />
        case 'formulario':
          return <Formulario key={block.id} block={block} />
        default:
          return null
      }
    })}
  </>
)

export default PageBlocks
