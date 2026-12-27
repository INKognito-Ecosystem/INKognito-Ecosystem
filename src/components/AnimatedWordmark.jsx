import { useEffect, useState } from 'react'
import { motion } from 'motion/react'

let clientMounted = false

export default function AnimatedWordmark({ moduleWord, accentClassName = 'text-white', inkClassName = 'text-white', className = '' }) {
  const storageKey = `inkognito-wordmark-seen-${moduleWord}`

  const alreadySeen = () => {
    try { return sessionStorage.getItem(storageKey) === '1' } catch { return false }
  }

  const [collapsed, setCollapsed] = useState(() => clientMounted && alreadySeen())
  // Cuando ya se vio antes en esta sesión, ni se monta el motion.span de
  // "INKOGNITO" — ver nota v5 arriba.
  const [skipAnimation, setSkipAnimation] = useState(() => clientMounted && alreadySeen())

  useEffect(() => {
    clientMounted = true

    if (alreadySeen()) {
      setSkipAnimation(true)
      setCollapsed(true)
      return
    }

    const t = setTimeout(() => {
      setCollapsed(true)
      try { sessionStorage.setItem(storageKey, '1') } catch {}
    }, 550)
    return () => clearTimeout(t)
  }, [storageKey])

  const transition = { duration: 0.6, ease: [0.65, 0, 0.35, 1] }

  return (
    <span className={`inline-flex items-baseline ${className}`}>
      {!skipAnimation && (
        <motion.span
          animate={{ width: collapsed ? 0 : 'auto', opacity: collapsed ? 0 : 1 }}
          transition={transition}
          style={{ display: 'inline-block', overflow: 'hidden', whiteSpace: 'nowrap' }}
        >
          <span className={inkClassName}>INK</span>
          <span className={accentClassName}>OGNITO</span>
          {' '}
        </motion.span>
      )}
      <motion.span
        animate={{ x: collapsed ? 0 : 18 }}
        transition={skipAnimation ? { duration: 0 } : transition}
        className={`${accentClassName} whitespace-nowrap`}
      >
        {moduleWord}
      </motion.span>
    </span>
  )
}
