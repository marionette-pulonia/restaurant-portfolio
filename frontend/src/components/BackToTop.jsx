import { useEffect, useState } from 'react'

export default function BackToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    let frameId

    const onScroll = () => {
      if (frameId) return
      frameId = window.requestAnimationFrame(() => {
        setVisible(window.scrollY > 300)
        frameId = null
      })
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (frameId) window.cancelAnimationFrame(frameId)
    }
  }, [])

  if (!visible) return null

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
      className="fixed bottom-5 left-5 z-1000 h-12 w-12 cursor-pointer rounded-full border-0 bg-[#EF88AD] text-2xl text-white shadow-xl"
    >
      ↑
    </button>
  )
}
