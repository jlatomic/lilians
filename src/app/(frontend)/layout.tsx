import type { Metadata } from 'next'
import './globals.css'
import { getSiteSettings } from '@/lib/site'
import { mediaUrl } from '@/lib/media'
import { withBasePath } from '@/lib/base'
import { CartProvider } from '@/components/layout/CartProvider'
import CookieConsent from '@/components/layout/CookieConsent'
import Footer from '@/components/layout/Footer'
import Header from '@/components/layout/Header'

export const dynamic = 'force-dynamic'

const DEFAULT_DESCRIPTION =
  'Más de 30 años de experiencia en la fabricación y venta de mantillas y velos de novia bordados a mano en seda natural por artesanos. Auténticas obras de arte para vestir en tu boda.'

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  const serverURL = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3100'
  return {
    metadataBase: new URL(serverURL),
    title: {
      default: `${settings.nombreSitio} | Mantillas y velos de novia bordados a mano`,
      template: `%s | ${settings.nombreSitio}`,
    },
    description: settings.descripcionSeo || DEFAULT_DESCRIPTION,
    icons: {
      icon: [
        { url: withBasePath('/favicon.ico'), sizes: 'any' },
        { url: withBasePath('/icon-192.png'), sizes: '192x192', type: 'image/png' },
      ],
      apple: withBasePath('/apple-touch-icon.png'),
    },
    robots: { index: true, follow: true, 'max-image-preview': 'large' },
    openGraph: {
      type: 'website',
      siteName: settings.nombreSitio,
      locale: 'es_ES',
    },
  }
}

const buildLocalBusiness = (settings: Awaited<ReturnType<typeof getSiteSettings>>) => {
  const hasAddress = Object.values(settings.direccion ?? {}).some(Boolean)
  const days = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
  const horario = (settings.horario ?? '').split(/\s*[,;]\s*|\s{2,}/).filter(Boolean)
  const graph: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: settings.nombreSitio,
    url: process.env.NEXT_PUBLIC_SERVER_URL || undefined,
    email: settings.email || undefined,
    telephone: settings.whatsapp || undefined,
    image: mediaUrl(settings.logotipo, 'large') || undefined,
    founder: 'Pedro Fernandez',
  }
  if (hasAddress) {
    graph.address = {
      '@type': 'PostalAddress',
      streetAddress: settings.direccion?.calle || undefined,
      addressLocality: settings.direccion?.poblacion || undefined,
      addressRegion: settings.direccion?.provincia || undefined,
      postalCode: settings.direccion?.codigoPostal || undefined,
      addressCountry: settings.direccion?.pais || undefined,
    }
  }
  if (typeof settings.latitud === 'number' && typeof settings.longitud === 'number') {
    graph.latitude = settings.latitud
    graph.longitude = settings.longitud
  }
  if (horario.length) {
    graph.openingHours = horario.map((value, index) => `${days[index] ?? 'Mo'} ${value}`.trim())
  }
  return graph
}

const RootLayout = async ({ children }: { children: React.ReactNode }) => {
  const settings = await getSiteSettings()
  const jsonLd = buildLocalBusiness(settings)

  return (
    <html lang="es">
      <body>
        <CartProvider>
          <Header />
          <main>{children}</main>
          <Footer />
          <CookieConsent
            enabled={settings.mostrarBannerCookies !== false}
            text={settings.textoBannerCookies}
            services={(settings.servicios ?? []).map((service) => ({
              id: service.identificador,
              nombre: service.nombre,
              descripcion: service.descripcion,
            }))}
          />
        </CartProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
      </body>
    </html>
  )
}

export default RootLayout
