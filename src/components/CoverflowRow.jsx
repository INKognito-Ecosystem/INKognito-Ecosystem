import { Swiper, SwiperSlide } from 'swiper/react'
import { EffectCoverflow, Autoplay } from 'swiper/modules'
import { Children } from 'react'
import 'swiper/css'
import 'swiper/css/effect-coverflow'

export default function CoverflowRow({ children, desktopClassName = '', slidesPerView = 1.6, autoplayDelay = 2800, autoplay = true }) {
  const items = Children.toArray(children)

  return (
    <>
      <Swiper
        modules={autoplay ? [EffectCoverflow, Autoplay] : [EffectCoverflow]}
        effect="coverflow"
        grabCursor
        centeredSlides
        loop
        slidesPerView={slidesPerView}
        spaceBetween={16}
        coverflowEffect={{ rotate: 0, stretch: 0, depth: 140, modifier: 1.4, slideShadows: false }}
        autoplay={autoplay ? { delay: autoplayDelay, disableOnInteraction: false, pauseOnMouseEnter: true } : false}
        speed={700}
        className="coverflow-row md:hidden!"
      >
        {items.map((child, i) => (
          <SwiperSlide key={i} className="!h-auto">{child}</SwiperSlide>
        ))}
      </Swiper>

      {/* Desktop — mismo contenido, sin Swiper ni efecto, como grid normal */}
      <div className={`hidden ${desktopClassName}`}>
        {items}
      </div>
    </>
  )
}
