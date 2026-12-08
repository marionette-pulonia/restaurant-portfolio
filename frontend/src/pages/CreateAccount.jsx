import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { isStrongPassword, passwordPolicyMessage } from '../utils/passwordPolicy'

export default function CreateAccount() {
  const { requestRegistrationCode, verifyRegistrationCode } = useAuth()
  const navigate = useNavigate()
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' })
  const [code, setCode] = useState('')
  const [step, setStep] = useState(1)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
    setError('')
  }

  const sendCode = async (event) => {
    event.preventDefault()

    if (!isStrongPassword(form.password)) {
      setError(passwordPolicyMessage)
      return
    }
    if (form.password !== form.confirmPassword) {
      setError('Şifreler birbiriyle aynı değil.')
      return
    }

    setSubmitting(true)
    setError('')
    setMessage('')
    const result = await requestRegistrationCode(form.name, form.email, form.password)
    setSubmitting(false)

    if (result.status === 1) {
      setMessage(result.message)
      setStep(2)
    } else {
      setError(result.message)
    }
  }

  const verifyCode = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    const result = await verifyRegistrationCode(form.email, code)
    setSubmitting(false)

    if (result.status === 1) navigate('/')
    else setError(result.message)
  }

  return (
    <section className={`mx-auto my-10 w-full max-w-[520px] rounded-[28px] border p-6 shadow-xl backdrop-blur-md md:p-8 ${isDark ? 'border-[#EF88AD]/30 bg-[#3a0519]/95 text-[#F9FBC3]' : 'border-[#EF88AD]/40 bg-[#F9FBC3]/95 text-[#3a0519]'}`}>
      <h1 className={`mb-6 text-center text-3xl font-bold ${isDark ? 'text-[#EF88AD]' : 'text-[#3a0519]'}`}>Create Account</h1>

      {step === 1 ? (
        <form onSubmit={sendCode} className="grid gap-4">
          <label className={`grid gap-2 font-semibold ${isDark ? 'text-[#F9FBC3]' : 'text-[#6d2540]'}`}>Name
            <input className={`rounded-xl border px-4 py-3 outline-none ${isDark ? 'border-[#EF88AD]/50 bg-[#26030f] text-[#F9FBC3] focus:border-[#f5a7c4]' : 'border-[#dcb8c7] bg-white text-[#3a0519] focus:border-[#EF88AD]'}`} name="name" value={form.name} onChange={handleChange} required />
          </label>
          <label className={`grid gap-2 font-semibold ${isDark ? 'text-[#F9FBC3]' : 'text-[#6d2540]'}`}>Email
            <input className={`rounded-xl border px-4 py-3 outline-none ${isDark ? 'border-[#EF88AD]/50 bg-[#26030f] text-[#F9FBC3] focus:border-[#f5a7c4]' : 'border-[#dcb8c7] bg-white text-[#3a0519] focus:border-[#EF88AD]'}`} type="email" name="email" value={form.email} onChange={handleChange} required />
          </label>
          <label className={`grid gap-2 font-semibold ${isDark ? 'text-[#F9FBC3]' : 'text-[#6d2540]'}`}>Password
            <div className="relative">
              <input className={`w-full rounded-xl border px-4 py-3 pr-12 outline-none ${isDark ? 'border-[#EF88AD]/50 bg-[#26030f] text-[#F9FBC3] focus:border-[#f5a7c4]' : 'border-[#dcb8c7] bg-white text-[#3a0519] focus:border-[#EF88AD]'}`} type={showPassword ? 'text' : 'password'} name="password" value={form.password} onChange={handleChange} minLength="12" required />
              <button type="button" className={`absolute right-3 top-1/2 -translate-y-1/2 ${isDark ? 'text-[#EF88AD]' : 'text-[#6d2540]'}`} onClick={() => setShowPassword(!showPassword)}>{showPassword ? '◉' : '◎'}</button>
            </div>
          </label>
          <label className={`grid gap-2 font-semibold ${isDark ? 'text-[#F9FBC3]' : 'text-[#6d2540]'}`}>Confirm Password
            <input className={`rounded-xl border px-4 py-3 outline-none ${isDark ? 'border-[#EF88AD]/50 bg-[#26030f] text-[#F9FBC3] focus:border-[#f5a7c4]' : 'border-[#dcb8c7] bg-white text-[#3a0519] focus:border-[#EF88AD]'}`} type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} required />
          </label>
          {error && <div className="rounded-xl bg-red-100 px-4 py-3 text-center font-bold text-red-700" role="alert">{error}</div>}
          <button className={`mt-2 cursor-pointer rounded-xl border-2 px-5 py-3 text-lg font-bold disabled:opacity-60 ${isDark ? 'border-[#EF88AD] bg-[#EF88AD] text-[#3a0519]' : 'border-[#EF88AD] bg-[#3a0519] text-white'}`} type="submit" disabled={submitting}>{submitting ? 'Kod gönderiliyor...' : 'Send Verification Code'}</button>
        </form>
      ) : (
        <form onSubmit={verifyCode} className="grid gap-4">
          <p className="text-center font-semibold">{message}</p>
          <p className={`text-center text-sm ${isDark ? 'text-[#EF88AD]' : 'text-[#6d2540]'}`}>{form.email}</p>
          <label className={`grid gap-2 font-semibold ${isDark ? 'text-[#F9FBC3]' : 'text-[#6d2540]'}`}>6-Digit Verification Code
            <input className={`rounded-xl border px-4 py-3 text-center text-2xl tracking-[0.5em] outline-none ${isDark ? 'border-[#EF88AD]/50 bg-[#26030f] text-[#F9FBC3]' : 'border-[#dcb8c7] bg-white text-[#3a0519]'}`} value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))} maxLength={6} inputMode="numeric" required />
          </label>
          {error && <div className="rounded-xl bg-red-100 px-4 py-3 text-center font-bold text-red-700" role="alert">{error}</div>}
          <button className={`mt-2 cursor-pointer rounded-xl border-2 px-5 py-3 text-lg font-bold disabled:opacity-60 ${isDark ? 'border-[#EF88AD] bg-[#EF88AD] text-[#3a0519]' : 'border-[#EF88AD] bg-[#3a0519] text-white'}`} type="submit" disabled={submitting || code.length !== 6}>{submitting ? 'Doğrulanıyor...' : 'Verify Email & Create Account'}</button>
          <button type="button" className={`text-center font-bold underline ${isDark ? 'text-[#EF88AD]' : 'text-[#6d2540]'}`} onClick={() => { setStep(1); setCode(''); setError(''); setMessage('') }}>Change Email or Resend</button>
        </form>
      )}
    </section>
  )
}
