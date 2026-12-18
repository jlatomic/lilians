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

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setItems(readStorage())
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (!loaded) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      // almacenamiento no disponible: el carrito vive solo en memoria
    }
  }, [items, loaded])

  const add = useCallback((item: CartItemInput, cantidad = 1) => {
    setItems((current) => {
      const existing = current.find((entry) => sameItem(entry, item.productoId, item.detalle))
      if (existing) {
        return current.map((entry) =>
          sameItem(entry, item.productoId, item.detalle) ? { ...entry, cantidad: entry.cantidad + cantidad } : entry,
        )
      }
      return [...current, { ...item, cantidad }]
    })
  }, [])

  const setQuantity = useCallback((productoId: number, detalle: string, cantidad: number) => {
    setItems((current) =>
      cantidad <= 0
        ? current.filter((entry) => !sameItem(entry, productoId, detalle))
        : current.map((entry) => (sameItem(entry, productoId, detalle) ? { ...entry, cantidad } : entry)),
    )
  }, [])

  const remove = useCallback((productoId: number, detalle: string) => {
    setItems((current) => current.filter((entry) => !sameItem(entry, productoId, detalle)))
  }, [])

  const clear = useCallback(() => setItems([]), [])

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
