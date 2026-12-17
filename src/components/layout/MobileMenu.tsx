'use client'

import Link from 'next/link'
import { ChevronDown, Menu, X } from 'lucide-react'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import type { NavItem } from '@/lib/navigation'
import { mediaUrl } from '@/lib/media'
import CartIndicator from './CartIndicator'

const isActive = (pathname: string, href: string) =>
  href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)

type MobileMenuProps = {
  items: NavItem[]
  logoUrl: string | null
  siteName: string
  showAccount: boolean
  accountUrl?: string | null
}

const MobileMenu = ({ items, logoUrl, siteName, showAccount, accountUrl }: MobileMenuProps) => {
  const [open, setOpen] = useState(false)
  const [expanded, setExpanded] = useState<string[]>([])
  const pathname = usePathname()

  const close = () => setOpen(false)

  const toggle = (id: string) =>
    setExpanded((current) => (current.includes(id) ? current.filter((value) => value !== id) : [...current, id]))

  return (
    <>
      <button
        type="button"
        className="cabecera-hamburguesa"
        aria-label="Abrir menú"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <Menu size={28} strokeWidth={1.75} />
      </button>
      {open && (
        <div className="menu-movil" role="dialog" aria-modal="true" aria-label="Menú">
          <div className="menu-movil-cabecera">
            <Link href="/" onClick={close} aria-label={siteName} className="w-56">
              {logoUrl ? <img src={logoUrl} alt={siteName} /> : siteName}
            </Link>
            <button
              type="button"
              className="cabecera-hamburguesa"
              style={{ position: 'static' }}
              aria-label="Cerrar menú"
              onClick={close}
            >
              <X size={28} strokeWidth={1.75} />
            </button>
          </div>
          <div className="pb-8">
            {items.map((item) => {
              const active = isActive(pathname, item.href)
              return (
                <div key={item.id}>
                  <div className="flex">
                    <Link href={item.href} className={active ? 'activo' : undefined} onClick={close}>
                      {item.label}
                    </Link>
                    {item.children.length > 0 && (
                      <button
                        type="button"
                        aria-label={`Desplegar ${item.label}`}
                        aria-expanded={expanded.includes(item.id)}
                        onClick={() => toggle(item.id)}
                        style={{ width: 'auto', justifyContent: 'center', padding: '0 16px' }}
                      >
                        <ChevronDown
                          size={20}
                          style={{ transform: expanded.includes(item.id) ? 'rotate(180deg)' : undefined }}
                        />
                      </button>
                    )}
                  </div>
                  {item.children.length > 0 && expanded.includes(item.id) && (
                    <div className="menu-movil-nivel2">
                      {item.children.map((child) => (
                        <Link key={child.id} href={child.href} onClick={close}>
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
          <div className="flex gap-1 px-4">
            <CartIndicator />
            {showAccount && accountUrl && (
              <Link href={accountUrl} className="icono-cabecera" aria-label="Mi cuenta" onClick={close}>
                <span className="text-sm">Mi cuenta</span>
              </Link>
            )}
          </div>
        </div>
      )}
    </>
  )
}

export default MobileMenu
