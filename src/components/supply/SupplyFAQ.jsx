import AccordionCard from './AccordionCard'

export default function SupplyFAQ({ items, nombre, light = false }) {
  if (!items?.length) return null
  return (
    <section className="mt-10 md:mt-14">
      <AccordionCard
        icon="❓"
        title="Preguntas frecuentes"
        subtitle={`Todo lo que necesitas saber sobre ${nombre} antes de tu pedido. Toca para ver las respuestas.`}
        light={light}
      >
        <div className="flex flex-col gap-5">
          {items.map((item, i) => (
            <div key={item.id} className={i < items.length - 1 ? `pb-5 border-b ${light ? 'border-zinc-200' : 'border-zinc-800'}` : ''}>
              <p className={`font-bold ${light ? 'text-zinc-900' : 'text-white'} text-sm mb-2`}>{item.pregunta}</p>
              <p className={`${light ? 'text-zinc-600' : 'text-zinc-500'} text-sm leading-relaxed`}>{item.respuesta}</p>
            </div>
          ))}
        </div>
      </AccordionCard>
    </section>
  )
}
