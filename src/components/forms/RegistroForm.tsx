'use client'

import { useState, type FormEvent } from 'react'

export const CONSENTIMIENTO_DEFECTO =
  'Estoy de acuerdo en que estos datos se almacenen y procesen con el fin de establecer contacto. Soy consciente de que puedo revocar mi consentimiento en cualquier momento.*'

export const MENSAJE_ERROR =
  'Hubo un error al enviar su registro. Por favor, inténtelo de nuevo o pongase en contacto con nosotros enviando un email a liliansartesania@gmail.com'

export const MENSAJE_GRACIAS =
  '¡Gracias por registrarse! Nos pondremos en contacto con usted lo antes posible. Lilians Artesanía'

type Field = { name: string; label: string; required?: boolean; type?: 'text' | 'email'; autocomplete?: string }

const FIELDS: Field[] = [
  { name: 'nombreNegocio', label: 'Nombre de la tienda o negocio', required: true, autocomplete: 'organization' },
  { name: 'cifNif', label: 'CIF o NIF', required: true },
  { name: 'sector', label: 'Sector de Actividad', required: true },
  { name: 'personaContacto', label: 'Persona de contacto', required: true, autocomplete: 'name' },
  { name: 'telefono', label: 'Teléfono de contacto', required: true, type: 'text', autocomplete: 'tel' },
  { name: 'email', label: 'e-Mail', required: true, type: 'email', autocomplete: 'email' },
  { name: 'direccion', label: 'Dirección', autocomplete: 'street-address' },
  { name: 'codigoPostal', label: 'Código Postal', autocomplete: 'postal-code' },
  { name: 'poblacion', label: 'Población', autocomplete: 'address-level2' },
  { name: 'provincia', label: 'Provincia', autocomplete: 'address-level1' },
  { name: 'pais', label: 'País', autocomplete: 'country-name' },
]

type RegistroFormProps = { tipo: 'profesionales' | 'promocion'; textoLegal?: string | null }

type Values = Record<string, string | boolean>

const RegistroForm = ({ tipo, textoLegal }: RegistroFormProps) => {
  const [values, setValues] = useState<Values>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'ok' | 'error'>('idle')
  const [started] = useState(() => Date.now())

  const validate = (data: Values) => {
    const next: Record<string, string> = {}
    for (const field of FIELDS) {
      const value = String(data[field.name] ?? '').trim()
      if (field.required && !value) next[field.name] = 'Este campo es obligatorio'
      else if (field.type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        next[field.name] = 'Introduzca una dirección de correo válida'
      }
    }
    if (!data.consentimiento) next.consentimiento = 'Este campo es obligatorio'
    return next
  }

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const data: Values = Object.fromEntries(new FormData(form).entries())
    data.consentimiento = form.querySelector<HTMLInputElement>('input[name="consentimiento"]')?.checked ?? false
    const next = validate(data)
    setErrors(next)
    if (Object.keys(next).length) {
      form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      return
    }
    setStatus('sending')
    try {
      const res = await fetch('/api/registros', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...data, origen: tipo, inicio: started, sitio: (data.sitio as string) ?? '' }),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      setStatus('ok')
      form.reset()
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch {
      setStatus('error')
    }
  }

  if (status === 'ok') {
    return (
      <p role="status" className="border border-linea bg-white p-6 text-base text-tinta">
        {MENSAJE_GRACIAS}
      </p>
    )
  }

  return (
    <form onSubmit={onSubmit} noValidate aria-label="Registro para profesionales">
      {FIELDS.map((field) => {
        const id = `${tipo}-${field.name}`
        const invalid = Boolean(errors[field.name])
        return (
          <div key={field.name}>
            <label htmlFor={id} className="campo">
              {field.label}
              {field.required && <span className="campo-obligatorio">*</span>}
            </label>
            <input
              id={id}
              name={field.name}
              type={field.type ?? 'text'}
              autoComplete={field.autocomplete}
              aria-invalid={invalid || undefined}
              aria-describedby={invalid ? `${id}-error` : undefined}
              className="campo-input"
            />
            {invalid && (
              <span id={`${id}-error`} className="campo-error" role="alert">
                {errors[field.name]}
              </span>
            )}
          </div>
        )
      })}

      <div className="campo-checkbox">
        <input id={`${tipo}-consentimiento`} name="consentimiento" type="checkbox" aria-describedby={errors.consentimiento ? `${tipo}-consentimiento-error` : undefined} />
        <label htmlFor={`${tipo}-consentimiento`}>
          {textoLegal?.trim() || CONSENTIMIENTO_DEFECTO}
          <span className="campo-obligatorio">*</span>
        </label>
      </div>
      {errors.consentimiento && (
        <span id={`${tipo}-consentimiento-error`} className="campo-error" role="alert">
          {errors.consentimiento}
        </span>
      )}

      <input type="text" name="sitio" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

      <p className="mb-4 text-sm">* Indica los campos obligatorios</p>

      <button type="submit" className="btn btn-oscuro w-full" disabled={status === 'sending'}>
        {status === 'sending' ? 'Enviando…' : 'Envía'}
      </button>

      {status === 'error' && (
        <p role="alert" className="mt-4 text-sm text-red-800">
          {MENSAJE_ERROR}
        </p>
      )}
    </form>
  )
}

export default RegistroForm
