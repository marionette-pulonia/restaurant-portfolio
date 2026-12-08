import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import BackToTop from './BackToTop'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import CartWidget from './CartWidget'

export default function Layout() {
  const { theme } = useTheme()
  const { account } = useAuth()

  return (
    <div
      className="min-h-screen bg-cover bg-center"
      style={{ backgroundImage: `url(${theme === 'dark' ? '/image/darkpink.png' : '/image/pembe.png'})` }}
    >
      <div className="mx-auto flex min-h-screen w-full max-w-300 flex-col px-2 sm:px-4 lg:w-[90%] lg:px-0">
        <Navbar />
        {account && (
          <div className={`mx-3 mt-3 rounded-2xl border px-4 py-3 text-center text-lg font-bold shadow-md sm:text-xl ${theme === 'dark' ? 'border-[#EF88AD]/30 bg-[#3a0519]/95 text-[#F9FBC3]' : 'border-[#EF88AD]/40 bg-[#F9FBC3]/95 text-[#3a0519]'}`}>
            Welcome, {account.name}
          </div>
        )}
        <main className="flex-1">
          <Outlet />
        </main>
        <Footer />
        <BackToTop />
        <CartWidget />
      </div>
    </div>
  )
}
