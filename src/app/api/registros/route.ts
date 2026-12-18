import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'
import { escapeHtml, notificationRecipient, sendNotification } from '@/lib/email'
import { getPayloadClient } from '@/lib/payload'

const texto = z.string().trim().max(300)
const opcional = z.string().trim().max(300).optional().default('')

const schema = z.object({
  nombreNegocio: texto.min(1),
  cifNif: texto.min(1),
  sector: texto.min(1),
  personaContacto: texto.min(1),
  telefono: texto.min(1),
  email: z.email().max(200),
  direccion: opcional,
  codigoPostal: opcional,
  poblacion: opcional,
  provincia: opcional,
  pais: opcional,
  consentimiento: z.literal(true),
  origen: z.enum(['profesionales', 'promocion']),
  sitio: z.string().max(0).optional().default(''),
  inicio: z.number().optional(),
})

const LIMITE = 5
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

const clientIp = (request: NextRequest) =>
  (request.headers.get('x-forwarded-for')?.split(',')[0] ?? request.headers.get('x-real-ip') ?? 'local').trim()

export const POST = async (request: NextRequest) => {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'Solicitud no válida' }, { status: 400 })
  }

  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'Datos no válidos' }, { status: 400 })
  }
  const data = parsed.data

  if (data.sitio) return NextResponse.json({ ok: true })
  if (typeof data.inicio === 'number' && (Date.now() - data.inicio < 2500 || Date.now() - data.inicio > 60 * 60 * 1000)) {
    return NextResponse.json({ ok: true })
  }
  if (!permitir(clientIp(request))) {
    return NextResponse.json({ ok: false, error: 'Demasiados intentos' }, { status: 429 })
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { sitio: _sitio, inicio: _inicio, ...registro } = data
  try {
    const payload = await getPayloadClient()
    await payload.create({ collection: 'registros-profesionales', data: registro })
  } catch (error) {
    console.error('[registros] No se pudo guardar el registro:', error)
    return NextResponse.json({ ok: false, error: 'No se pudo guardar' }, { status: 500 })
  }

  const destino = notificationRecipient()
  if (destino) {
    const filas = Object.entries(registro)
      .map(([campo, valor]) => `<tr><td style="padding:4px 8px;color:#666">${escapeHtml(campo)}</td><td style="padding:4px 8px">${escapeHtml(valor)}</td></tr>`)
      .join('')
    const textoPlano = Object.entries(registro)
      .map(([campo, valor]) => `${campo}: ${valor}`)
      .join('\n')
    await sendNotification({
      to: destino,
      replyTo: registro.email,
      subject: `Nuevo registro de profesional: ${registro.nombreNegocio}`,
      html: `<h2 style="color:#8e6c4b;font-family:Arial;font-weight:normal">Nuevo registro de profesional</h2><table style="border-collapse:collapse;font-family:Roboto,Arial,sans-serif;font-size:14px">${filas}</table><p style="font-family:Roboto,Arial,sans-serif;font-size:12px;color:#888">Enviado desde el formulario de ${registro.origen === 'promocion' ? 'Promoción Profesionales' : 'Profesionales'}.</p>`,
      text: textoPlano,
    })
  }

  return NextResponse.json({ ok: true })
}
