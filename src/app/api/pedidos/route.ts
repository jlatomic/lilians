import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'
import { escapeHtml, notificationRecipient, sendNotification } from '@/lib/email'
import { getPayloadClient } from '@/lib/payload'
import { finalPrice, formatPrice, parseOptions } from '@/lib/shop'

const texto = z.string().trim().max(300)
const opcional = z.string().trim().max(600).optional().default('')

const schema = z.object({
  nombre: texto.min(1),
  email: z.email().max(200),
  telefono: opcional,
  direccion: z
    .object({
      calle: opcional,
      codigoPostal: opcional,
      poblacion: opcional,
      provincia: opcional,
      pais: opcional,
    })
    .optional(),
  comentarios: z.string().trim().max(3000).optional().default(''),
  sitio: z.string().max(0).optional().default(''),
  articulos: z
    .array(
      z.object({
        productoId: z.number().int().positive(),
        cantidad: z.number().int().min(1).max(999),
        seleccion: z.array(z.number().int().min(0)).max(20).optional().default([]),
      }),
    )
    .min(1)
    .max(100),
})

const LIMITE = 10
const VENTANA = 10 * 60 * 1000
const intentos = new Map<string, number[]>()

const permitir = (ip: string) => {
  const ahora = Date.now()
  if (intentos.size > 5000) {
    for (const [clave, fechas] of intentos) {
      if (!fechas.some((fecha) => ahora - fecha < VENTANA)) intentos.delete(clave)
    }
  }
  const recientes = (intentos.get(ip) ?? []).filter((fecha) => ahora - fecha < VENTANA)
  if (recientes.length >= LIMITE) return false
  recientes.push(ahora)
  intentos.set(ip, recientes)
  return true
}

export const POST = async (request: NextRequest) => {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'Solicitud no válida' }, { status: 400 })
  }
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ ok: false, error: 'Datos no válidos' }, { status: 400 })
  const data = parsed.data
  if (data.sitio) return NextResponse.json({ ok: true, numero: 'gracias' })

  const ip = (
    request.headers.get('x-forwarded-for')?.split(',')[0] ??
    request.headers.get('x-real-ip') ??
    'local'
  ).trim()
  if (!permitir(ip)) return NextResponse.json({ ok: false, error: 'Demasiados intentos' }, { status: 429 })

  try {
    const payload = await getPayloadClient()
    const articulos = []
    let total = 0

    for (const item of data.articulos) {
      const producto = await payload
        .findByID({
          collection: 'productos',
          id: item.productoId,
          depth: 0,
          overrideAccess: false,
        })
        .catch(() => null)
      if (!producto) {
        return NextResponse.json({ ok: false, error: 'Uno de los productos ya no está disponible' }, { status: 400 })
      }
      const precioBase = finalPrice(producto)
      const opciones = parseOptions(producto)
      if (item.seleccion.some((indice, posicion) => indice >= (opciones[posicion]?.valores.length ?? 0))) {
        return NextResponse.json({ ok: false, error: `Opción no válida para ${producto.nombre}` }, { status: 400 })
      }
      const suplemento = opciones.reduce(
        (sum, opcion, index) => sum + (opcion.valores[item.seleccion[index] ?? 0]?.modificador ?? 0),
        0,
      )
      const precio = Math.max(0, precioBase + suplemento)
      const detalle = opciones
        .map((opcion, index) => `${opcion.nombre}: ${opcion.valores[item.seleccion[index] ?? 0]?.nombre ?? ''}`)
        .join(', ')
      if (producto.controlStock && (producto.stock ?? 0) < item.cantidad) {
        return NextResponse.json(
          { ok: false, error: `No hay stock suficiente de ${producto.nombre}` },
          { status: 409 },
        )
      }
      articulos.push({
        producto: producto.id,
        nombre: producto.nombre,
        detalle,
        cantidad: item.cantidad,
        precio,
      })
      total += precio * item.cantidad
    }

    const pedido = await payload.create({
      collection: 'pedidos',
      data: {
        nombre: data.nombre,
        email: data.email,
        telefono: data.telefono,
        direccion: data.direccion,
        comentarios: data.comentarios,
        articulos,
        total: Math.round(total * 100) / 100,
        estado: 'nuevo',
      },
    })

    const destino = notificationRecipient()
    if (destino) {
      const filas = articulos
        .map(
          (item) =>
            `<tr><td style="padding:4px 8px">${escapeHtml(item.cantidad)} × ${escapeHtml(item.nombre)}${
              item.detalle ? `<br/><span style="color:#666;font-size:12px">${escapeHtml(item.detalle)}</span>` : ''
            }</td><td style="padding:4px 8px;text-align:right">${formatPrice(item.precio * item.cantidad)}</td></tr>`,
        )
        .join('')
      const contacto = [
        ['Nombre', data.nombre],
        ['e-Mail', data.email],
        ['Teléfono', data.telefono],
        ['Dirección', [data.direccion?.calle, data.direccion?.codigoPostal, data.direccion?.poblacion, data.direccion?.provincia, data.direccion?.pais].filter(Boolean).join(', ')],
        ['Comentarios', data.comentarios],
      ]
        .filter(([, value]) => value)
        .map(([campo, value]) => `<p style="margin:2px 0"><strong>${escapeHtml(campo)}:</strong> ${escapeHtml(value)}</p>`)
        .join('')
      await sendNotification({
        to: destino,
        replyTo: data.email,
        subject: `Nuevo pedido ${pedido.numero} · ${data.nombre}`,
        html: `<h2 style="color:#8e6c4b;font-family:Arial;font-weight:normal">Nuevo pedido ${escapeHtml(pedido.numero)}</h2><table style="border-collapse:collapse;font-family:Roboto,Arial,sans-serif;font-size:14px">${filas}<tr><td style="padding:4px 8px;text-align:right"><strong>Total</strong></td><td style="padding:4px 8px;text-align:right"><strong>${formatPrice(total)}</strong></td></tr></table><div style="font-family:Roboto,Arial,sans-serif;font-size:14px;margin-top:12px">${contacto}</div>`,
        text: `Nuevo pedido ${pedido.numero}\n${articulos.map((item) => `${item.cantidad} x ${item.nombre} (${item.detalle})`).join('\n')}\nTotal: ${formatPrice(total)}\n${data.nombre} · ${data.email} · ${data.telefono}`,
      })
    }

    return NextResponse.json({ ok: true, numero: pedido.numero })
  } catch (error) {
    console.error('[pedidos] No se pudo crear el pedido:', error)
    return NextResponse.json({ ok: false, error: 'No se pudo guardar el pedido' }, { status: 500 })
  }
}
