import { cakes } from "../data/cakes";
import { useTheme } from "../context/ThemeContext";
import AddToCartButton from '../components/AddToCartButton'


export default function Cakes() {
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <section className="py-10">
      <h1 className={`mb-8 text-center text-4xl sm:text-5xl ${isDark ? 'text-[#F9FBC3]' : 'text-[#EF88AD]'}`}>Cakes</h1>
      <div className="grid gap-6 sm:grid-cols-2">
        {cakes.map(([image, name, description, price]) => (
          <article key={name} className="flex flex-col items-center gap-3 rounded-[20px] bg-white/20 p-3 sm:flex-row sm:gap-4">
            <img
              src={`/image/${image}`}
              alt={name}
              width="144"
              height="144"
              loading="lazy"
              decoding="async"
              className="h-32 w-32 shrink-0 rounded-full object-cover sm:h-36 sm:w-36"
            />
            <div className={`min-h-36 w-full flex-1 rounded-[20px] p-3 ${isDark ? 'border border-[#EF88AD]/20 bg-[#3a0519]/95' : 'bg-linear-to-b from-[#b89bd95d] via-[#F9FBC35d] to-[#EF88AD5d]'}`}>
              <h2 className={`text-lg ${isDark ? 'text-[#F9FBC3]' : 'text-[#3A0519]'}`}>{name}</h2>
              <p className={`my-3 text-sm leading-5 ${isDark ? 'text-[#F9FBC3]/90' : 'text-[#3A0519]'}`}>{description}</p>
              <h3 className={`text-right ${isDark ? 'text-[#F9FBC3]' : 'text-[#3A0519]'}`}>Price: {price}</h3>
              <AddToCartButton item={{ image, name, price: Number(price.replace('$', '')) }} category="Cakes" />
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
