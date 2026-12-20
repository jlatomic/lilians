'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export type CartItemInput = {
  productoId: number
  nombre: string
  href: string
  imagen: string | null
  precio: number
  detalle: string
  seleccion?: number[]
}

export type CartItem = CartItemInput & { cantidad: number }

type CartContextValue = {
  items: CartItem[]
  count: number
  total: number
  loaded: boolean
  add: (item: CartItemInput, cantidad?: number) => void
  setQuantity: (productoId: number, detalle: string, cantidad: number) => void
  remove: (productoId: number, detalle: string) => void
  clear: () => void
}

const STORAGE_KEY = 'lilians-carrito-v1'

const CartContext = createContext<CartContextValue>({
  items: [],
  count: 0,
  total: 0,
  loaded: false,
  add: () => {},
  setQuantity: () => {},
  remove: () => {},
  clear: () => {},
})

const sameItem = (item: CartItem, productoId: number, detalle: string) =>
  item.productoId === productoId && item.detalle === detalle

const readStorage = (): CartItem[] => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((item) => item && typeof item.productoId === 'number') : []
  } catch {
    return []
  }
}

/** Guarda el carrito en cuanto cambia, sin esperar al efecto posterior al render. */
const persist = (items: CartItem[]) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch {
    // almacenamiento no disponible: el carrito vive solo en memoria
  }
}

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setItems(readStorage())
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (!loaded) return
    persist(items)
  }, [items, loaded])

  const add = useCallback((item: CartItemInput, cantidad = 1) => {
    setItems((current) => {
      const existing = current.find((entry) => sameItem(entry, item.productoId, item.detalle))
      const next = existing
        ? current.map((entry) =>
          sameItem(entry, item.productoId, item.detalle) ? { ...entry, cantidad: entry.cantidad + cantidad } : entry,
          )
        : [...current, { ...item, cantidad }]
      persist(next)
      return next
    })
  }, [])

  const setQuantity = useCallback((productoId: number, detalle: string, cantidad: number) => {
    setItems((current) => {
      const next = cantidad <= 0
        ? current.filter((entry) => !sameItem(entry, productoId, detalle))
        : current.map((entry) => (sameItem(entry, productoId, detalle) ? { ...entry, cantidad } : entry))
      persist(next)
      return next
    })
  }, [])

  const remove = useCallback((productoId: number, detalle: string) => {
    setItems((current) => {
      const next = current.filter((entry) => !sameItem(entry, productoId, detalle))
      persist(next)
      return next
    })
  }, [])

  const clear = useCallback(() => {
    setItems([])
    persist([])
  }, [])

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      loaded,
      add,
      setQuantity,
      remove,
      clear,
      count: items.reduce((sum, item) => sum + item.cantidad, 0),
      total: items.reduce((sum, item) => sum + item.cantidad * item.precio, 0),
    }),
    [items, loaded, add, setQuantity, remove, clear],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export const useCart = () => useContext(CartContext)
