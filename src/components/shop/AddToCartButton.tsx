'use client'

import Link from 'next/link'
import { Check, ShoppingCart } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useCart } from '@/components/layout/CartProvider'
import { finalPrice, isAgotado, parseOptions, productCardImage, type ProductLike } from '@/lib/shop'

type AddToCartButtonProps = {
  product: ProductLike
  className?: string
}

const AddToCartButton = ({ product, className = '' }: AddToCartButtonProps) => {
  const { add } = useCart()
  const [added, setAdded] = useState(false)

  useEffect(() => {
    const timer = added ? window.setTimeout(() => setAdded(false), 1800) : undefined
    return () => {
      if (timer) window.clearTimeout(timer)
    }
  }, [added])

  const href = `/productos/${product.slug}-p${product.idExterno}`

  if (parseOptions(product).length > 0 || isAgotado(product)) {
    return (
      <Link href={href} className={`btn btn-borde mt-2 w-full py-1.5 text-sm ${className}`}>
        {isAgotado(product) ? 'Agotado' : 'Elegir opciones'}
      </Link>
    )
  }

  const onAdd = () => {
    const image = productCardImage(product)
    add({
      productoId: product.id,
      nombre: product.nombre,
      href,
      imagen: image?.url ?? null,
      precio: finalPrice(product),
      detalle: '',
    })
    setAdded(true)
  }

  return (
    <button
      type="button"
      onClick={onAdd}
      aria-live="polite"
      className={`btn btn-borde mt-2 w-full py-1.5 text-sm ${className}`}
    >
      {added ? (
        <>
          <Check size={16} /> Añadido
        </>
      ) : (
        <>
          <ShoppingCart size={16} /> Añadir a la cesta
        </>
      )}
    </button>
  )
}

export default AddToCartButton
