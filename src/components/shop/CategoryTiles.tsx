import Link from 'next/link'
import { getCategoryPath, type CategoryTreeNode } from '@/lib/shop'
import { mediaUrl } from '@/lib/media'

const CategoryTiles = ({ categories }: { categories: CategoryTreeNode[] }) => {
  if (categories.length === 0) return null
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {categories.map((category) => {
        const image = mediaUrl(category.imagen, 'large')
        return (
          <Link
            key={category.id}
            href={getCategoryPath(category)}
            className="relative flex aspect-[5/2] items-center justify-center overflow-hidden bg-niebla text-center"
          >
            {image && (
              <img src={image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
            )}
            <span className="absolute inset-0 bg-[rgba(21,21,21,0.45)]" aria-hidden />
            <span className="relative px-4 text-lg font-medium uppercase tracking-wide text-white">{category.nombre}</span>
          </Link>
        )
      })}
    </div>
  )
}

export default CategoryTiles
