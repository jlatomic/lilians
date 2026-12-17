'use client'

import Link from 'next/link'
import { ShoppingCart } from 'lucide-react'
import { useCart } from './CartProvider'

const CartIndicator = () => {
  const { count } = useCart()
  return (
    <Link href="/productos/carrito" className="icono-cabecera" aria-label={`Carrito (${count} artículos)`}>
      <ShoppingCart size={20} strokeWidth={1.75} />
      <span>({count})</span>
    </Link>
  )
}

export default CartIndicator
