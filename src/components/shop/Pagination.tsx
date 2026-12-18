import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'

type PaginationProps = {
  page: number
  perPage: number
  total: number
  basePath: string
  params?: Record<string, string | undefined>
}

const buildHref = (basePath: string, params: Record<string, string | undefined>, page: number) => {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) if (value) search.set(key, value)
  if (page > 1) search.set('page', String(page))
  const query = search.toString()
  return `${basePath}${query ? `?${query}` : ''}`
}

const Pagination = ({ page, perPage, total, basePath, params = {} }: PaginationProps) => {
  const pages = Math.max(1, Math.ceil(total / perPage))
  if (pages <= 1) return null
  const from = (page - 1) * perPage + 1
  const to = Math.min(page * perPage, total)
  const window = [Math.max(1, page - 2), Math.min(pages, page + 2)]
  const numbers = Array.from({ length: window[1] - window[0] + 1 }, (_, index) => window[0] + index)

  const link = (target: number, label: React.ReactNode, aria: string, disabled: boolean) =>
    disabled ? (
      <span className="paginacion-enlace paginacion-inactivo" aria-hidden>
        {label}
      </span>
    ) : (
      <Link href={buildHref(basePath, params, target)} className="paginacion-enlace" aria-label={aria}>
        {label}
      </Link>
    )

  return (
    <nav className="mt-10 flex flex-col items-center gap-3 text-sm" aria-label="Paginación">
      <p>
        {from} – {to} de {total} artículos
      </p>
      <div className="flex flex-wrap items-center justify-center gap-1">
        {link(page - 1, <ChevronLeft size={16} />, 'Página anterior', page <= 1)}
        {window[0] > 1 && (
          <>
            {link(1, '1', 'Página 1', page === 1)}
            {window[0] > 2 && <span className="px-1">…</span>}
          </>
        )}
        {numbers.map((number) =>
          number === page ? (
            <span key={number} className="paginacion-enlace paginacion-actual" aria-current="page">
              {number}
            </span>
          ) : (
            <Link key={number} href={buildHref(basePath, params, number)} className="paginacion-enlace" aria-label={`Página ${number}`}>
              {number}
            </Link>
          ),
        )}
        {window[1] < pages && (
          <>
            {window[1] < pages - 1 && <span className="px-1">…</span>}
            {link(pages, String(pages), `Página ${pages}`, page === pages)}
          </>
        )}
        {link(page + 1, <ChevronRight size={16} />, 'Página siguiente', page >= pages)}
        {page < pages && (
          <Link href={buildHref(basePath, params, page + 1)} className="paginacion-enlace uppercase">
            Siguiente
          </Link>
        )}
      </div>
    </nav>
  )
}

export default Pagination
