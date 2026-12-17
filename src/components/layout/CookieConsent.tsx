'use client'

import Link from 'next/link'
import { Cookie, Settings, X } from 'lucide-react'
import { useEffect, useState } from 'react'

export type ConsentService = { id: string; nombre: string; descripcion?: string | null }

type Decision = { fecha: string; aceptado: boolean; servicios: Record<string, boolean> }

const STORAGE_KEY = 'lilians-consentimiento-v1'

const DEFAULT_TEXT =
  'Este sitio web utiliza cookies y tecnologías similares para proporcionar y mejorar continuamente nuestros servicios. Estoy de acuerdo y sé que puedo revocar mi consentimiento o cambiar las configuraciones del mismo en cualquier momento.'

const readDecision = (): Decision | null => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Decision) : null
  } catch {
    return null
  }
}

type CookieConsentProps = {
  enabled: boolean
  text?: string | null
  services: ConsentService[]
}

const CookieConsent = ({ enabled, text, services }: CookieConsentProps) => {
  const [decision, setDecision] = useState<Decision | null>(null)
  const [ready, setReady] = useState(false)
  const [open, setOpen] = useState(false)
  const [toggles, setToggles] = useState<Record<string, boolean>>({})

  useEffect(() => {
    setDecision(readDecision())
    setReady(true)
  }, [])

  useEffect(() => {
    if (!ready || decision || !enabled) return
    const timer = window.setTimeout(() => setOpen(true), 1500)
    return () => window.clearTimeout(timer)
  }, [ready, decision, enabled])

  useEffect(() => {
    if (!open) return
    setToggles(Object.fromEntries(services.map((service) => [service.id, decision?.aceptado ?? false])))
  }, [open, services, decision])

  if (!ready || !enabled) return null

  const persist = (next: Decision) => {
    setDecision(next)
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    setOpen(false)
  }

  const bannerText = text?.trim() || DEFAULT_TEXT

  return (
    <>
      {!decision && open && (
        <div className="consentimiento-banner" role="dialog" aria-live="polite" aria-label="Aviso de cookies">
          <Cookie size={20} className="shrink-0 text-neutral-500" aria-hidden />
          <div className="flex-1 text-sm leading-snug">
            <p>{bannerText}</p>
            <p className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
              <Link href="/politica-de-privacidad" className="underline underline-offset-2 text-blue-700">
                Política de privacidad
              </Link>
              <Link href="/aviso-legal" className="underline underline-offset-2 text-blue-700">
                Aviso legal
              </Link>
              <Link href="/politica-de-cookies" className="underline underline-offset-2 text-blue-700">
                Más información
              </Link>
            </p>
          </div>
          <div className="flex gap-3">
            <button type="button" className="btn btn-fantasma" onClick={() => persist({ fecha: new Date().toISOString(), aceptado: true, servicios: Object.fromEntries(services.map((s) => [s.id, true])) })}>
              Acepto
            </button>
            <button type="button" className="btn btn-fantasma" onClick={() => persist({ fecha: new Date().toISOString(), aceptado: false, servicios: {} })}>
              Rechazo
            </button>
          </div>
        </div>
      )}

      {decision && !open && (
        <button
          type="button"
          className="consentimiento-flotante"
          aria-label="Configuración de privacidad"
          title="Configuración de privacidad"
          onClick={() => setOpen(true)}
        >
          <Cookie size={18} strokeWidth={1.75} />
        </button>
      )}

      {decision && open && (
        <div className="consentimiento-fondo" role="presentation" onClick={() => setOpen(false)}>
          <div
            className="consentimiento-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Configuración de privacidad"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-linea pb-3">
              <h2 className="text-lg text-tinta">Configuración de privacidad</h2>
              <button type="button" aria-label="Cerrar" onClick={() => setOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <p className="mt-3 text-sm">
              Decida qué servicios quiere permitir. Puede cambiar su consentimiento en cualquier momento.
            </p>
            <ul className="mt-4 space-y-3">
              <li className="flex items-start gap-3 text-sm">
                <Settings size={18} className="mt-0.5 shrink-0" aria-hidden />
                <div>
                  <p className="font-medium">Servicios necesarios</p>
                  <p className="text-neutral-600">Siempre activos: navegación, carrito de la tienda y formularios.</p>
                </div>
              </li>
              {services.map((service) => (
                <li key={service.id} className="flex items-start gap-3 text-sm">
                  <label className="flex cursor-pointer items-start gap-3">
                    <input
                      type="checkbox"
                      className="mt-1"
                      checked={Boolean(toggles[service.id])}
                      onChange={(event) => setToggles((current) => ({ ...current, [service.id]: event.target.checked }))}
                    />
                    <span>
                      <span className="block font-medium">{service.nombre}</span>
                      {service.descripcion && <span className="block text-neutral-600">{service.descripcion}</span>}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                <Link href="/politica-de-privacidad" className="underline underline-offset-2">
                  Política de privacidad
                </Link>
                <Link href="/aviso-legal" className="underline underline-offset-2">
                  Aviso legal
                </Link>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="btn btn-fantasma"
                  onClick={() => persist({ fecha: new Date().toISOString(), aceptado: false, servicios: {} })}
                >
                  Rechazo
                </button>
                <button
                  type="button"
                  className="btn btn-oscuro"
                  onClick={() =>
                    persist({
                      fecha: new Date().toISOString(),
                      aceptado: services.some((service) => toggles[service.id]) || services.length === 0,
                      servicios: { ...toggles },
                    })
                  }
                >
                  Guardar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default CookieConsent
