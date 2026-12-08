import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { theme, toggleTheme } = useTheme()
  const { account, loading } = useAuth()
  const isDark = theme === 'dark'
  const [menuOpen, setMenuOpen] = useState(false)

  const closeMenu = () => setMenuOpen(false)

  return (
    <nav className={`relative mt-3 flex min-h-20 flex-wrap items-center gap-3 rounded-[25px] px-3 shadow-[0_5px_15px_rgba(150,100,120,0.15)] sm:px-4 md:mx-3 md:gap-7.5 ${isDark ? 'bg-[#3a0519]' : 'bg-[#F9FBC3]'}`}>
      <Link to="/" onClick={closeMenu} className="shrink-0">
        <img src="/image/logo.png" alt="Logo" className="h-16 w-16 object-contain sm:h-20 sm:w-20" />
      </Link>

      <button type="button" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen} aria-label="Toggle navigation" className="ml-auto rounded-xl border border-[#EF88AD]/50 px-3 py-2 text-xl text-[#EF88AD] md:hidden">
        {menuOpen ? '✕' : '☰'}
      </button>

      <div className={`${menuOpen ? 'grid' : 'hidden'} w-full gap-2 pb-3 md:flex md:flex-1 md:flex-wrap md:items-center md:gap-7.5 md:pb-0`}>
        <Link onClick={closeMenu} to="/" className="rounded-lg px-2 py-1 text-base text-[#EF88AD] no-underline sm:text-[20px]">Home</Link>
        <Link onClick={closeMenu} to="/menu" className="rounded-lg px-2 py-1 text-base text-[#EF88AD] no-underline sm:text-[20px]">Menu</Link>
        <Link onClick={closeMenu} to="/cake" className="rounded-lg px-2 py-1 text-base text-[#EF88AD] no-underline sm:text-[20px]">Cakes</Link>
        <Link onClick={closeMenu} to="/drinks" className="rounded-lg px-2 py-1 text-base text-[#EF88AD] no-underline sm:text-[20px]">Drinks</Link>
        <Link onClick={closeMenu} to="/icecream" className="rounded-lg px-2 py-1 text-base text-[#EF88AD] no-underline sm:text-[20px]">Ice Cream</Link>
        <Link onClick={closeMenu} to="/about" className="rounded-lg px-2 py-1 text-base text-[#EF88AD] no-underline sm:text-[20px]">About</Link>
        {account && <Link onClick={closeMenu} to="/order" className={`rounded-lg px-3 py-1.5 text-base font-bold no-underline sm:text-[18px] ${isDark ? 'bg-[#EF88AD] text-[#3a0519]' : 'bg-[#8f3b5a] text-white'}`}>Order</Link>}
      </div>

      <div className={`${menuOpen ? 'flex' : 'hidden'} w-full flex-wrap items-center gap-2 pb-3 md:flex md:w-auto md:pb-0 md:ml-auto`}>
        {loading ? (
          <span className="loader"></span>
        ) : account ? (
          <Link onClick={closeMenu} to="/profile" className={`rounded-xl border-2 px-4 py-2 text-center text-base font-bold shadow-md transition duration-200 hover:-translate-y-0.5 sm:text-[18px] ${isDark ? 'border-[#EF88AD] bg-[#EF88AD] text-[#3a0519] hover:bg-[#f5a7c4]' : 'border-[#3a0519] bg-[#3a0519] text-white hover:bg-[#5b1730]'}`}>Profile</Link>
        ) : (
          <>
            <Link onClick={closeMenu} to="/create-account" className={`rounded-xl border-2 px-3 py-2 text-center text-base font-bold shadow-sm transition duration-200 hover:-translate-y-0.5 sm:text-[18px] ${isDark ? 'border-[#EF88AD] text-[#F9FBC3] hover:bg-[#EF88AD] hover:text-[#3a0519]' : 'border-[#EF88AD] text-[#6d2540] hover:bg-[#EF88AD] hover:text-white'}`}>Create Account</Link>
            <Link onClick={closeMenu} to="/login" className={`rounded-xl border-2 px-4 py-2 text-center text-base font-bold shadow-md transition duration-200 hover:-translate-y-0.5 sm:text-[18px] ${isDark ? 'border-[#EF88AD] bg-[#EF88AD] text-[#3a0519] hover:bg-[#f5a7c4]' : 'border-[#3a0519] bg-[#3a0519] text-white hover:bg-[#5b1730]'}`}>Login</Link>
          </>
        )}

        <button
          type="button"
          onClick={toggleTheme}
          className="h-8.5 cursor-pointer rounded-[30px] border-0 bg-linear-to-br from-[#d9c2f0] to-[#b89bd9] px-3 text-sm text-[#3a0519]"
        >
          {isDark ? 'Light' : 'Dark'}
        </button>
      </div>
    </nav>
  )
}
