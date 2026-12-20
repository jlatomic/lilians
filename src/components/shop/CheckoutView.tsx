'use client'

import Link from 'next/link'
import { useState, type FormEvent } from 'react'
import { useCart } from '@/components/layout/CartProvider'
import { formatPrice } from '@/lib/shop'
import { withBasePath } from '@/lib/base'

type Values = Record<string, string>

const CheckoutView = () => {
  const { items, loaded, total, clear } = useCart()
  const [values] = useState<Values>({ pais: 'España' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'ok' | 'error'>('idle')
  const [numero, setNumero] = useState('')

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget).entries()) as Record<string, string>
    const next: Record<string, string> = {}
    if (!data.nombre?.trim()) next.nombre = 'Este campo es obligatorio'
    if (!data.email?.trim()) next.email = 'Este campo es obligatorio'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) next.email = 'Introduzca una dirección de correo válida'
    setErrors(next)
    if (Object.keys(next).length) return
    setStatus('sending')
    try {
      const res = await fetch(withBasePath('/api/pedidos'), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          nombre: data.nombre,
          email: data.email,
          telefono: data.telefono ?? '',
          direccion: {
            calle: data.calle ?? '',
            codigoPostal: data.codigoPostal ?? '',
            poblacion: data.poblacion ?? '',
            provincia: data.provincia ?? '',
            pais: data.pais ?? 'España',
          },
          comentarios: data.comentarios ?? '',
          sitio: data.sitio ?? '',
          articulos: items.map((item) => ({ productoId: item.productoId, cantidad: item.cantidad, seleccion: item.seleccion ?? [] })),
        }),
      })
      const json = (await res.json().catch(() => ({}))) as { numero?: string; error?: string }
      if (!res.ok) throw new Error(json.error ?? `HTTP ${res.status}`)
      setNumero(json.numero ?? '')
      clear()
      setStatus('ok')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (error) {
      setStatus('error')
      setErrors({ formulario: error instanceof Error ? error.message : 'No se pudo enviar el pedido' })
    }
  }

  if (!loaded) return <p className="py-10 text-center text-sm">Cargando…</p>

  if (status === 'ok') {
    return (
      <div className="mx-auto max-w-xl py-10 text-center">
        <h2 className="text-2xl text-tinta">¡Gracias por su pedido!</h2>
        <p className="mt-3">
          Hemos recibido su solicitud con el número <strong>{numero}</strong>. Nos pondremos en contacto para confirmar la
          disponibilidad, los gastos de envío y la forma de pago.
        </p>
        <Link href="/productos" className="btn btn-oscuro mt-6">
          Seguir comprando
        </Link>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl py-10 text-center">
        <h2 className="text-2xl text-tinta">No hay artículos en el carrito</h2>
        <Link href="/productos" className="btn btn-oscuro mt-6">
          Ir a la tienda
        </Link>
      </div>
    )
  }

  const field = (name: string, label: string, required?: boolean) => (
    <div>
      <label htmlFor={`pedido-${name}`} className="campo">
        {label}
        {required && <span className="campo-obligatorio">*</span>}
      </label>
      <input
        id={`pedido-${name}`}
        name={name}
        defaultValue={values[name]}
        aria-invalid={Boolean(errors[name]) || undefined}
        aria-describedby={errors[name] ? `pedido-${name}-error` : undefined}
        className="campo-input"
      />
      {errors[name] && (
        <span id={`pedido-${name}-error`} className="campo-error" role="alert">
          {errors[name]}
        </span>
      )}
    </div>
  )

  return (
    <form onSubmit={onSubmit} noValidate aria-label="Datos del pedido" className="grid gap-10 md:grid-cols-[1fr_320px]">
      <div className="order-2 grid gap-x-6 sm:grid-cols-2 md:order-1">
        {field('nombre', 'Nombre', true)}
        {field('email', 'e-Mail', true)}
        {field('telefono', 'Teléfono')}
        {field('calle', 'Dirección')}
        {field('codigoPostal', 'Código Postal')}
        {field('poblacion', 'Población')}
        {field('provincia', 'Provincia')}
        {field('pais', 'País')}
        <div className="sm:col-span-2">
          <label htmlFor="pedido-comentarios" className="campo">
            Comentarios
          </label>
          <textarea id="pedido-comentarios" name="comentarios" rows={3} className="campo-input" />
        </div>
        <input type="text" name="sitio" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <p className="text-sm sm:col-span-2">* Indica los campos obligatorios</p>
        {errors.formulario && (
          <p role="alert" className="text-sm text-red-800 sm:col-span-2">
            {errors.formulario}. Inténtelo de nuevo o escríbanos a info@lilians.es.
          </p>
        )}
      </div>

      <aside className="order-1 self-start border border-linea bg-white p-5 md:order-2">
        <h2 className="text-xl text-tinta">Su pedido</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {items.map((item) => (
            <li key={`${item.productoId}|${item.detalle}`} className="flex justify-between gap-3">
              <span>
                {item.cantidad} × {item.nombre}
                {item.detalle && <span className="block text-xs text-neutral-600">{item.detalle}</span>}
              </span>
              <span className="whitespace-nowrap">{formatPrice(item.precio * item.cantidad)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 flex justify-between border-t border-linea pt-3 text-base font-medium">
          <span>Total</span>
          <span>{formatPrice(total)}</span>
        </p>
        <button type="submit" className="btn btn-oscuro mt-4 w-full" disabled={status === 'sending'}>
          {status === 'sending' ? 'Enviando…' : 'Solicitar pedido'}
        </button>
        <Link href="/productos/carrito" className="mt-2 block text-center text-sm underline">
          Volver a la cesta
        </Link>
      </aside>
    </form>
  )
}

export default CheckoutView
