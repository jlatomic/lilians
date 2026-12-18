'use client'

import Link from 'next/link'
import { Check } from 'lucide-react'
import { useState } from 'react'
import { useCart } from '@/components/layout/CartProvider'
import {
  discountPercent,
  finalPrice,
  formatPrice,
  getProductPath,
  hasOferta,
  isAgotado,
  parseOptions,
  productCardImage,
  type ProductLike,
  type ProductOption,
} from '@/lib/shop'

type BuyPanelProps = { product: ProductLike }

const BuyPanel = ({ product }: BuyPanelProps) => {
  const { add } = useCart()
  const opciones = parseOptions(product)
  const [seleccion, setSeleccion] = useState<number[]>(opciones.map(() => 0))
  const [added, setAdded] = useState(false)
  const agotado = isAgotado(product)
  const base = finalPrice(product)
  const suplemento = opciones.reduce(
    (sum, opcion, index) => sum + (opcion.valores[seleccion[index]]?.modificador ?? 0),
    0,
  )
  const precio = Math.max(0, base + suplemento)
  const iva = precio - precio / 1.21
  const detalle = opciones.map((opcion, index) => `${opcion.nombre}: ${opcion.valores[seleccion[index]]?.nombre ?? ''}`).join(', ')
  const imagen = productCardImage(product)

  const onAdd = () => {
    add(
      {
        productoId: product.id,
        nombre: product.nombre,
        href: getProductPath(product),
        imagen: imagen?.url ?? null,
        precio,
        detalle,
        seleccion,
      },
      1,
    )
    setAdded(true)
  }

  const elegir = (index: number, value: number) => {
    setSeleccion((current) => current.map((item, i) => (i === index ? value : item)))
    setAdded(false)
  }

  return (
    <div className="mt-4">
      <p className="text-[26px] leading-tight text-marca" aria-live="polite">
        {formatPrice(precio)}
      </p>
      {hasOferta(product) && (
        <p className="mt-1 text-sm">
          <span className="badge-oferta badge-inline">EN OFERTA</span>{' '}
          <span className="text-[#c10001] line-through">{formatPrice(product.precio)}</span>{' '}
          <span className="text-[#c10001]">Ahora {discountPercent(product)}%</span>
        </p>
      )}
      <p className="mt-1 text-xs text-neutral-600">Precio incluido IVA (21%): {formatPrice(iva)}</p>

      {agotado && <p className="mt-4 text-sm text-[#c10001]">Producto agotado. Consúltenos para conocer la próxima disponibilidad.</p>}

      {opciones.length > 0 && (
        <fieldset className="mt-5 space-y-4" disabled={agotado}>
          <legend className="sr-only">Opciones</legend>
          {opciones.map((opcion: ProductOption, index: number) => (
            <div key={opcion.nombre}>
              <p className="mb-1 font-medium text-tinta">{opcion.nombre}:</p>
              <div className="flex flex-wrap gap-2">
                {opcion.valores.map((valor, valueIndex) => {
                  const id = `${product.id}-${index}-${valueIndex}`
                  return (
                    <label
                      key={id}
                      htmlFor={id}
                      className={`cursor-pointer border px-3 py-1.5 text-sm ${
                        seleccion[index] === valueIndex ? 'border-boton bg-boton text-fondo' : 'border-linea bg-white text-tinta'
                      }`}
                    >
                      <input id={id} type="radio" name={`opcion-${index}`} className="sr-only" checked={seleccion[index] === valueIndex} onChange={() => elegir(index, valueIndex)} />
                      {valor.nombre}
                      {valor.modificador !== 0 && (
                        <span className="ml-1 opacity-80">
                          ({valor.modificador > 0 ? '+' : '−'}
                          {formatPrice(Math.abs(valor.modificador))})
                        </span>
                      )}
                    </label>
                  )
                })}
              </div>
            </div>
          ))}
        </fieldset>
      )}

      {product.controlStock && (
        <p className="mt-4 text-sm">
          {agotado ? (
            <span className="text-[#c10001]">Agotado</span>
          ) : (
            <>En existencia: <strong>{product.stock}</strong> disponibles</>
          )}
        </p>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-4">
        <button type="button" onClick={onAdd} disabled={agotado || added} className="btn btn-oscuro px-6 py-2.5">
          {added ? (
            <>
              <Check size={18} /> Añadido a la cesta
            </>
          ) : (
            'Añadir a la cesta'
          )}
        </button>
        {added && (
          <Link href="/productos/carrito" className="underline underline-offset-2">
            Ver carrito
          </Link>
        )}
      </div>
      {!added && (
        <p className="mt-3 text-sm text-neutral-600">
          ¿Prefiere comprar de otra forma? Escríbanos por WhatsApp o correo desde el pie de página.
        </p>
      )}
    </div>
  )
}

export default BuyPanel
