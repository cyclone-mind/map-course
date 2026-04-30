export const metadata = {
  title: '地图制作学习 - 0基础入门',
  description: '小白0基础入门地图制作，学习GIS、Web地图开发、数据可视化，从入门到精通',
}

import Hero from '@/components/hero'
import Inspiration from '@/components/inspiration'
import Carousel from '@/components/carousel'
import Creatives from '@/components/creatives'
import Pricing from '@/components/pricing'
import Testimonials from '@/components/testimonials'
import Faqs from '@/components/faqs'
// import Blog from '@/components/blog'
import Cta from '@/components/cta'

export default function Home() {
  return (
    <>
      <Hero />
      <Inspiration />
      <Carousel />
      <Creatives />
      <Pricing />
      <Testimonials />
      <Faqs />
      {/* <Blog /> */}
      <Cta />
    </>
  )
}
