'use client'

import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import useEmblaCarousel from 'embla-carousel-react'
import { useCallback, useEffect, useState } from 'react'
import { withBasePath } from '@/lib/base'

export type Slide = { url: string; full: string; alt: string; href?: string | null; width?: number; height?: number }

type HeroSliderProps = { slides: Slide[] }

const HeroSlider = ({ slides }: HeroSliderProps) => {
  const [viewportRef, embla] = useEmblaCarousel({ loop: slides.length > 1 })
  const [thumbRef, thumbs] = useEmblaCarousel({ loop: slides.length > 1, containScroll: 'keepSnaps', align: 'center' })
  const [selected, setSelected] = useState(0)
  const [paused, setPaused] = useState(false)
  const [lightbox, setLightbox] = useState<number | null>(null)

  useEffect(() => {
    if (!embla || !thumbs) return
    const onSelect = () => {
      const index = embla.selectedScrollSnap()
      setSelected(index)
      if (thumbs.selectedScrollSnap() !== index) thumbs.scrollTo(index)
    }
    embla.on('select', onSelect)
    onSelect()
    return () => {
      embla.off('select', onSelect)
    }
  }, [embla, thumbs])

  useEffect(() => {
    if (!embla || paused || slides.length < 2) return
    const timer = window.setInterval(() => embla.scrollNext(), 5000)
    return () => window.clearInterval(timer)
  }, [embla, paused, slides.length])

  const step = useCallback(
    (direction: 1 | -1) => {
      if (lightbox !== null) {
        setLightbox((current) => (current === null ? null : (current + direction + slides.length) % slides.length))
        return
      }
      if (direction === 1) embla?.scrollNext()
      else embla?.scrollPrev()
    },
    [embla, lightbox, slides.length],
  )

  if (slides.length === 0) return null

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="contenedor">
        <div ref={viewportRef} className="overflow-hidden">
          <div className="flex">
            {slides.map((slide, index) => (
              <div key={index} className="min-w-0 flex-[0_0_100%]">
                {slide.href ? (
                  <a
                    href={/^https?:\/\//.test(slide.href) ? slide.href : withBasePath(slide.href.startsWith('/') ? slide.href : `/${slide.href}`)}
                    className="block w-full"
                    aria-label={slide.alt || `Imagen ${index + 1}`}
                  >
                    <img
                      src={slide.url}
                      alt={slide.alt}
                      width={slide.width}
                      height={slide.height}
                      loading={index === 0 ? 'eager' : 'lazy'}
                      className="aspect-[1.9/1] w-full object-cover"
                    />
                  </a>
                ) : (
                  <button
                    type="button"
                    className="block w-full cursor-zoom-in"
                    aria-label={`Ampliar imagen ${index + 1}`}
                    onClick={() => setLightbox(index)}
                  >
                    <img
                      src={slide.url}
                      alt={slide.alt}
                      width={slide.width}
                      height={slide.height}
                      loading={index === 0 ? 'eager' : 'lazy'}
                      className="aspect-[1.9/1] w-full object-cover"
                    />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
        {slides.length > 1 && (
          <>
            <button
              type="button"
              className="slider-flecha slider-flecha-izq"
              aria-label="Imagen anterior"
              onClick={() => step(-1)}
            >
              <ChevronLeft size={22} />
            </button>
            <button
              type="button"
              className="slider-flecha slider-flecha-der"
              aria-label="Imagen siguiente"
              onClick={() => step(1)}
            >
              <ChevronRight size={22} />
            </button>
          </>
        )}
      </div>

      {slides.length > 1 && (
        <div className="contenedor mt-3">
          <div ref={thumbRef} className="overflow-hidden">
            <div className="flex gap-1">
              {slides.map((slide, index) => (
                <button
                  key={index}
                  type="button"
                  aria-label={`Ver imagen ${index + 1}`}
                  aria-current={index === selected}
                  onClick={() => embla?.scrollTo(index)}
                  className={`slider-mini${index === selected ? ' slider-mini-activo' : ''}`}
                >
                  <img src={slide.url} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {lightbox !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Imagen ampliada" onClick={() => setLightbox(null)}>
          <button type="button" className="lightbox-cerrar" aria-label="Cerrar" onClick={() => setLightbox(null)}>
            <X size={28} />
          </button>
          <button
            type="button"
            className="lightbox-flecha lightbox-flecha-izq"
            aria-label="Imagen anterior"
            onClick={(event) => {
              event.stopPropagation()
              step(-1)
            }}
          >
            <ChevronLeft size={36} />
          </button>
          <img
            src={slides[lightbox].full}
            alt={slides[lightbox].alt}
            className="max-h-[90vh] max-w-[92vw] object-contain"
            onClick={(event) => event.stopPropagation()}
          />
          <button
            type="button"
            className="lightbox-flecha lightbox-flecha-der"
            aria-label="Imagen siguiente"
            onClick={(event) => {
              event.stopPropagation()
              step(1)
            }}
          >
            <ChevronRight size={36} />
          </button>
        </div>
      )}
    </div>
  )
}

export default HeroSlider
