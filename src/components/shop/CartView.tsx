'use client'

import Link from 'next/link'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { useCart } from '@/components/layout/CartProvider'
import { formatPrice } from '@/lib/shop'

const CartView = () => {
  const { items, loaded, count, total, setQuantity, remove, clear } = useCart()

  if (!loaded) return <p className="py-10 text-center text-sm">Cargando el carrito…</p>

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl py-10 text-center">
        <h2 className="text-2xl text-tinta">Su carrito está vacío</h2>
        <p className="mt-3">Visite la tienda para añadir mantillas y velos.</p>
        <Link href="/productos" className="btn btn-oscuro mt-6">
          Ir a la tienda
        </Link>
      </div>
    )
  }

  return (
    <div className="grid gap-10 md:grid-cols-[1fr_320px]">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-linea text-left text-xs uppercase tracking-wide text-neutral-500">
            <th scope="col" className="py-2">Producto</th>
            <th scope="col" className="py-2">Precio</th>
            <th scope="col" className="py-2">Cantidad</th>
            <th scope="col" className="py-2 text-right">Total</th>
            <th scope="col" className="py-2"><span className="sr-only">Eliminar</span></th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={`${item.productoId}|${item.detalle}`} className="align-middle border-b border-linea">
              <td className="py-3">
                <div className="flex items-center gap-4">
                  {item.imagen && <img src={item.imagen} alt="" width={80} height={60} className="h-16 w-20 object-cover" />}
                  <div>
                    <Link href={item.href} className="text-tinta hover:text-menu">
                      {item.nombre}
                    </Link>
                    {item.detalle && <p className="text-xs text-neutral-600">{item.detalle}</p>}
                  </div>
                </div>
              </td>
              <td className="py-3">{formatPrice(item.precio)}</td>
              <td className="py-3">
                <div className="inline-flex items-center border border-linea bg-white">
                  <button type="button" aria-label="Reducir cantidad" className="px-2 py-1" onClick={() => setQuantity(item.productoId, item.detalle, item.cantidad - 1)}>
                    <Minus size={14} />
                  </button>
                  <span aria-live="polite" className="min-w-6 text-center">{item.cantidad}</span>
                  <button type="button" aria-label="Aumentar cantidad" className="px-2 py-1" onClick={() => setQuantity(item.productoId, item.detalle, item.cantidad + 1)}>
                    <Plus size={14} />
                  </button>
                </div>
              </td>
              <td className="py-3 text-right">{formatPrice(item.precio * item.cantidad)}</td>
              <td className="py-3 text-right">
                <button type="button" aria-label={`Eliminar ${item.nombre}`} className="inline-flex p-1 text-neutral-500 hover:text-[#c10001]" onClick={() => remove(item.productoId, item.detalle)}>
                  <Trash2 size={16} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <aside className="self-start border border-linea bg-white p-5">
        <h2 className="text-xl text-tinta">Resumen</h2>
        <p className="mt-3 flex justify-between text-sm">
          <span>Artículos ({count})</span>
          <span>{formatPrice(total)}</span>
        </p>
        <p className="mt-1 flex justify-between text-sm">
          <span>Gastos de envío</span>
          <span>A confirmar</span>
        </p>
        <p className="mt-3 flex justify-between border-t border-linea pt-3 text-base font-medium">
          <span>Total</span>
          <span>{formatPrice(total)}</span>
        </p>
        <p className="mt-2 text-xs text-neutral-600">
          El pedido es una solicitud: confirmaremos disponibilidad, gastos de envío y forma de pago por correo o WhatsApp.
        </p>
        <Link href="/productos/pedido" className="btn btn-oscuro mt-4 w-full">
          Tramitar pedido
        </Link>
        <button type="button" className="btn btn-fantasma mt-2 w-full" onClick={clear}>
          Vaciar carrito
        </button>
      </aside>
    </div>
  )
}

export default CartView
