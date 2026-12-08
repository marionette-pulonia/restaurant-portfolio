import { Link } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'

export default function Footer() {
  const { theme } = useTheme()

  return (
    <footer className={`mx-[3%] mt-5 rounded-t-[35px] px-5 py-[30px] text-center shadow-[0_-8px_25px_rgba(120,80,100,0.18)] ${theme === 'dark' ? 'bg-[#3A0519]' : 'bg-[#F9FBC3]'}`}>
      <div className="flex flex-wrap items-center justify-center gap-x-[30px] gap-y-2">
        <Link to="/" className="text-[14px] text-[#EF88AD] no-underline">Home</Link>
        <Link to="/menu" className="text-[14px] text-[#EF88AD] no-underline">Menu</Link>
        <Link to="/about" className="text-[14px] text-[#EF88AD] no-underline">About</Link>
        <span className="text-[14px] text-[#EF88AD]">+994 50 123 45 67</span>
        <a href="#" className="text-[14px] text-[#EF88AD] no-underline">© 2026 All Rights Reserved.</a>
      </div>
    </footer>
  )
}
