'use client'

import useEmblaCarousel from 'embla-carousel-react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'

export type GalleryImage = { url: string; full: string; alt: string; pie?: string | null }

type GalleryProps = { images: GalleryImage[]; perView?: number }

const Gallery = ({ images, perView = 3 }: GalleryProps) => {
  const [viewportRef, embla] = useEmblaCarousel({ align: 'start', loop: false })
  const [selected, setSelected] = useState(0)
  const [count, setCount] = useState(0)
  const [open, setOpen] = useState<number | null>(null)

  useEffect(() => {
    if (!embla) return
    const update = () => {
      setSelected(embla.selectedScrollSnap())
      setCount(embla.scrollSnapList().length)
    }
    update()
    embla.on('select', update)
    embla.on('reInit', update)
    return () => {
      embla.off('select', update)
      embla.off('reInit', update)
    }
  }, [embla])

  const step = useCallback(
    (direction: 1 | -1) =>
      setOpen((current) => (current === null ? null : (current + direction + images.length) % images.length)),
    [images.length],
  )

  useEffect(() => {
    if (open === null) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(null)
      if (event.key === 'ArrowRight') step(1)
      if (event.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, step])

  if (images.length === 0) return null

  return (
    <div>
      <div className="relative">
        <div ref={viewportRef} className="overflow-hidden">
          <div className="flex">
            {images.map((image, index) => (
              <div key={index} className="min-w-0 shrink-0 grow-0 basis-full pl-4" style={{ flexBasis: `calc(100% / ${perView})` }}>
                <button type="button" className="block w-full cursor-zoom-in" onClick={() => setOpen(index)} aria-label={`Ampliar ${image.pie || image.alt}`}>
                  <img src={image.url} alt={image.alt} loading="lazy" className="aspect-[3/4] w-full object-cover" />
                </button>
                {image.pie && <p className="py-2 text-center text-sm text-tinta">{image.pie}</p>}
              </div>
            ))}
          </div>
        </div>
        {count > 1 && (
          <>
            <button type="button" className="galeria-flecha galeria-flecha-izq" aria-label="Anterior" onClick={() => embla?.scrollPrev()}>
              <ChevronLeft size={22} />
            </button>
            <button type="button" className="galeria-flecha galeria-flecha-der" aria-label="Siguiente" onClick={() => embla?.scrollNext()}>
              <ChevronRight size={22} />
            </button>
          </>
        )}
      </div>
      {count > 1 && (
        <div className="mt-3 flex justify-center gap-2">
          {Array.from({ length: count }).map((_, index) => (
            <button
              key={index}
              type="button"
              aria-label={`Ir a la página ${index + 1}`}
              className={`h-2.5 w-2.5 rounded-full border-0 ${index === selected ? 'bg-boton' : 'bg-linea'}`}
              onClick={() => embla?.scrollTo(index)}
            />
          ))}
        </div>
      )}

      {open !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Imagen ampliada" onClick={() => setOpen(null)}>
          <button type="button" className="lightbox-cerrar" aria-label="Cerrar" onClick={() => setOpen(null)}>
            <X size={28} />
          </button>
          <button type="button" className="lightbox-flecha" aria-label="Anterior" onClick={(event) => { event.stopPropagation(); step(-1) }}>
            <ChevronLeft size={36} />
          </button>
          <figure className="max-w-[90vw]" onClick={(event) => event.stopPropagation()}>
            <img src={images[open].full} alt={images[open].alt} className="max-h-[85vh] object-contain" />
            {images[open].pie && <figcaption className="mt-2 text-center text-white">{images[open].pie}</figcaption>}
          </figure>
          <button type="button" className="lightbox-flecha" aria-label="Siguiente" onClick={(event) => { event.stopPropagation(); step(1) }}>
            <ChevronRight size={36} />
          </button>
        </div>
      )}
    </div>
  )
}

export default Gallery
