'use client'

import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { ProductImage } from '@/lib/shop'

type ProductGalleryProps = { images: ProductImage[]; name: string }

const ProductGallery = ({ images, name }: ProductGalleryProps) => {
  const [selected, setSelected] = useState(0)
  const [open, setOpen] = useState(false)
  const main = images[selected]

  useEffect(() => {
    if (open === false) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
      if (event.key === 'ArrowRight') setSelected((current) => (current + 1) % images.length)
      if (event.key === 'ArrowLeft') setSelected((current) => (current - 1 + images.length) % images.length)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, images.length])

  if (!main) {
    return <div className="aspect-[3/4] w-full bg-white" aria-hidden />
  }

  return (
    <div>
      <button
        type="button"
        className="block w-full cursor-zoom-in bg-white"
        aria-label="Ampliar imagen"
        onClick={() => setOpen(true)}
      >
        <img
          src={main.url ?? undefined}
          alt={main.alt || name}
          width={main.width}
          height={main.height}
          className="aspect-[3/4] w-full object-cover"
        />
      </button>
      {images.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {images.map((image, index) => (
            <button
              key={index}
              type="button"
              aria-label={`Ver imagen ${index + 1}`}
              aria-current={index === selected}
              onClick={() => setSelected(index)}
              className={`slider-mini${index === selected ? ' slider-mini-activo' : ''}`}
            >
              <img src={image.url ?? undefined} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}

      {open && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Imagen ampliada" onClick={() => setOpen(false)}>
          <button type="button" className="lightbox-cerrar" aria-label="Cerrar" onClick={() => setOpen(false)}>
            <X size={28} />
          </button>
          <button
            type="button"
            className="lightbox-flecha"
            aria-label="Imagen anterior"
            onClick={(event) => {
              event.stopPropagation()
              setSelected((current) => (current - 1 + images.length) % images.length)
            }}
          >
            <ChevronLeft size={36} />
          </button>
          <img
            src={main.url ?? undefined}
            alt={main.alt || name}
            className="max-h-[90vh] max-w-[80vw] object-contain"
            onClick={(event) => event.stopPropagation()}
          />
          <button
            type="button"
            className="lightbox-flecha"
            aria-label="Imagen siguiente"
            onClick={(event) => {
              event.stopPropagation()
              setSelected((current) => (current + 1) % images.length)
            }}
          >
            <ChevronRight size={36} />
          </button>
        </div>
      )}
    </div>
  )
}

export default ProductGallery
