import Link from 'next/link'
import { mediaUrl, type MediaLike } from '@/lib/media'

export const ShopHero = ({ titulo, imagen }: { titulo: string; imagen: MediaLike }) => {
  const url = mediaUrl(imagen, 'large')
  return (
    <>
      <section
        className="hero-pagina"
        style={{
          backgroundImage: url
            ? `linear-gradient(rgba(21, 21, 21, 0.5), rgba(21, 21, 21, 0.5)), url('${url}')`
            : undefined,
        }}
      >
        <div className="contenedor w-full">
          <h1>
            <strong>{titulo}</strong>
          </h1>
        </div>
      </section>
      <div className="relative h-12 bg-white">
        <svg className="curva-inferior" viewBox="0 0 1440 48" preserveAspectRatio="none" aria-hidden>
          <path d="M0 0 C 480 48, 960 48, 1440 0 L 1440 48 L 0 48 Z" fill="#fef9fa" />
        </svg>
      </div>
    </>
  )
}

export const Breadcrumb = ({ items }: { items: { label: string; href?: string }[] }) => (
  <nav aria-label="Migas de pan" className="text-sm">
    <ol className="flex flex-wrap items-center gap-1">
      <li>
        <Link href="/productos">Tienda</Link>
      </li>
      {items.map((item, index) => (
        <li key={index} className="flex items-center gap-1">
          <span aria-hidden>/</span>
          {item.href ? <Link href={item.href}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}
        </li>
      ))}
    </ol>
  </nav>
)
