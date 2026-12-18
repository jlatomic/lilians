import type { Metadata } from 'next'
import { Search } from 'lucide-react'
import { ShopHero } from '@/components/shop/ShopParts'
import ProductGrid from '@/components/shop/ProductGrid'
import Pagination from '@/components/shop/Pagination'
import SortSelect from '@/components/shop/SortSelect'
import { findProducts, PRODUCTS_PER_PAGE, SORT_OPTIONS, type ProductSort } from '@/lib/shopServer'
import { getSiteSettings } from '@/lib/site'
import { withBasePath } from '@/lib/base'

export const metadata: Metadata = { title: 'Buscar productos' }

const ShopSearchPage = async ({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) => {
  const params = await searchParams
  const q = String(Array.isArray(params.q) ? params.q[0] : (params.q ?? '')).trim()
  const page = Math.max(1, Math.floor(Number(Array.isArray(params.page) ? params.page[0] : params.page)) || 1)
  const rawOrden = Array.isArray(params.orden) ? params.orden[0] : params.orden
  const orden: ProductSort = SORT_OPTIONS.some((option) => option.value === rawOrden) ? (rawOrden as ProductSort) : 'defecto'
  const [settings, result] = await Promise.all([getSiteSettings(), findProducts({ search: q || undefined, page, sort: orden })])

  return (
    <>
      <ShopHero titulo="Buscar productos" imagen={settings.imagenTienda} />
      <div className="contenedor pb-20 pt-6">
        <form action={withBasePath('/productos/buscar')} role="search" className="mx-auto flex max-w-xl gap-2">
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Buscar productos"
            aria-label="Buscar productos"
            className="campo-input"
            autoFocus
          />
          <button type="submit" className="btn btn-oscuro" aria-label="Buscar">
            <Search size={18} />
          </button>
        </form>

        <div className="mt-10">
          {q ? (
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="text-2xl md:text-[28px]">
                Resultados para &ldquo;{q}&rdquo; <span className="text-base text-neutral-500">({result.totalDocs})</span>
              </h2>
              <SortSelect value={orden} params={{ q, orden: orden === 'defecto' ? undefined : orden }} />
            </div>
          ) : (
            <h2 className="text-2xl md:text-[28px]">Escriba qué está buscando</h2>
          )}
          <div className="mt-6">
            <ProductGrid products={q ? result.docs : []} empty="No se han encontrado productos. Pruebe con otra palabra." />
          </div>
          <Pagination
            page={result.page ?? 1}
            perPage={PRODUCTS_PER_PAGE}
            total={result.totalDocs}
            basePath="/productos/buscar"
            params={{ q, orden: orden === 'defecto' ? undefined : orden }}
          />
        </div>
      </div>
    </>
  )
}

export default ShopSearchPage
