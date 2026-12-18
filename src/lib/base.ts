/**
 * Prefijo público de la aplicación (por ejemplo "/lilians").
 * Se configura en tiempo de build con NEXT_PUBLIC_BASE_PATH y debe coincidir
 * con `basePath` de next.config.ts.
 */
export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH || '').replace(/\/+$/, '')

/**
 * Añade el basePath a una ruta absoluta interna.
 * next/link y redirect() ya lo añaden por su cuenta; úsalo solo en fetch,
 * formularios, <img src>, enlaces <a> y atributos que escribe el navegador.
 */
export const withBasePath = (path: string): string => {
  if (!BASE_PATH || !path.startsWith('/')) return path
  if (path === BASE_PATH || path.startsWith(`${BASE_PATH}/`)) return path
  return `${BASE_PATH}${path}`
}

/** Origen público (esquema + host), sin el basePath, a partir de NEXT_PUBLIC_SERVER_URL. */
export const siteOrigin = (): string => {
  const serverURL = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3100'
  try {
    return new URL(serverURL).origin
  } catch {
    return serverURL.replace(/\/+$/, '')
  }
}
