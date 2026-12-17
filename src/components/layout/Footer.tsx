import Link from 'next/link'
import { getNavTree } from '@/lib/navigation'
import { getSiteSettings } from '@/lib/site'
import { mediaUrl } from '@/lib/media'
import MobileMenu from './MobileMenu'
import NavLinks from './NavLinks'

const EMAIL_SPLIT = /([\w.+-]+@[\w-]+\.[\w.-]+)/g
const EMAIL_TEST = /^[\w.+-]+@[\w-]+\.[\w.-]+$/

const withEmailLinks = (text: string) =>
  text.split(EMAIL_SPLIT).map((part, index) =>
    EMAIL_TEST.test(part) ? (
      <a key={index} href={`mailto:${part}`}>
        {part}
      </a>
    ) : (
      part
    ),
  )

const Footer = async () => {
  const [{ items }, settings] = await Promise.all([getNavTree(), getSiteSettings()])
  const logoUrl = mediaUrl(settings.logotipo)
  const showAccount = Boolean(settings.mostrarCuenta && settings.urlCuenta)

  const columns = [settings.pieTexto1 ?? '', settings.pieTexto2 ?? '']
    .flatMap((text) => text.split(/\s{3,}/))
    .map((text) => text.trim())
    .filter(Boolean)

  return (
    <footer className="pie">
      <MobileMenu
        items={items}
        logoUrl={logoUrl}
        siteName={settings.nombreSitio}
        showAccount={showAccount}
        accountUrl={settings.urlCuenta}
      />
      <div className="pie-navegacion">
        <NavLinks items={items} label="Menú del pie" />
      </div>
      <div className="pie-texto">
        {columns.map((column, index) => (
          <span key={index}>{withEmailLinks(column)}</span>
        ))}
        {settings.email && !columns.some((column) => column.includes(settings.email as string)) && (
          <span>
            eMail: <a href={`mailto:${settings.email}`}>{settings.email}</a>
          </span>
        )}
      </div>
    </footer>
  )
}

export default Footer
