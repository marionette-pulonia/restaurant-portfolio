import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

export default function Login() {
  const { login } = useAuth()
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const navigate = useNavigate()
  const [form, setForm] = useState({ identifier: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
    setError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const result = await login(form.identifier, form.password)
    if (result.status === 1) navigate('/')
    else setError(result.message)
  }

  return (
    <section className={`mx-auto my-10 w-full max-w-130 rounded-3xl border p-6 shadow-xl backdrop-blur-md md:p-8 ${isDark ? 'border-[#EF88AD]/30 bg-[#3a0519]/95 text-[#F9FBC3]' : 'border-[#EF88AD]/40 bg-[#F9FBC3]/95 text-[#3a0519]'}`}>
      <h1 className={`mb-6 text-center text-3xl font-bold ${isDark ? 'text-[#EF88AD]' : 'text-[#3a0519]'}`}>Login</h1>
      <form onSubmit={handleSubmit} className="grid gap-4">
        <label className={`grid gap-2 font-semibold ${isDark ? 'text-[#F9FBC3]' : 'text-[#6d2540]'}`}>Name or Email
          <input className={`rounded-xl border px-4 py-3 outline-none ${isDark ? 'border-[#EF88AD]/50 bg-[#26030f] text-[#F9FBC3] placeholder:text-[#c99aae] focus:border-[#f5a7c4]' : 'border-[#dcb8c7] bg-white text-[#3a0519] focus:border-[#EF88AD]'}`} name="identifier" value={form.identifier} onChange={handleChange} required />
        </label>
        <label className={`grid gap-2 font-semibold ${isDark ? 'text-[#F9FBC3]' : 'text-[#6d2540]'}`}>Password
          <div className="relative">
            <input className={`w-full rounded-xl border px-4 py-3 pr-12 outline-none ${isDark ? 'border-[#EF88AD]/50 bg-[#26030f] text-[#F9FBC3] placeholder:text-[#c99aae] focus:border-[#f5a7c4]' : 'border-[#dcb8c7] bg-white text-[#3a0519] focus:border-[#EF88AD]'}`} type={showPassword ? 'text' : 'password'} name="password" value={form.password} onChange={handleChange} required />
            <button type="button" className={`absolute right-3 top-1/2 -translate-y-1/2 ${isDark ? 'text-[#EF88AD]' : 'text-[#6d2540]'}`} onClick={() => setShowPassword(!showPassword)}>{showPassword ? '◉' : '◎'}</button>
          </div>
        </label>
        {error && <div className="rounded-xl bg-red-100 px-4 py-3 text-center font-bold text-red-700" role="alert">{error}</div>}
        <Link to="/forgot-password" className={`text-right font-bold no-underline ${isDark ? 'text-[#F9FBC3]' : 'text-[#8f3b5a]'}`}>Forgot Password?</Link>
        <button className={`mt-2 cursor-pointer rounded-xl border-2 px-5 py-3 text-lg font-bold shadow-[0_8px_20px_rgba(58,5,25,0.25)] transition duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] ${isDark ? 'border-[#EF88AD] bg-[#EF88AD] text-[#3a0519] hover:bg-[#f5a7c4]' : 'border-[#3a0519] bg-[#3a0519] text-white hover:bg-[#5b1730]'}`} type="submit">Login</button>
      </form>
    </section>
  )
}
