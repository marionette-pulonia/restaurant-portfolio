import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

const money = (value) => `$${value.toFixed(2)}`

export default function CartWidget() {
  const { theme } = useTheme()
  const { items, setQuantity, removeItem, total, count } = useCart()
  const { account } = useAuth()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const isDark = theme === 'dark'

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-40 grid h-16 w-16 place-items-center rounded-full border-2 border-[#EF88AD] bg-[#3a0519] text-2xl text-white shadow-2xl"
        aria-label="Open cart"
      >
        🛒
        {count > 0 && <span className="absolute -right-1 -top-1 grid h-7 min-w-7 place-items-center rounded-full bg-[#EF88AD] px-1 text-xs font-bold text-[#3a0519]">{count}</span>}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 p-3" role="dialog" aria-modal="true">
          <aside className={`flex h-full w-full max-w-sm flex-col rounded-3xl p-5 shadow-2xl ${isDark ? 'bg-[#3a0519] text-[#F9FBC3]' : 'bg-[#F9FBC3] text-[#3a0519]'}`}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold">My Cart</h2>
              <button type="button" onClick={() => setOpen(false)} className="text-3xl leading-none">×</button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto">
              {items.length === 0 ? (
                <p className="rounded-xl border border-[#EF88AD]/40 p-5 text-center opacity-70">Your cart is empty.</p>
              ) : items.map((item) => (
                <article key={item.name} className={`rounded-xl border p-3 ${isDark ? 'border-[#EF88AD]/30 bg-[#26030f]' : 'border-[#EF88AD]/40 bg-white/80'}`}>
                  <div className="flex gap-3">
                    <img src={`/image/${item.image}`} alt="" className="h-16 w-16 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold">{item.name}</p>
                      <p className="text-sm opacity-75">{item.category}</p>
                      <p className="mt-1 font-bold">{money(item.price * item.quantity)}</p>
                    </div>
                    <button type="button" onClick={() => removeItem(item.name)} className="h-fit text-lg text-red-500" aria-label={`Remove ${item.name}`}>🗑</button>
                  </div>
                  <label className="mt-3 flex items-center justify-between text-sm font-bold">
                    Quantity
                    <input
                      type="number"
                      min="1"
                      max="20"
                      value={item.quantity}
                      onFocus={(event) => event.currentTarget.select()}
                      onChange={(event) => setQuantity(item.name, event.target.value)}
                      className="w-20 rounded-lg border px-2 py-2 text-center"
                      style={{ backgroundColor: '#ffffff', color: '#3a0519', WebkitTextFillColor: '#3a0519', colorScheme: 'light' }}
                    />
                  </label>
                </article>
              ))}
            </div>

            <div className="mt-4 border-t border-[#EF88AD]/40 pt-4">
              <div className="mb-4 flex justify-between text-xl font-bold"><span>Total</span><span>{money(total)}</span></div>
              <button type="button" disabled={items.length === 0} onClick={() => { setOpen(false); navigate(account ? '/order' : '/login') }} className="w-full rounded-xl bg-[#3a0519] px-5 py-3 font-bold text-white disabled:opacity-50">{account ? 'Place Order' : 'Log in and Place Order'}</button>
            </div>
          </aside>
        </div>
      )}
    </>
  )
}
