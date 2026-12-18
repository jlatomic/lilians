import type { Metadata } from 'next'
import { ShopHero } from '@/components/shop/ShopParts'
import CartView from '@/components/shop/CartView'
import { getSiteSettings } from '@/lib/site'

export const metadata: Metadata = { title: 'Carrito', robots: { index: false } }

const CarritoPage = async () => {
  const settings = await getSiteSettings()
  return (
    <>
      <ShopHero titulo="Cesta" imagen={settings.imagenTienda} />
      <div className="contenedor pb-20 pt-6">
        <CartView />
      </div>
    </>
  )
}

export default CarritoPage
