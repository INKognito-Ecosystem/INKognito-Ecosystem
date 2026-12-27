import { useEffect, useRef, useState } from 'react'
import { ChevronDown, X } from 'lucide-react'
import { normalize } from '../../data/colombiaGeo'

export default function ComboboxBuscable({ value, onChange, options, placeholder, disabled, inputClassName, labelFor }) {
  const getLabel = labelFor || ((v) => v)
  const textoInicial = (v) => (v ? getLabel(v) : '')
  const [texto, setTexto] = useState(textoInicial(value))
  const [filtro, setFiltro] = useState('')
  const [abierto, setAbierto] = useState(false)
  const wrapRef = useRef(null)

  useEffect(() => { setTexto(textoInicial(value)) }, [value])

  useEffect(() => {
    const onClickFuera = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setAbierto(false)
    }
    document.addEventListener('mousedown', onClickFuera)
    return () => document.removeEventListener('mousedown', onClickFuera)
  }, [])

  const q = normalize(filtro.trim())
  const filtradas = q === '' ? options : options.filter((o) => normalize(getLabel(o)).includes(q))

  const abrir = () => { setFiltro(''); setAbierto(true) }

  const cerrarYValidar = () => {
    setAbierto(false)
    if (texto.trim() === '') { setTexto(''); if (value !== '') onChange(''); return }
    const match = options.find((o) => normalize(getLabel(o)) === normalize(texto))
    if (match) { setTexto(textoInicial(match)); if (match !== value) onChange(match) }
    else setTexto(textoInicial(value))
  }

  const alternar = () => { if (abierto) cerrarYValidar(); else abrir() }

  const elegir = (opcion) => {
    setTexto(textoInicial(opcion))
    setFiltro('')
    onChange(opcion)
    setAbierto(false)
  }

  return (
    <div className="relative" ref={wrapRef}>
      <div className="relative">
        <input
          type="text"
          disabled={disabled}
          value={texto}
          onChange={(e) => {
            setTexto(e.target.value)
            setFiltro(e.target.value)
            setAbierto(true)
            if (e.target.value === '') onChange('')
          }}
          onFocus={(e) => { abrir(); e.target.select() }}
          onBlur={cerrarYValidar}
          placeholder={placeholder}
          className={inputClassName}
          style={texto ? { paddingRight: '2.75rem' } : undefined}
          autoComplete="off"
        />
        {texto && !disabled && (
          <button
            type="button"
            aria-label="Limpiar"
            onMouseDown={(e) => {
              e.preventDefault()
              setTexto('')
              if (value !== '') onChange('')
            }}
            className="absolute right-8 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={14} />
          </button>
        )}
        {!disabled && (
          <button
            type="button"
            aria-label={abierto ? 'Ocultar opciones' : 'Desplegar opciones'}
            onMouseDown={(e) => { e.preventDefault(); alternar() }}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400"
          >
            <ChevronDown size={15} className={`transition-transform ${abierto ? 'rotate-180' : ''}`} />
          </button>
        )}
      </div>

      {abierto && !disabled && (
        <div className="absolute z-20 mt-1 w-full max-h-56 overflow-y-auto bg-white border border-gray-200 rounded-lg shadow-lg">
          {filtradas.length > 0 ? filtradas.slice(0, 80).map((o) => (
            <button
              key={o}
              type="button"
              // onMouseDown (no onClick) + preventDefault: dispara ANTES del
              // blur del input, así elegir una opción no se pisa con el
              // revert-si-no-matchea del onBlur de arriba.
              onMouseDown={(e) => { e.preventDefault(); elegir(o) }}
              className={`block w-full text-left px-4 py-2 text-sm transition-colors hover:bg-gray-50 ${o === value ? 'font-bold' : 'text-gray-700'}`}
              style={o === value ? { color: '#B3202F' } : undefined}
            >
              {getLabel(o)}
            </button>
          )) : (
            <p className="px-4 py-2 text-sm text-gray-400">Sin resultados</p>
          )}
        </div>
      )}
    </div>
  )
}
