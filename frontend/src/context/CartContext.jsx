import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useAuth } from './AuthContext'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const { account } = useAuth()
  const storageKey = `restaurant_cart_${account?.id || 'guest'}`
  const [items, setItems] = useState([])

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || '[]')
      setItems(Array.isArray(saved) ? saved : [])
    } catch {
      setItems([])
    }
  }, [storageKey])

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(items))
  }, [items, storageKey])

  const addItem = (item, quantity) => {
    const nextQuantity = Math.max(1, Math.min(20, Number(quantity) || 1))
    setItems((current) => {
      const existing = current.find((entry) => entry.name === item.name)
      if (existing) {
        return current.map((entry) => entry.name === item.name
          ? { ...entry, quantity: Math.min(20, entry.quantity + nextQuantity) }
          : entry)
      }
      return [...current, { ...item, quantity: nextQuantity }]
    })
  }

  const setQuantity = (name, quantity) => {
    const parsedQuantity = Number(quantity)
    if (!Number.isFinite(parsedQuantity) || parsedQuantity < 1) {
      setItems((current) => current.filter((item) => item.name !== name))
      return
    }
    const nextQuantity = Math.min(20, parsedQuantity)
    setItems((current) => current.map((item) => item.name === name ? { ...item, quantity: nextQuantity } : item))
  }

  const removeItem = (name) => setItems((current) => current.filter((item) => item.name !== name))
  const clearCart = () => setItems([])
  const total = useMemo(() => items.reduce((sum, item) => sum + item.price * item.quantity, 0), [items])
  const count = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items])

  return (
    <CartContext.Provider value={{ items, cart: items, addItem, setQuantity, updateItemQuantity: setQuantity, removeItem, clearCart, total, count }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  return useContext(CartContext)
}
