import type { Metadata } from 'next'
import Link from 'next/link'
import { getHomeContent, getSiteSettings } from '@/lib/site'
import { mediaAlt, mediaSize, mediaUrl } from '@/lib/media'
import HeroSlider, { type Slide } from '@/components/home/HeroSlider'

export const metadata: Metadata = {
  title: 'Lilian\'s Artesanía',
  description:
    'Más de 30 años de experiencia en la fabricación y venta de mantillas y velos de novia bordados a mano en seda natural por artesanos. Auténticas obras de arte para vestir en tu boda.',
}

const getHref = (enlace?: string | null) => {
  if (!enlace) return '/productos'
  return /^https?:\/\//.test(enlace) ? enlace : enlace.startsWith('/') ? enlace : `/${enlace}`
}

const HomePage = async () => {
  const [home, settings] = await Promise.all([getHomeContent(), getSiteSettings()])

  const slides: Slide[] = (home.galeria ?? [])
    .map((item): Slide | null => {
      const url = mediaUrl(item.image, 'slider')
      const full = mediaUrl(item.image, 'large')
      const size = mediaSize(item.image, 'slider')
      if (!url || !full) return null
      return {
        url,
        full,
        alt: item.alt || mediaAlt(item.image, settings.nombreSitio),
        href: item.enlace,
        width: size?.width,
        height: size?.height,
      }
    })
    .filter((slide): slide is Slide => slide !== null)

  return (
    <>
      <section className="relative bg-white pb-14 pt-4">
        <HeroSlider slides={slides} />
        <svg
          className="absolute bottom-0 left-0 h-14 w-full"
          viewBox="0 0 1440 56"
          preserveAspectRatio="none"
          aria-hidden
        >
          <path d="M0 56 C 420 -10, 1020 -10, 1440 56 Z" fill="#f6f2f3" />
        </svg>
      </section>

      <section className="bg-niebla pb-24 pt-8">
        <div className="contenedor">
          {home.titular && <h1>{home.titular}</h1>}
          {(home.tarjetas ?? []).length > 0 && (
            <div className="mt-16 grid gap-x-10 gap-y-12 md:grid-cols-2">
              {(home.tarjetas ?? []).map((card, index) => {
                const href = getHref(card.enlace)
                const url = mediaUrl(card.image, 'card')
                const size = mediaSize(card.image, 'card')
                const alt = card.alt || mediaAlt(card.image, card.titulo)
                const external = /^https?:\/\//.test(href)
                const LinkComponent = external ? 'a' : Link
                return (
                  <div key={index} className="flex flex-col md:items-center">
                    <LinkComponent
                      href={href}
                      className="btn btn-tan order-1 self-start md:order-2 md:mt-4 md:self-auto"
                    >
                      {card.titulo}
                    </LinkComponent>
                    <LinkComponent href={href} className="order-2 mt-4 block w-full md:order-1 md:mt-0" aria-label={card.titulo}>
                      {url && (
                        <img
                          src={url}
                          alt={alt}
                          width={size?.width ?? 800}
                          height={size?.height ?? 600}
                          loading="lazy"
                          className="aspect-[4/3] w-full object-cover"
                        />
                      )}
                    </LinkComponent>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </section>
    </>
  )
}

export default HomePage
