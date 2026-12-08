import { Link } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import { cards } from '../data/homeCards'

export default function Home() {
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <section className="flex flex-col gap-10 py-12">
      {cards.map((card) => (
        <div key={card.title} className={`flex items-center gap-8 ${card.reverse ? 'flex-col-reverse md:flex-row-reverse' : 'flex-col md:flex-row'}`}>
          <img src={`/image/${card.image}`} alt={card.title} className="h-64 w-full rounded-[10%] object-cover md:h-80 md:w-[58%]" />
          <div className={`w-full rounded-[10%] p-6 md:w-[42%] ${isDark ? 'border border-[#EF88AD]/20 bg-[#3a0519]/95' : 'bg-[#ffb8d04d]'}`}>
            <h1 className={`mb-4 text-2xl ${isDark ? 'text-[#F9FBC3]' : 'text-[#3A0519]'}`}>{card.title}</h1>
            <p className={`mb-5 leading-6 ${isDark ? 'text-[#F9FBC3]/90' : 'text-[#3A0519]'}`}>{card.text}</p>
            <Link to="/menu" className="text-xl italic text-[#EF88AD] no-underline">More</Link>
          </div>
        </div>
      ))}
    </section>
  )
}
