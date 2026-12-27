import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Search } from 'lucide-react'

const STORAGE_KEY = 'inkognito-artistas-logo-lupa-visto'

export default function LogoLupaIntro() {
  const [mostrar, setMostrar] = useState(false)
  const decididoRef = useRef(false)
  const primeraVezRef = useRef(false)

  useEffect(() => {
    if (!decididoRef.current) {
      decididoRef.current = true
      try { primeraVezRef.current = localStorage.getItem(STORAGE_KEY) !== '1' } catch { primeraVezRef.current = false }
      if (primeraVezRef.current) {
        try { localStorage.setItem(STORAGE_KEY, '1') } catch {}
      }
    }
    if (!primeraVezRef.current) return

    setMostrar(true)
    const t = setTimeout(() => setMostrar(false), 3400)
    return () => clearTimeout(t)
  }, [])

  return (
    <AnimatePresence>
      {mostrar && (
        <motion.div
          initial={{ opacity: 0, scale: 0.4, x: 6, y: 6, rotate: -15 }}
          animate={{ opacity: 1, scale: 1, x: 0, y: 0, rotate: 0 }}
          exit={{ opacity: 0, scale: 0.6 }}
          transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
          className="absolute -bottom-1 -right-1 z-10 w-6 h-6 rounded-full bg-white border border-gray-200 shadow-md flex items-center justify-center pointer-events-none"
        >
          <Search size={13} className="text-gray-700" strokeWidth={2.5} />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
