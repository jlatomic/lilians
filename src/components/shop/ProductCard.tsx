import Link from 'next/link'
import AddToCartButton from './AddToCartButton'
import {
  discountPercent,
  finalPrice,
  formatPrice,
  getProductPath,
  hasOferta,
  isAgotado,
  productCardImage,
  type ProductLike,
} from '@/lib/shop'

const ProductCard = ({ product }: { product: ProductLike }) => {
  const image = productCardImage(product)
  const href = getProductPath(product)
  const agotado = isAgotado(product)

  return (
    <article className="tarjeta-producto flex flex-col">
      <Link href={href} className="relative block aspect-[4/3] overflow-hidden bg-white" tabIndex={-1}>
        {hasOferta(product) && <span className="badge-oferta">EN OFERTA</span>}
        {agotado && <span className="badge-agotado">AGOTADO</span>}
        {image ? (
          <img
            src={image.url ?? undefined}
            alt={image.alt}
            width={image.width ?? 640}
            height={image.height ?? 480}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="block h-full w-full" />
        )}
      </Link>
      <h3 className="mt-3 text-[15px] font-normal leading-snug text-tinta">
        <Link href={href} className="text-tinta hover:text-menu">
          {product.nombre}
        </Link>
      </h3>
      <p className="mt-1 text-lg leading-tight text-marca">
        {hasOferta(product) ? (
          <>
            <span className="mr-2 text-sm text-[#c10001] line-through">{formatPrice(product.precio)}</span>
            {formatPrice(finalPrice(product))}
            <span className="ml-2 text-xs text-[#c10001]">Ahora {discountPercent(product)}%</span>
          </>
        ) : (
          formatPrice(product.precio)
        )}
      </p>
      <div className="mt-auto">
        <AddToCartButton product={product} />
      </div>
    </article>
  )
}

export default ProductCard
