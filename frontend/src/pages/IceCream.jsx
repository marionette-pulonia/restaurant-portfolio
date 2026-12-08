import { useTheme } from '../context/ThemeContext'
import { iceCreams } from '../data/iceCream'
import AddToCartButton from '../components/AddToCartButton'

export default function IceCream() {
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <section className="py-10">
      <div className="mb-8 text-center">
        <p className={`mb-2 text-sm font-bold uppercase tracking-[0.22em] ${isDark ? 'text-[#F9FBC3]' : 'text-[#EF88AD]'}`}>Cold &amp; creamy</p>
        <h1 className={`text-4xl sm:text-5xl ${isDark ? 'text-[#F9FBC3]' : 'text-[#EF88AD]'}`}>Ice Cream</h1>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {iceCreams.map(([image, name, description, price]) => (
          <article key={name} className="flex flex-col items-center gap-3 rounded-3xl bg-white/20 p-3 sm:flex-row">
            <img src={`/image/${image}`} alt={name} width="144" height="144" loading="lazy" decoding="async" className="h-36 w-full rounded-[18px] object-cover sm:h-36 sm:w-36 sm:shrink-0" />
            <div className={`min-h-36 w-full flex-1 rounded-[18px] p-4 ${isDark ? 'border border-[#EF88AD]/20 bg-[#3a0519]/95' : 'bg-linear-to-br from-[#F9FBC3] via-[#fff5c9] to-[#EF88AD]/35'}`}>
              <h2 className={`text-xl ${isDark ? 'text-[#F9FBC3]' : 'text-[#3A0519]'}`}>{name}</h2>
              <p className={`my-3 text-sm leading-5 ${isDark ? 'text-[#F9FBC3]/90' : 'text-[#3A0519]/85'}`}>{description}</p>
              <h3 className={`text-right text-lg ${isDark ? 'text-[#EF88AD]' : 'text-[#7d2946]'}`}>Price: {price}</h3>
              <AddToCartButton item={{ image, name, price: Number(price.replace('$', '')) }} category="Ice Cream" />
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
