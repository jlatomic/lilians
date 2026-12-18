import type { Metadata } from 'next'
import { ShopHero } from '@/components/shop/ShopParts'
import CheckoutView from '@/components/shop/CheckoutView'
import { getSiteSettings } from '@/lib/site'

export const metadata: Metadata = { title: 'Tramitar pedido', robots: { index: false } }

const PedidoPage = async () => {
  const settings = await getSiteSettings()
  return (
    <>
      <ShopHero titulo="Tramitar pedido" imagen={settings.imagenTienda} />
      <div className="contenedor pb-20 pt-6">
        <CheckoutView />
      </div>
    </>
  )
}

export default PedidoPage
