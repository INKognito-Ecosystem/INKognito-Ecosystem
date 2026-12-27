import { useEffect, useState } from 'react'

let listener = null
let confirmResolver = null

export function ecosystemConfirm(message, opts = {}) {
  if (typeof window === 'undefined' || !listener) return Promise.resolve(false)
  return new Promise((resolve) => {
    confirmResolver = resolve
    listener({
      title: opts.title || 'Confirmar acción',
      message: String(message || ''),
      confirmText: opts.confirmText || 'Confirmar',
      cancelText: opts.cancelText || 'Cancelar',
      danger: Boolean(opts.danger || /borrar|eliminar|quitar|ocultar|desactivar|restaurar/i.test(String(message || ''))),
    })
  })
}

export default function EcosystemConfirmHost() {
  const [state, setState] = useState(null)

  useEffect(() => {
    listener = (payload) => setState(payload)
    return () => { listener = null }
  }, [])

  const close = (ok) => {
    setState(null)
    if (confirmResolver) {
      const r = confirmResolver
      confirmResolver = null
      r(ok)
    }
  }

  if (!state) return null

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      onClick={() => close(false)}
    >
      <div
        className="w-full max-w-sm overflow-hidden rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-sm font-black text-zinc-950">{state.title}</h3>
        <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-zinc-600">{state.message}</p>
        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => close(false)}
            className="rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 cursor-pointer"
          >
            {state.cancelText}
          </button>
          <button
            type="button"
            onClick={() => close(true)}
            className={`rounded-xl px-4 py-2 text-xs font-bold text-white cursor-pointer ${
              state.danger ? 'bg-red-600 hover:bg-red-700' : 'bg-zinc-950 hover:bg-zinc-800'
            }`}
          >
            {state.confirmText}
          </button>
        </div>
      </div>
    </div>
  )
}
