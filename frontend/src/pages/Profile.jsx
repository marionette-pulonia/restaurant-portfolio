import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { isStrongPassword, passwordPolicyMessage } from '../utils/passwordPolicy'

export default function Profile() {
  const { account, updateProfile, logout } = useAuth()
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const navigate = useNavigate()
  const [editing, setEditing] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    name: account?.name || '',
    email: account?.email || '',
    password: '',
    photo: account?.photo || ''
  })

  if (!account) {
    navigate('/login')
    return null
  }

  const handlePhoto = (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => setForm((current) => ({ ...current, photo: reader.result }))
    reader.readAsDataURL(file)
  }

  const handleSave = async (event) => {
    event.preventDefault()
    setError('')
    if (form.password && !isStrongPassword(form.password)) {
      setError(passwordPolicyMessage)
      return
    }
    const result = await updateProfile(form)
    if (result.status === 1) {
      setEditing(false)
      setForm((current) => ({ ...current, password: '' }))
    } else {
      setError(result.message)
    }
  }

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <section className={`mx-auto my-10 w-full max-w-xl rounded-3xl border p-6 shadow-xl backdrop-blur-md md:p-8 ${isDark ? 'border-[#EF88AD]/30 bg-[#3a0519]/95 text-[#F9FBC3]' : 'border-[#EF88AD]/40 bg-[#F9FBC3]/95 text-[#3a0519]'}`}>
      <h1 className={`mb-6 text-center text-3xl font-bold ${isDark ? 'text-[#EF88AD]' : 'text-[#3a0519]'}`}>Profile</h1>
      <div className="flex flex-col items-center gap-5">
        <img src={account.photo || '/image/logo.png'} alt="Profile" className="h-32 w-32 rounded-full border-4 border-[#EF88AD] object-cover" />
        {!editing ? (
          <>
            <div className="text-center">
              <p className={`text-2xl font-bold ${isDark ? 'text-[#F9FBC3]' : 'text-[#3a0519]'}`}>{account.name}</p>
              <p className={isDark ? 'text-[#EF88AD]' : 'text-[#6d2540]'}>{account.email}</p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <button type="button" className="rounded-xl border-2 border-[#EF88AD] bg-[#8f3b5a] px-5 py-3 font-bold text-white" onClick={() => setEditing(true)}>Edit Profile</button>
              <button type="button" className="rounded-xl bg-[#3a0519] px-5 py-3 font-bold text-white" onClick={handleLogout}>Logout</button>
            </div>
          </>
        ) : (
          <form onSubmit={handleSave} className="grid w-full gap-4">
            <label className={`grid gap-2 font-semibold ${isDark ? 'text-[#F9FBC3]' : 'text-[#6d2540]'}`}>Profile Photo
              <input type="file" accept="image/*" onChange={handlePhoto} className={`rounded-xl border p-2 ${isDark ? 'border-[#EF88AD]/50 bg-[#26030f] text-[#F9FBC3]' : 'border-[#dcb8c7] bg-white'}`} />
            </label>
            <label className={`grid gap-2 font-semibold ${isDark ? 'text-[#F9FBC3]' : 'text-[#6d2540]'}`}>Name
              <input className={`rounded-xl border px-4 py-3 ${isDark ? 'border-[#EF88AD]/50 bg-[#26030f] text-[#F9FBC3]' : 'border-[#dcb8c7] bg-white text-[#3a0519]'}`} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
            </label>
            <label className={`grid gap-2 font-semibold ${isDark ? 'text-[#F9FBC3]' : 'text-[#6d2540]'}`}>Email
              <input type="email" className={`rounded-xl border px-4 py-3 ${isDark ? 'border-[#EF88AD]/50 bg-[#26030f] text-[#F9FBC3]' : 'border-[#dcb8c7] bg-white text-[#3a0519]'}`} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
            </label>
            <label className={`grid gap-2 font-semibold ${isDark ? 'text-[#F9FBC3]' : 'text-[#6d2540]'}`}>New Password
              <div className="relative">
                <input className={`w-full rounded-xl border px-4 py-3 pr-12 ${isDark ? 'border-[#EF88AD]/50 bg-[#26030f] text-[#F9FBC3]' : 'border-[#dcb8c7] bg-white text-[#3a0519]'}`} type={showPassword ? 'text' : 'password'} value={form.password} placeholder="Blank keeps your password" onChange={(event) => setForm({ ...form, password: event.target.value })} minLength="12" />
                <button type="button" className={`absolute right-3 top-1/2 -translate-y-1/2 ${isDark ? 'text-[#EF88AD]' : 'text-[#6d2540]'}`} onClick={() => setShowPassword(!showPassword)}>{showPassword ? '◉' : '◎'}</button>
              </div>
            </label>
            {error && <div className="rounded-xl bg-red-100 px-4 py-3 text-center font-bold text-red-700">{error}</div>}
            <div className="flex gap-3">
              <button type="submit" className="flex-1 rounded-xl bg-[#3a0519] px-5 py-3 font-bold text-white">Save</button>
              <button type="button" className="flex-1 rounded-xl bg-gray-200 px-5 py-3 font-bold text-[#3a0519]" onClick={() => setEditing(false)}>Cancel</button>
            </div>
          </form>
        )}
      </div>
    </section>
  )
}
