export default function CategoriaVaciaCard({
  className = 'border border-zinc-200 bg-zinc-50',
  labelClassName = 'text-zinc-500',
  titleClassName = 'text-zinc-900',
}) {
  return (
    <div role="status" className={`rounded-2xl p-10 text-center ${className}`}>
      <p className={`${labelClassName} text-[10px] font-bold uppercase tracking-widest mb-2`}>Sin stock por el momento</p>
      <p className={`${titleClassName} text-lg font-black uppercase`}>Próximamente disponible</p>
    </div>
  )
}
