import { motion } from 'motion/react'
import {
  SiReact, SiReactrouter, SiVite, SiTailwindcss, SiNodedotjs,
  SiPostgresql, SiCloudflare, SiRailway, SiVercel, SiMercadopago,
} from 'react-icons/si'

const STACK = [
  { name: 'React', Icon: SiReact },
  { name: 'React Router', Icon: SiReactrouter },
  { name: 'Vite', Icon: SiVite },
  { name: 'Tailwind CSS', Icon: SiTailwindcss },
  { name: 'Node.js', Icon: SiNodedotjs },
  { name: 'PostgreSQL', Icon: SiPostgresql },
  { name: 'Cloudflare', Icon: SiCloudflare },
  { name: 'Railway', Icon: SiRailway },
  { name: 'Vercel', Icon: SiVercel },
  { name: 'Mercado Pago', Icon: SiMercadopago },
]

function TechLogo({ name, Icon, light = false }) {
  return (
    <div className="group flex flex-col items-center gap-2 flex-shrink-0">
      <Icon size={30} className={`${light ? 'text-zinc-400 group-hover:text-zinc-900' : 'text-zinc-600 group-hover:text-white'} transition-colors duration-300`} />
      <span className={`${light ? 'text-zinc-500 group-hover:text-zinc-600' : 'text-zinc-700 group-hover:text-zinc-400'} text-[9px] uppercase tracking-widest transition-colors duration-300`}>
        {name}
      </span>
    </div>
  )
}

export default function TechMarquee({ light = false }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className={`${light ? 'bg-white border-zinc-200' : 'bg-black border-zinc-900'} border-t py-10 md:py-12 overflow-hidden`}
    >
      <p className={`text-center ${light ? 'text-zinc-500' : 'text-zinc-600'} uppercase tracking-[0.25em] text-[10px] md:text-xs mb-7`}>
        Construido con estas tecnologías y productos
      </p>
      <div
        className="relative"
        style={{
          maskImage: 'linear-gradient(90deg, transparent, black 8%, black 92%, transparent)',
          WebkitMaskImage: 'linear-gradient(90deg, transparent, black 8%, black 92%, transparent)',
        }}
      >
        <div className="tech-marquee-track flex items-center w-max">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex items-center gap-16 md:gap-24 pr-16 md:pr-24 flex-shrink-0">
              {STACK.map((t) => <TechLogo key={t.name} {...t} light={light} />)}
            </div>
          ))}
        </div>
      </div>
    </motion.section>
  )
}
