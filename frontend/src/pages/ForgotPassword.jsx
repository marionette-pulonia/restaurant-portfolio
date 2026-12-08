import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { isStrongPassword, passwordPolicyMessage } from '../utils/passwordPolicy'

export default function ForgotPassword() {
  const { requestResetCode, verifyResetCode, resetPassword } = useAuth()
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const requestCode = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')
    const result = await requestResetCode(email)
    if (result.status === 1) {
      setMessage(result.message)
      setStep(2)
    } else setError(result.message)
  }

  const verifyCode = async (event) => {
    event.preventDefault()
    setError('')
    const result = await verifyResetCode(email, code)
    if (result.status === 1) setStep(3)
    else setError(result.message)
  }

  const reset = async (event) => {
    event.preventEvent?.()
    event.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Şifreler birbiriyle aynı değil.')
      return
    }
    if (!isStrongPassword(password)) {
      setError(passwordPolicyMessage)
      return
    }

    const result = await resetPassword(email, code, password)
    if (result.status === 1) {
      setMessage('Şifreniz değiştirildi. Giriş sayfasına yönlendiriliyorsunuz.')
      setTimeout(() => navigate('/login'), 1200)
    } else setError(result.message)
  }

  return (
    <section className={`mx-auto my-10 w-full max-w-[520px] rounded-[28px] border p-6 shadow-xl backdrop-blur-md md:p-8 ${isDark ? 'border-[#EF88AD]/30 bg-[#3a0519]/95 text-[#F9FBC3]' : 'border-[#EF88AD]/40 bg-[#F9FBC3]/95 text-[#3a0519]'}`}>
      <h1 className={`mb-6 text-center text-3xl font-bold ${isDark ? 'text-[#EF88AD]' : 'text-[#3a0519]'}`}>Forgot Password</h1>

      {step === 1 && (
        <form onSubmit={requestCode} className="grid gap-4">
          <label className={`grid gap-2 font-semibold ${isDark ? 'text-[#F9FBC3]' : 'text-[#6d2540]'}`}>Email
            <input type="email" className={`rounded-xl border px-4 py-3 ${isDark ? 'border-[#EF88AD]/50 bg-[#26030f] text-[#F9FBC3]' : 'border-[#dcb8c7] bg-white text-[#3a0519]'}`} value={email} onChange={(event) => setEmail(event.target.value)} required />
          </label>
          {error && <div className="rounded-xl bg-red-100 px-4 py-3 text-center font-bold text-red-700">{error}</div>}
          <button type="submit" className={`rounded-xl border-2 px-5 py-3 font-bold ${isDark ? 'border-[#EF88AD] bg-[#EF88AD] text-[#3a0519]' : 'border-[#3a0519] bg-[#3a0519] text-white'}`}>Send Code</button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={verifyCode} className="grid gap-4">
          <label className={`grid gap-2 font-semibold ${isDark ? 'text-[#F9FBC3]' : 'text-[#6d2540]'}`}>6-Digit Code
            <input className={`rounded-xl border px-4 py-3 ${isDark ? 'border-[#EF88AD]/50 bg-[#26030f] text-[#F9FBC3]' : 'border-[#dcb8c7] bg-white text-[#3a0519]'}`} value={code} onChange={(event) => setCode(event.target.value)} maxLength={6} required />
          </label>
          {message && <div className="rounded-xl bg-green-100 px-4 py-3 text-center font-bold text-green-700">{message}</div>}
          {error && <div className="rounded-xl bg-red-100 px-4 py-3 text-center font-bold text-red-700">{error}</div>}
          <button type="submit" className="rounded-xl bg-[#3a0519] px-5 py-3 font-bold text-white">Verify Code</button>
        </form>
      )}

      {step === 3 && (
        <form onSubmit={reset} className="grid gap-4">
          <label className={`grid gap-2 font-semibold ${isDark ? 'text-[#F9FBC3]' : 'text-[#6d2540]'}`}>New Password
            <div className="relative">
              <input className={`w-full rounded-xl border px-4 py-3 pr-12 ${isDark ? 'border-[#EF88AD]/50 bg-[#26030f] text-[#F9FBC3]' : 'border-[#dcb8c7] bg-white text-[#3a0519]'}`} type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} minLength="12" required />
              <button type="button" className={`absolute right-3 top-1/2 -translate-y-1/2 ${isDark ? 'text-[#EF88AD]' : 'text-[#6d2540]'}`} onClick={() => setShowPassword(!showPassword)}>{showPassword ? '◉' : '◎'}</button>
            </div>
          </label>
          <label className={`grid gap-2 font-semibold ${isDark ? 'text-[#F9FBC3]' : 'text-[#6d2540]'}`}>Confirm Password
            <input type="password" className={`rounded-xl border px-4 py-3 ${isDark ? 'border-[#EF88AD]/50 bg-[#26030f] text-[#F9FBC3]' : 'border-[#dcb8c7] bg-white text-[#3a0519]'}`} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required />
          </label>
          {message && <div className="rounded-xl bg-green-100 px-4 py-3 text-center font-bold text-green-700">{message}</div>}
          {error && <div className="rounded-xl bg-red-100 px-4 py-3 text-center font-bold text-red-700">{error}</div>}
          <button type="submit" className="rounded-xl bg-[#3a0519] px-5 py-3 font-bold text-white">Reset Password</button>
        </form>
      )}
    </section>
  )
}
