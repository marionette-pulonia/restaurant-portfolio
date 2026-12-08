import { useState } from 'react'
import { useTheme } from '../context/ThemeContext'
import { meals, promoCodes } from '../data/about'

export default function About() {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const [meal, setMeal] = useState('')
  const [promo, setPromo] = useState('')

  const normalizedMeal = meal.toLocaleLowerCase('en-US').trim().replace(/\s+/g, ' ')
  const mealEntry = Object.entries(meals).find(([name]) =>
    name.toLocaleLowerCase('en-US').replace(/\s+/g, ' ') === normalizedMeal
  )
  const canonicalMeal = mealEntry?.[0] ?? ''
  const price = mealEntry?.[1]
  const normalizedPromo = promo.toUpperCase().trim()
  const promoValid = Boolean(price) && promoCodes.includes(normalizedPromo)

  return (
    <section className="py-10 md:py-14">
      <div className="grid items-stretch gap-5 md:grid-cols-[1.15fr_.85fr]">
        <div className="relative min-h-105 overflow-hidden rounded-4xl shadow-[0_20px_50px_rgba(95,40,65,0.16)] md:min-h-130">
          <img
            src="/image/sweetcake.jpg"
            alt="Our handmade cakes"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-t from-[#26030f]/85 via-[#26030f]/10 to-transparent" />
          <div className="absolute bottom-0 left-0 max-w-lg p-7 md:p-10">
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.28em] text-[#F9FBC3]">Our little sweet story</p>
            <h1 className="m-0 text-4xl font-bold leading-tight text-white md:text-6xl">Made with love,<br />served with joy.</h1>
          </div>
        </div>

        <div className={`flex flex-col justify-between rounded-4xl p-7 md:p-10 ${isDark ? 'border border-[#EF88AD]/20 bg-[#3A0519]/95 text-[#F9FBC3]' : 'border border-[#EF88AD]/30 bg-[#F9FBC3]/95 text-[#3A0519]'}`}>
          <div>
            <span className={`inline-flex rounded-full px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] ${isDark ? 'bg-[#EF88AD]/15 text-[#F9A9C7]' : 'bg-[#EF88AD]/25 text-[#7d2946]'}`}>Since 2020</span>
            <h2 className="mt-5 text-3xl leading-tight md:text-4xl">A cozy place for every sweet moment.</h2>
            <p className="mt-5 leading-7 opacity-80">
              We prepare cakes, desserts and refreshing drinks with carefully chosen ingredients and a generous pinch of creativity. From an everyday coffee to a celebration cake, every order is made to feel special.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-3 gap-3">
            <div className={`rounded-2xl p-4 text-center ${isDark ? 'bg-[#26030f]' : 'bg-white/70'}`}>
              <strong className="block text-2xl text-[#EF88AD]">30+</strong>
              <span className="text-xs opacity-70">Treats</span>
            </div>
            <div className={`rounded-2xl p-4 text-center ${isDark ? 'bg-[#26030f]' : 'bg-white/70'}`}>
              <strong className="block text-2xl text-[#EF88AD]">Fresh</strong>
              <span className="text-xs opacity-70">Daily</span>
            </div>
            <div className={`rounded-2xl p-4 text-center ${isDark ? 'bg-[#26030f]' : 'bg-white/70'}`}>
              <strong className="block text-2xl text-[#EF88AD]">100%</strong>
              <span className="text-xs opacity-70">Made with love</span>
            </div>
          </div>
        </div>
      </div>

      <div className={`mt-5 grid overflow-hidden rounded-4xl md:grid-cols-[.8fr_1.2fr] ${isDark ? 'border border-[#EF88AD]/20 bg-[#26030f]' : 'border border-[#EF88AD]/30 bg-[#F9FBC3]/80'}`}>
        <div className="relative min-h-65 md:min-h-95">
          <img src="/image/donut.jpg" alt="Fresh sweet treats" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-linear-to-r from-transparent to-[#26030f]/30" />
        </div>

        <div className="p-6 md:p-10">
          <p className="mb-2 text-sm font-bold uppercase tracking-[0.22em] text-[#EF88AD]">Sweet finder</p>
          <h2 className={`m-0 text-3xl ${isDark ? 'text-[#F9FBC3]' : 'text-[#3A0519]'}`}>Check a menu price</h2>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className={`mb-2 block text-sm font-semibold ${isDark ? 'text-[#F9FBC3]' : 'text-[#3A0519]'}`}>Menu item</span>
              <input
                value={meal}
                onChange={(event) => setMeal(event.target.value)}
                type="text"
                placeholder="e.g. Honey cake"
                className={`h-12 w-full rounded-2xl border px-4 outline-none transition focus:border-[#EF88AD] focus:ring-2 focus:ring-[#EF88AD]/20 ${isDark ? 'border-[#EF88AD]/30 bg-[#3A0519] placeholder:text-[#F9FBC3]/40' : 'border-[#EF88AD]/50 bg-white/80 placeholder:text-[#3A0519]/40'}`}
              />
            </label>

            <label className="block">
              <span className={`mb-2 block text-sm font-semibold ${isDark ? 'text-[#F9FBC3]' : 'text-[#3A0519]'}`}>Promo code</span>
              <input
                value={promo}
                onChange={(event) => setPromo(event.target.value)}
                type="text"
                placeholder="Enter promo code"
                className={`h-12 w-full rounded-2xl border px-4 uppercase outline-none transition focus:border-[#EF88AD] focus:ring-2 focus:ring-[#EF88AD]/20 ${isDark ? 'border-[#EF88AD]/30 bg-[#3A0519] placeholder:text-[#F9FBC3]/40' : 'border-[#EF88AD]/50 bg-white/80 placeholder:text-[#3A0519]/40'}`}
              />
            </label>
          </div>

          <div className={`mt-4 min-h-24 rounded-2xl p-5 ${isDark ? 'bg-[#A53860]/25' : 'bg-white/70'}`}>
            {!normalizedMeal ? (
              <p className={`m-0 text-sm ${isDark ? 'text-[#F9FBC3]/65' : 'text-[#3A0519]/65'}`}>Type a food name to see its price and any available discount.</p>
            ) : !price ? (
              <p className="m-0 font-semibold text-[#EF88AD]">We couldn't find that item. Please check the spelling.</p>
            ) : (
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className={`m-0 text-sm opacity-70 ${isDark ? 'text-[#F9FBC3]' : 'text-[#3A0519]'}`}>Menu item</p>
                  <p className={`m-0 mt-1 font-bold capitalize ${isDark ? 'text-[#F9FBC3]' : 'text-[#3A0519]'}`}>{canonicalMeal}</p>
                </div>
                <div className="text-right">
                  {promoValid ? (
                    <>
                      <p className="m-0 text-sm text-[#EF88AD] line-through">${price.toFixed(2)}</p>
                      <p className={`m-0 text-3xl font-bold ${isDark ? 'text-[#F9FBC3]' : 'text-[#3A0519]'}`}>${(price * 0.9).toFixed(2)}</p>
                      <p className="m-0 text-xs text-[#EF88AD]">10% promo discount</p>
                    </>
                  ) : (
                    <p className={`m-0 text-3xl font-bold ${isDark ? 'text-[#F9FBC3]' : 'text-[#3A0519]'}`}>${price.toFixed(2)}</p>
                  )}
                </div>
              </div>
            )}
            {normalizedPromo && price && !promoValid && (
              <p className="mb-0 mt-3 text-sm text-[#EF88AD]">This promo code is not available.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
