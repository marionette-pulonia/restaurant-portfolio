import { useMemo, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { orderMenu } from '../data/orderMenu'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

const menu = orderMenu

const money = (value) => `$${value.toFixed(2)}`

function GooglePayIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-7 w-7 shrink-0">
      <path fill="#4285F4" d="M21.6 12.23c0-.71-.06-1.39-.18-2.05H12v3.88h5.38a4.6 4.6 0 0 1-2 3.02v2.5h3.24c1.9-1.75 2.98-4.33 2.98-7.35Z" />
      <path fill="#34A853" d="M12 22c2.7 0 4.97-.9 6.62-2.42l-3.24-2.5c-.9.6-2.04.96-3.38.96-2.61 0-4.82-1.76-5.61-4.13H3.04v2.58A10 10 0 0 0 12 22Z" />
      <path fill="#FBBC05" d="M6.39 13.91A6 6 0 0 1 6.07 12c0-.66.12-1.3.32-1.91V7.51H3.04A10 10 0 0 0 2 12c0 1.61.39 3.14 1.04 4.49l3.35-2.58Z" />
      <path fill="#EA4335" d="M12 5.96c1.47 0 2.79.51 3.83 1.5l2.87-2.87A9.62 9.62 0 0 0 12 2a10 10 0 0 0-8.96 5.51l3.35 2.58C7.18 7.72 9.39 5.96 12 5.96Z" />
    </svg>
  )
}

function ApplePayIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-7 w-7 shrink-0 fill-current">
      <path d="M16.35 12.78c.02 2.17 1.91 2.89 1.93 2.9-.02.05-.3 1.03-.99 2.04-.59.87-1.21 1.73-2.18 1.75-.95.02-1.26-.56-2.35-.56-1.08 0-1.42.54-2.32.58-.93.04-1.64-.94-2.24-1.81-1.22-1.76-2.15-4.97-.9-7.14.62-1.08 1.73-1.77 2.93-1.79.92-.02 1.79.62 2.35.62.56 0 1.61-.77 2.71-.66.46.02 1.75.19 2.58 1.41-.07.04-1.52.89-1.52 2.66ZM14.5 7.42c.5-.61.84-1.45.75-2.29-.72.03-1.59.48-2.11 1.09-.46.53-.86 1.38-.75 2.19.8.06 1.62-.41 2.11-1Z" />
    </svg>
  )
}

export default function Order() {
  const { theme } = useTheme()
  const { account } = useAuth()
  const { items: cartItems, setQuantity: updateCartQuantity, addItem, clearCart } = useCart()
  const isDark = theme === 'dark'
  const [address, setAddress] = useState({ name: account?.name || '', phone: '', line: '', city: '' })
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [successOpen, setSuccessOpen] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [paymentType, setPaymentType] = useState('card')
  const [card, setCard] = useState({ number: '', name: '', expiry: '', cvv: '' })
  const [receipt, setReceipt] = useState(null)
  const [activeCategory, setActiveCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [history, setHistory] = useState([])
  const [historyLoading, setHistoryLoading] = useState(false)

  const filteredMenu = useMemo(() => menu.filter((item) => {
      const matchesCategory = activeCategory === 'All' || item.category === activeCategory
      const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase().trim())
      return matchesCategory && matchesSearch
    }), [activeCategory, search])

  const pageSize = 8
  const pageCount = Math.max(1, Math.ceil(filteredMenu.length / pageSize))
  const visibleMenu = filteredMenu.slice((page - 1) * pageSize, page * pageSize)

  const cart = cartItems
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const setQuantity = (name, value) => {
    const existing = cartItems.find((item) => item.name === name)
    if (value === '') {
      if (existing) updateCartQuantity(name, 0)
      return
    }
    const quantity = Math.max(0, Math.min(20, Number(value) || 0))
    if (quantity === 0) {
      if (existing) updateCartQuantity(name, 0)
      return
    }
    const item = visibleMenu.find((entry) => entry.name === name)
    if (!item) return
    if (existing) updateCartQuantity(name, quantity)
    else addItem(item, quantity)
  }

  const openPayment = (event) => {
    event.preventDefault()
    setError('')
    if (cart.length === 0) return setError('Please choose at least one menu item.')
    if (!address.name.trim() || !address.phone.trim() || !address.line.trim() || !address.city.trim()) {
      return setError('Please fill in all delivery address fields.')
    }
    setPaymentOpen(true)
  }

  const submitOrder = async (event) => {
    event.preventDefault()
    setError('')

    if (paymentType === 'card') {
      const digits = card.number.replace(/\D/g, '')
      if (digits.length < 12 || !card.name.trim() || !/^\d{2}\/\d{2}$/.test(card.expiry) || !/^\d{3,4}$/.test(card.cvv)) {
        setError('Please enter valid card details. Use a test card; do not enter a real card number.')
        return
      }
    }

    setSubmitting(true)
    const cardDigits = card.number.replace(/\D/g, '')
    try {
      const response = await fetch('http://localhost:8000/order.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          items: cart.map(({ name, quantity }) => ({ name, quantity })),
          address,
          payment_type: paymentType,
          payment_last4: paymentType === 'card' ? cardDigits.slice(-4) : null,
          payment_brand: paymentType === 'card' ? (cardDigits.startsWith('4') ? 'Visa' : cardDigits.startsWith('5') ? 'Mastercard' : 'Card') : paymentType
        })
      })
      const result = await response.json()
      if (!response.ok || result.status !== 1) throw new Error(result.message || 'The order could not be placed.')
      setReceipt({
        orderId: result.order_id,
        items: cart.map((item) => ({ name: item.name, quantity: item.quantity, price: item.price })),
        total,
        address: { ...address },
        paymentType,
        createdAt: new Date()
      })
      setPaymentOpen(false)
      setSuccessOpen(true)
      clearCart()
      setCard({ number: '', name: '', expiry: '', cvv: '' })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  const loadHistory = async () => {
    setHistoryOpen(true)
    setHistoryLoading(true)
    setError('')
    try {
      const response = await fetch('http://localhost:8000/order.php', {
        credentials: 'include'
      })
      const result = await response.json()
      if (!response.ok || result.status !== 1) throw new Error(result.message || 'Could not load order history.')
      setHistory(result.orders || [])
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setHistoryLoading(false)
    }
  }

  const fieldClass = `w-full rounded-xl border px-4 py-3 outline-none focus:ring-2 focus:ring-[#EF88AD] ${isDark ? 'border-[#EF88AD]/50 bg-[#26030f] text-[#F9FBC3]' : 'border-[#dcb8c7] bg-white text-[#3a0519]'}`

  return (
    <section className="py-10">
      <div className="mb-8 flex flex-wrap items-center justify-center gap-4">
        <h1 className={`text-4xl font-bold sm:text-5xl ${isDark ? 'text-[#F9FBC3]' : 'text-[#EF88AD]'}`}>Order</h1>
        <button type="button" onClick={loadHistory} className={`rounded-xl border-2 px-4 py-2 font-bold ${isDark ? 'border-[#EF88AD] text-[#F9FBC3]' : 'border-[#8f3b5a] text-[#3a0519]'}`}>Order History</button>
      </div>

      <form onSubmit={openPayment} className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="grid gap-3">
          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <input
              type="search"
              value={search}
              onChange={(event) => { setSearch(event.target.value); setPage(1) }}
              placeholder="Search menu"
              className={fieldClass}
            />
            <select
              value={activeCategory}
              onChange={(event) => { setActiveCategory(event.target.value); setPage(1) }}
              className={fieldClass}
            >
              {['All', 'Menu', 'Cakes', 'Drinks', 'Ice Cream'].map((category) => <option key={category}>{category}</option>)}
            </select>
          </div>

          {visibleMenu.map((item) => (
            <article key={`${item.category}-${item.name}`} className={`flex items-center gap-3 rounded-2xl border p-3 ${isDark ? 'border-[#EF88AD]/20 bg-[#3a0519]/95' : 'border-[#EF88AD]/25 bg-white/75'}`}>
              <img src={`/image/${item.image}`} alt="" className="h-16 w-16 rounded-full object-cover" />
              <div className="min-w-0 flex-1">
                <p className={`truncate font-bold ${isDark ? 'text-[#F9FBC3]' : 'text-[#3a0519]'}`}>{item.name}</p>
                <p className={`text-sm ${isDark ? 'text-[#EF88AD]' : 'text-[#7d2946]'}`}>{item.category} · {money(item.price)}</p>
              </div>
              <input
                aria-label={`Quantity for ${item.name}`}
                type="number"
                min="0"
                max="20"
                value={cartItems.find((entry) => entry.name === item.name)?.quantity || ''}
                onFocus={(event) => event.currentTarget.select()}
                onChange={(event) => setQuantity(item.name, event.target.value)}
                className="w-20 rounded-xl border border-[#EF88AD]/50 px-3 py-2 text-center text-base font-bold"
                style={{ backgroundColor: '#ffffff', color: '#3a0519', WebkitTextFillColor: '#3a0519', colorScheme: 'light' }}
              />
            </article>
          ))}
          {filteredMenu.length === 0 && <p className={`rounded-xl border p-5 text-center ${isDark ? 'border-[#EF88AD]/30 text-[#F9FBC3]' : 'border-[#EF88AD]/40 text-[#3a0519]'}`}>No menu items found.</p>}
          {filteredMenu.length > pageSize && (
            <div className="flex items-center justify-between gap-3">
              <button type="button" disabled={page === 1} onClick={() => setPage((current) => Math.max(1, current - 1))} className="rounded-xl border border-[#EF88AD]/50 px-4 py-2 font-bold disabled:opacity-40">Previous</button>
              <span className={isDark ? 'text-[#F9FBC3]' : 'text-[#3a0519]'}>{page} / {pageCount}</span>
              <button type="button" disabled={page === pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))} className="rounded-xl border border-[#EF88AD]/50 px-4 py-2 font-bold disabled:opacity-40">Next</button>
            </div>
          )}
        </div>

        <aside className={`h-fit rounded-3xl border p-5 shadow-xl lg:sticky lg:top-5 ${isDark ? 'border-[#EF88AD]/30 bg-[#3a0519]/95 text-[#F9FBC3]' : 'border-[#EF88AD]/40 bg-[#F9FBC3]/95 text-[#3a0519]'}`}>
          <h2 className="mb-4 text-2xl font-bold">Delivery Details</h2>
          <div className="grid gap-3">
            <input className={fieldClass} placeholder="Full name" value={address.name} onChange={(e) => setAddress({ ...address, name: e.target.value })} />
            <input className={fieldClass} placeholder="Phone number" value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} />
            <input className={fieldClass} placeholder="City / district" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} />
            <textarea className={fieldClass} rows="3" placeholder="Full address" value={address.line} onChange={(e) => setAddress({ ...address, line: e.target.value })} />
          </div>
          <div className="my-5 border-t border-[#EF88AD]/30 pt-4">
            {cart.map((item) => <div key={item.name} className="flex justify-between gap-2 text-sm"><span>{item.quantity} × {item.name}</span><b>{money(item.price * item.quantity)}</b></div>)}
            <div className="mt-4 flex justify-between text-xl font-bold"><span>Total</span><span>{money(total)}</span></div>
          </div>
          {error && <div className="mb-3 rounded-xl bg-red-100 px-3 py-2 text-center font-bold text-red-700">{error}</div>}
          <button type="submit" className="w-full rounded-xl bg-[#3a0519] px-5 py-3 font-bold text-white shadow-md hover:bg-[#5b1730]">Proceed to Payment</button>
        </aside>
      </form>

      {paymentOpen && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true">
          <div className={`max-h-[92vh] w-full max-w-md overflow-y-auto rounded-[28px] p-6 shadow-2xl ${isDark ? 'bg-[#3a0519] text-[#F9FBC3]' : 'bg-[#F9FBC3] text-[#3a0519]'}`}>
            <div className="mb-5 flex items-center justify-between"><h2 className="text-2xl font-bold">Payment</h2><button type="button" onClick={() => setPaymentOpen(false)} className="text-2xl">×</button></div>
            <div className="mb-5 grid grid-cols-3 gap-2">
              {[['card', 'Card'], ['google', 'Google Pay'], ['apple', 'Apple Pay']].map(([value, label]) => {
                const icon = value === 'card' ? <span className="text-xl" aria-hidden="true">💳</span> : value === 'google' ? <GooglePayIcon /> : <ApplePayIcon />
                return (
                  <button key={value} type="button" onClick={() => setPaymentType(value)} className={`flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl border-2 px-2 py-2 font-bold ${paymentType === value ? 'border-[#EF88AD] bg-[#EF88AD] text-[#3a0519]' : 'border-[#EF88AD]/40'}`}>
                    {icon}<span className="text-xs">{label}</span>
                  </button>
                )
              })}
            </div>
            {paymentType === 'card' ? (
              <form onSubmit={submitOrder} className="grid gap-3">
                <input className={fieldClass} placeholder="Cardholder name" value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} />
                <input className={fieldClass} inputMode="numeric" maxLength="19" placeholder="Card number (test only)" value={card.number} onChange={(e) => setCard({ ...card, number: e.target.value.replace(/[^0-9 ]/g, '') })} />
                <div className="grid grid-cols-2 gap-3">
                  <input className={fieldClass} maxLength="5" placeholder="MM/YY" value={card.expiry} onChange={(e) => setCard({ ...card, expiry: e.target.value })} />
                  <input className={fieldClass} type="password" inputMode="numeric" maxLength="4" placeholder="CVV" value={card.cvv} onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '') })} />
                </div>
                {error && <div className="rounded-xl bg-red-100 px-3 py-2 text-center font-bold text-red-700">{error}</div>}
                <button type="submit" disabled={submitting} className="mt-2 rounded-xl bg-[#3a0519] px-5 py-3 font-bold text-white disabled:opacity-60">{submitting ? 'Processing...' : `Pay ${money(total)} & Place Order`}</button>
              </form>
            ) : (
              <div className="grid gap-4">
                <p className="text-center text-sm opacity-80">This demo confirms the selected wallet option. A real Google Pay or Apple Pay integration requires merchant credentials.</p>
                {error && <div className="rounded-xl bg-red-100 px-3 py-2 text-center font-bold text-red-700">{error}</div>}
                <button type="button" onClick={submitOrder} disabled={submitting} className="rounded-xl bg-black px-5 py-4 font-bold text-white disabled:opacity-60">{submitting ? 'Processing...' : `Pay ${money(total)} with ${paymentType === 'google' ? 'Google Pay' : 'Apple Pay'}`}</button>
              </div>
            )}
          </div>
        </div>
      )}

      {successOpen && receipt && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true">
          <article className={`w-full max-w-md rounded-[28px] p-5 shadow-2xl sm:p-7 ${isDark ? 'bg-[#3a0519] text-[#F9FBC3]' : 'bg-[#F9FBC3] text-[#3a0519]'}`}>
            <div className="mb-4 text-center">
              <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-green-500 text-3xl text-white">✓</div>
              <h2 className="text-2xl font-bold">Order received!</h2>
              <p className="mt-1 text-sm opacity-80">Thank you, {receipt.address.name}</p>
            </div>

            <div id="order-receipt" className="rounded-sm bg-white px-5 py-6 text-[#242424] shadow-lg">
              <header className="border-b-2 border-dashed border-gray-300 pb-4 text-center">
                <h3 className="text-2xl font-black uppercase tracking-wide">Sweet &amp; Cozy Restaurant</h3>
                <p className="mt-1 text-xs tracking-[0.18em] text-gray-600">ORDER RECEIPT</p>
              </header>

              <div className="grid grid-cols-2 gap-x-3 border-b border-dashed border-gray-300 py-3 text-xs">
                <div><b>Order:</b> #{String(receipt.orderId).padStart(5, '0')}</div>
                <div className="text-right"><b>Date:</b> {receipt.createdAt.toLocaleDateString()}</div>
                <div className="col-span-2 mt-1 text-right"><b>Time:</b> {receipt.createdAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
              </div>

              <div className="divide-y divide-dashed divide-gray-300 py-2">
                {receipt.items.map((item) => (
                  <div key={item.name} className="grid grid-cols-[1fr_auto] gap-3 py-2 text-sm">
                    <div><b>{item.quantity} ×</b> {item.name}</div>
                    <b>{money(item.quantity * item.price)}</b>
                  </div>
                ))}
              </div>

              <div className="border-t-2 border-dashed border-gray-300 pt-3">
                <div className="flex justify-between text-lg font-black"><span>TOTAL</span><span>{money(receipt.total)}</span></div>
                <div className="mt-2 flex justify-between text-xs text-gray-600">
                  <span>Payment</span>
                  <b className="uppercase">{receipt.paymentType === 'google' ? 'Google Pay' : receipt.paymentType === 'apple' ? 'Apple Pay' : 'Card'}</b>
                </div>
              </div>

              <footer className="mt-5 border-t border-dashed border-gray-300 pt-3 text-center text-xs text-gray-600">
                <p>Thank you for your order!</p>
                <p className="mt-1">{receipt.address.city} · {receipt.address.phone}</p>
                <div className="mt-3 flex flex-col items-center">
                  <QRCodeSVG
                    value={`Sweet & Cozy Restaurant | Order #${receipt.orderId} | Total ${money(receipt.total)} | ${receipt.createdAt.toISOString()}`}
                    size={88}
                    level="M"
                    marginSize={1}
                  />
                  <p className="mt-1 text-[10px]">SCAN ORDER #{String(receipt.orderId).padStart(5, '0')}</p>
                </div>
              </footer>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <button type="button" onClick={() => window.print()} className="rounded-xl border-2 border-[#EF88AD] px-4 py-3 font-bold">Print Receipt</button>
              <button type="button" onClick={() => setSuccessOpen(false)} className="rounded-xl bg-[#3a0519] px-4 py-3 font-bold text-white">Done</button>
            </div>
          </article>
        </div>
      )}

      {historyOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true">
          <div className={`max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-3xl p-5 shadow-2xl ${isDark ? 'bg-[#3a0519] text-[#F9FBC3]' : 'bg-[#F9FBC3] text-[#3a0519]'}`}>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-2xl font-bold">Order History</h2>
              <button type="button" onClick={() => setHistoryOpen(false)} className="text-3xl leading-none">×</button>
            </div>
            {historyLoading ? (
              <p className="py-8 text-center">Loading orders...</p>
            ) : history.length === 0 ? (
              <p className="rounded-xl border border-[#EF88AD]/40 p-6 text-center opacity-75">No previous orders found.</p>
            ) : history.map((order) => (
              <article key={order.id} className={`mb-4 rounded-2xl border p-4 ${isDark ? 'border-[#EF88AD]/30 bg-[#26030f]' : 'border-[#EF88AD]/40 bg-white/85'}`}>
                <div className="mb-3 flex items-start justify-between gap-3 border-b border-dashed border-[#EF88AD]/40 pb-3">
                  <div><b>Order #{String(order.id).padStart(5, '0')}</b><p className="text-xs opacity-70">{new Date(order.created_at).toLocaleString()}</p></div>
                  <b className="text-lg">${Number(order.total).toFixed(2)}</b>
                </div>
                <div className="space-y-1">
                  {(order.items || []).map((item) => (
                    <div key={`${order.id}-${item.item_name}`} className="flex justify-between gap-3 text-sm">
                      <span>{item.quantity} × {item.item_name}</span>
                      <b>${(Number(item.unit_price) * Number(item.quantity)).toFixed(2)}</b>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-xs opacity-70">Payment: {order.payment_type === 'google' ? 'Google Pay' : order.payment_type === 'apple' ? 'Apple Pay' : 'Card'} · {order.status}</p>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
