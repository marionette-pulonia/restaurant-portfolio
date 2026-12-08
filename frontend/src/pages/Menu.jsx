import { useState } from 'react'
import { items } from '../data/menu'
import { useTheme } from '../context/ThemeContext'
import AddToCartButton from '../components/AddToCartButton'



export default function Menu() {
  const [dollar, setDollar] = useState('9.50')
  const azn = (Number(dollar) * 1.7).toFixed(2)
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <section className="py-10">
      <h1 className={`mb-8 text-center text-4xl sm:text-5xl ${isDark ? 'text-[#F9FBC3]' : 'text-[#EF88AD]'}`}>Menu</h1>
      <div className="grid gap-6 sm:grid-cols-2">
        {items.map(([image, name, description, price]) => (
          <article
            key={name}
            className="flex flex-col items-center gap-3 rounded-[20px] bg-white/20 p-3 sm:flex-row sm:items-center sm:gap-4"
          >
            <img
              src={`/image/${image}`}
              alt={name}
              width="128"
              height="128"
              loading="lazy"
              decoding="async"
              className="h-28 w-28 shrink-0 rounded-full object-cover sm:h-32 sm:w-32"
            />
            <div className={`min-h-36 w-full flex-1 rounded-[20px] p-3 ${isDark ? 'border border-[#EF88AD]/20 bg-[#3a0519]/95' : 'bg-linear-to-b from-[#b89bd95d] via-[#F9FBC35d] to-[#EF88AD5d]'}`}>
              <h2 className={`text-lg ${isDark ? 'text-[#F9FBC3]' : 'text-[#3A0519]'}`}>{name}</h2>
              <p className={`my-2 text-sm leading-5 ${isDark ? 'text-[#F9FBC3]/90' : 'text-[#3A0519]'}`}>{description}</p>
              <h3 className={`text-right ${isDark ? 'text-[#F9FBC3]' : 'text-[#3A0519]'}`}>Price: ${price}</h3>
              <AddToCartButton item={{ image, name, price: Number(price) }} category="Menu" />
            </div>
          </article>
        ))}
      </div>

      <div className="mt-8 flex justify-center">
        <div className={`w-full max-w-xs rounded-[20px] p-5 ${isDark ? 'border border-[#EF88AD]/20 bg-[#3a0519] text-[#F9FBC3]' : 'bg-[#F9FBC3]/80 text-[#3A0519]'}`}>
          <h3 className="mb-3 text-lg">USD → AZN</h3>
          <div className="flex gap-2">
            <input type="number" value={dollar} onChange={(event) => setDollar(event.target.value)} className={`w-full rounded px-2 ${isDark ? 'border border-[#EF88AD]/50 bg-[#26030f] text-[#F9FBC3]' : 'bg-white text-[#3A0519]'}`} />
            <button type="button" onClick={() => setDollar(dollar)} className="rounded bg-[#EF88AD] px-3 text-[#3A0519]">Convert</button>
          </div>
          <p className="mt-3 text-lg">{azn} ₼</p>
        </div>
      </div>
    </section>
  )
}
