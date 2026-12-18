import Link from 'next/link'
import { Search, User } from 'lucide-react'
import { mediaAlt, mediaUrl } from '@/lib/media'
import { withBasePath } from '@/lib/base'
import { getNavTree } from '@/lib/navigation'
import { getSiteSettings } from '@/lib/site'
import CartIndicator from './CartIndicator'
import MobileMenu from './MobileMenu'
import NavLinks from './NavLinks'

const SearchForm = () => (
  <form className="buscador" action={withBasePath('/productos/buscar')} role="search">
    <input type="search" name="q" placeholder="Buscar productos" aria-label="Buscar productos" />
    <button type="submit" aria-label="Buscar">
      <Search size={20} strokeWidth={1.75} />
    </button>
  </form>
)

const Header = async () => {
  const [{ items }, settings] = await Promise.all([getNavTree(), getSiteSettings()])
  const logoUrl = mediaUrl(settings.logotipo)
  const logoAlt = mediaAlt(settings.logotipo, settings.nombreSitio)
  const showAccount = Boolean(settings.mostrarCuenta && settings.urlCuenta)
  const showSearch = settings.mostrarBuscador !== false

  return (
    <header className="cabecera">
      <div className="cabecera-logo">
        <Link href="/" aria-label={settings.nombreSitio}>
          {logoUrl ? <img src={logoUrl} alt={logoAlt} width={911} height={402} /> : settings.nombreSitio}
        </Link>
      </div>

      <MobileMenu
        items={items}
        logoUrl={logoUrl}
        siteName={settings.nombreSitio}
        showAccount={showAccount}
        accountUrl={settings.urlCuenta}
      />

      <div className="cabecera-movil">
        <CartIndicator />
        {showSearch && (
          <Link href="/productos/buscar" className="icono-cabecera" aria-label="Buscar productos">
            <Search size={20} strokeWidth={1.75} />
          </Link>
        )}
        {showAccount && (
          <Link href={settings.urlCuenta as string} className="icono-cabecera" aria-label="Mi cuenta">
            <User size={20} strokeWidth={1.75} />
          </Link>
        )}
      </div>

      <div className="cabecera-barra cabecera-escritorio">
        <NavLinks items={items} />
        <CartIndicator />
        {showSearch && <SearchForm />}
        {showAccount && (
          <Link href={settings.urlCuenta as string} className="icono-cabecera" aria-label="Mi cuenta">
            <User size={20} strokeWidth={1.75} />
          </Link>
        )}
      </div>
    </header>
  )
}

export default Header
