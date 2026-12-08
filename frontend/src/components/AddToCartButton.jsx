import { useState } from 'react'
import { useTheme } from '../context/ThemeContext'
import { useCart } from '../context/CartContext'

export default function AddToCartButton({ item, category }) {
  const { theme } = useTheme()
  const { addItem } = useCart()
  const [open, setOpen] = useState(false)
  const [quantity, setQuantity] = useState(1)
  const isDark = theme === 'dark'

  const submit = () => {
    addItem({ ...item, category }, quantity)
    setOpen(false)
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="mt-3 w-full rounded-xl bg-[#3a0519] px-4 py-2.5 font-bold text-white shadow-md">Add to Cart</button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true">
          <div className={`w-full max-w-sm rounded-3xl p-6 shadow-2xl ${isDark ? 'bg-[#3a0519] text-[#F9FBC3]' : 'bg-[#F9FBC3] text-[#3a0519]'}`}>
            <div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-bold">Choose quantity</h2><button type="button" onClick={() => setOpen(false)} className="text-2xl">×</button></div>
            <div className="mb-5 flex items-center gap-3">
              <img src={`/image/${item.image}`} alt={item.name} className="h-20 w-20 rounded-xl object-cover" />
              <div><p className="font-bold">{item.name}</p><p className="text-sm opacity-75">${item.price.toFixed(2)}</p></div>
            </div>
            <div className="mb-5 flex items-center justify-center gap-4">
              <button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} className="h-11 w-11 rounded-full border-2 border-[#EF88AD] text-2xl">−</button>
              <input type="number" min="1" max="20" value={quantity} onFocus={(event) => event.currentTarget.select()} onChange={(event) => setQuantity(Math.max(1, Math.min(20, Number(event.target.value) || 1)))} className="w-24 rounded-xl border px-3 py-3 text-center text-lg font-bold" style={{ backgroundColor: '#ffffff', color: '#3a0519', WebkitTextFillColor: '#3a0519', colorScheme: 'light' }} />
              <button type="button" onClick={() => setQuantity((value) => Math.min(20, value + 1))} className="h-11 w-11 rounded-full border-2 border-[#EF88AD] text-2xl">+</button>
            </div>
            <button type="button" onClick={submit} className="w-full rounded-xl bg-[#3a0519] px-5 py-3 font-bold text-white">Add {quantity} to Cart</button>
          </div>
        </div>
      )}
    </>
  )
}
