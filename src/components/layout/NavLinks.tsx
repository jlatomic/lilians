'use client'

import Link from 'next/link'
import { ChevronDown, MoreHorizontal } from 'lucide-react'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import type { NavItem } from '@/lib/navigation'

const isActive = (pathname: string, href: string) => {
  if (href === '/') return pathname === '/'
  try {
    const target = new URL(href, 'http://local')
    if (target.origin !== 'http://local') return false
    return pathname === target.pathname || pathname.startsWith(`${target.pathname}/`)
  } catch {
    return false
  }
}

type NavLinksProps = {
  items: NavItem[]
  className?: string
  label?: string
}

const NavLinks = ({ items, className = '', label = 'Menú principal' }: NavLinksProps) => {
  const pathname = usePathname()
  const navRef = useRef<HTMLElement>(null)
  const moreRef = useRef<HTMLDivElement>(null)
  const widths = useRef(new Map<string, number>())
  const [visibleCount, setVisibleCount] = useState(items.length)

  useEffect(() => {
    const measure = () => {
      const nav = navRef.current
      const bar = nav?.parentElement
      if (!nav || !bar) return
      nav.querySelectorAll<HTMLElement>('[data-nav-id]').forEach((element) => {
        widths.current.set(element.dataset.navId as string, element.getBoundingClientRect().width)
      })
      const siblings = (Array.from(bar.children) as HTMLElement[]).filter((element) => element !== nav)
      const barStyle = getComputedStyle(bar)
      const barGap = parseFloat(barStyle.columnGap || '0') || 0
      const siblingsWidth = siblings.reduce((sum, element) => sum + element.getBoundingClientRect().width, 0)
      const available = bar.clientWidth - siblingsWidth - barGap * siblings.length
      const navGap = parseFloat(getComputedStyle(nav).columnGap || '0') || 0
      const itemWidths = items.map((item) => widths.current.get(item.id) ?? 0)
      const fullWidth = itemWidths.reduce((sum, width) => sum + width, 0) + navGap * Math.max(0, items.length - 1)
      if (fullWidth <= available) {
        setVisibleCount(items.length)
        return
      }
      const moreWidth = moreRef.current?.getBoundingClientRect().width ?? 64
      let used = moreWidth
      let count = 0
      for (const width of itemWidths) {
        if (used + navGap + width > available) break
        used += navGap + width
        count++
      }
      setVisibleCount(count)
    }
    measure()
    const observer = new ResizeObserver(measure)
    if (navRef.current?.parentElement) observer.observe(navRef.current.parentElement)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [items])

  const renderLink = (item: NavItem, inDropdown = false) => {
    const active = isActive(pathname, item.href)
    const external = /^https?:\/\//.test(item.href)
    const content = (
      <>
        <span>{item.label}</span>
        {item.children.length > 0 && !inDropdown && (
          <ChevronDown className="navegacion-flecha" aria-hidden strokeWidth={2} />
        )}
      </>
    )
    if (external) {
      return (
        <a
          href={item.href}
          className={`navegacion-enlace${active ? ' activo' : ''}`}
          target={item.newTab ? '_blank' : undefined}
          rel={item.newTab ? 'noopener noreferrer' : undefined}
        >
          {content}
        </a>
      )
    }
    return (
      <Link
        href={item.href}
        className={`navegacion-enlace${active ? ' activo' : ''}`}
        target={item.newTab ? '_blank' : undefined}
        rel={item.newTab ? 'noopener noreferrer' : undefined}
      >
        {content}
      </Link>
    )
  }

  const visible = items.slice(0, visibleCount)
  const overflow = items.slice(visibleCount)

  return (
    <nav ref={navRef} className={`navegacion ${className}`} aria-label={label}>
      {visible.map((item) => (
        <div key={item.id} className="navegacion-item" data-nav-id={item.id}>
          {renderLink(item)}
          {item.children.length > 0 && (
            <div className="navegacion-desplegable">
              {item.children.map((child) => (
                <Link
                  key={child.id}
                  href={child.href}
                  className={isActive(pathname, child.href) ? 'activo' : undefined}
                >
                  {child.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      ))}
      <div
        ref={moreRef}
        className={`navegacion-item${overflow.length === 0 ? ' invisible absolute pointer-events-none' : ''}`}
        data-nav-id="mas"
      >
        <button type="button" className="navegacion-enlace" aria-label="Más secciones">
          <MoreHorizontal size={18} aria-hidden />
        </button>
        <div className="navegacion-desplegable navegacion-desplegable-derecha">
          {overflow.map((item) => (
            <div key={item.id}>
              {item.children.length === 0 ? (
                <Link href={item.href} className={isActive(pathname, item.href) ? 'activo' : undefined}>
                  {item.label}
                </Link>
              ) : (
                <>
                  <span className="navegacion-grupo">{item.label}</span>
                  {item.children.map((child) => (
                    <Link
                      key={child.id}
                      href={child.href}
                      className={`navegacion-sub${isActive(pathname, child.href) ? ' activo' : ''}`}
                    >
                      {child.label}
                    </Link>
                  ))}
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </nav>
  )
}

export default NavLinks
