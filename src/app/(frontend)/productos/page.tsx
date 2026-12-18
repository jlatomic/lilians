import type { Metadata } from 'next'
import { ShopHero } from '@/components/shop/ShopParts'
import CategoryTiles from '@/components/shop/CategoryTiles'
import ProductCard from '@/components/shop/ProductCard'
import ProductGrid from '@/components/shop/ProductGrid'
import Pagination from '@/components/shop/Pagination'
import SortSelect from '@/components/shop/SortSelect'
import { buildCategoryTree } from '@/lib/shop'
import { findProducts, PRODUCTS_PER_PAGE, SORT_OPTIONS, type ProductSort } from '@/lib/shopServer'
import { getPublishedCategories, getSiteSettings } from '@/lib/site'

export const metadata: Metadata = { title: 'Tienda', description: 'Mantillas y velos de novia bordados a mano en seda natural.' }

const toPage = (value?: string | string[]) => {
  const number = Number(Array.isArray(value) ? value[0] : value)
  return Number.isFinite(number) && number > 0 ? Math.floor(number) : 1
}

const toSort = (value?: string | string[]): ProductSort => {
  const raw = Array.isArray(value) ? value[0] : value
  return SORT_OPTIONS.some((option) => option.value === raw) ? (raw as ProductSort) : 'defecto'
}

const ShopPage = async ({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) => {
  const params = await searchParams
  const page = toPage(params.page)
  const orden = toSort(params.orden)
  const [settings, categories, featured, result] = await Promise.all([
    getSiteSettings(),
    getPublishedCategories(),
    findProducts({ destacados: true, limit: 3 }),
    findProducts({ page, sort: orden }),
  ])

  return (
    <>
      <ShopHero titulo={settings.tituloTienda || 'Tienda'} imagen={settings.imagenTienda} />
      <div className="contenedor pb-20 pt-4">
        <CategoryTiles categories={buildCategoryTree(categories)} />

        {featured.docs.length > 0 && (
          <section className="mt-14" aria-labelledby="destacados">
            <h2 id="destacados" className="mb-6 text-2xl md:text-[28px]">
              Productos Destacados
            </h2>
            <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 md:gap-x-8">
              {featured.docs.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}

        <div className="mt-14 flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-2xl md:text-[28px]">Productos</h2>
          <SortSelect value={orden} params={{ orden: orden }} />
        </div>
        <div className="mt-6">
          <ProductGrid products={result.docs} />
        </div>
        <Pagination page={result.page ?? 1} perPage={PRODUCTS_PER_PAGE} total={result.totalDocs} basePath="/productos" params={{ orden: orden === 'defecto' ? undefined : orden }} />
      </div>
    </>
  )
}

export default ShopPage
