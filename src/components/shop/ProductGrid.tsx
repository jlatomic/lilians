import ProductCard from './ProductCard'
import type { ProductLike } from '@/lib/shop'

const ProductGrid = ({ products, empty = 'No hay productos en esta sección.' }: { products: ProductLike[]; empty?: string }) => {
  if (products.length === 0) {
    return <p className="border border-linea bg-white p-6 text-center text-sm">{empty}</p>
  }
  return (
    <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 md:gap-x-8">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}

export default ProductGrid
