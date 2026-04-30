"use client";

import { useEffect } from "react";
import Image from "next/image";

// Import Swiper
import Swiper, { Navigation } from "swiper";
import "swiper/swiper.min.css";
Swiper.use([Navigation]);

// Unsplash免费地图相关图片
const categoryImages = [
  "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=259&h=148&fit=crop", // GIS数据
  "https://images.unsplash.com/photo-1524661135-423995f22d0b?w=259&h=148&fit=crop", // Web地图
  "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=259&h=148&fit=crop", // 数据可视化
  "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=259&h=148&fit=crop", // 开源工具/城市
  "https://images.unsplash.com/photo-1519378058457-4c29a0a2efac?w=259&h=148&fit=crop", // 地图设计
];

// 课程卡片数据
const carouselItems = [
  {
    id: 1,
    imageUrl: categoryImages[0],
    title: "GIS地理信息系统",
    courseCount: "15+",
    alt: "GIS地理信息系统",
  },
  {
    id: 2,
    imageUrl: categoryImages[1],
    title: "Web地图开发",
    courseCount: "12+",
    alt: "Web地图开发",
  },
  {
    id: 3,
    imageUrl: categoryImages[2],
    title: "地图数据可视化",
    courseCount: "10+",
    alt: "地图数据可视化",
  },
  {
    id: 4,
    imageUrl: categoryImages[3],
    title: "开源地图工具",
    courseCount: "8+",
    alt: "开源地图工具",
  },
  {
    id: 5,
    imageUrl: categoryImages[4],
    title: "地图设计基础",
    courseCount: "10",
    alt: "地图设计基础",
  },
];

export default function Carousel() {
  useEffect(() => {
    const carousel = new Swiper(".carousel", {
      breakpoints: {
        320: {
          slidesPerView: 1,
        },
        640: {
          slidesPerView: 2,
        },
        1024: {
          slidesPerView: 4,
        },
      },
      grabCursor: true,
      loop: false,
      centeredSlides: false,
      initialSlide: 0,
      spaceBetween: 24,
      watchSlidesProgress: true,
      navigation: {
        nextEl: ".carousel-next",
        prevEl: ".carousel-prev",
      },
    });
  }, []);

  return (
    <section className="bg-gray-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="py-12 md:py-20">
          {/* Section header */}
          <div className="max-w-3xl mx-auto text-center pb-12 md:pb-20">
            <h2 className="h2 font-cabinet-grotesk text-gray-100">
              热门课程分类
            </h2>
          </div>
          {/* Carousel built with Swiper.js [https://swiperjs.com/] */}
          {/* * Custom styles in src/css/additional-styles/theme.scss */}
          <div className="carousel swiper-container max-w-sm mx-auto sm:max-w-none ">
            <div className="swiper-wrapper">
              {/* 循环渲染课程卡片 */}
              {carouselItems.map((item) => (
                <div
                  key={item.id}
                  className="swiper-slide h-auto flex flex-col"
                >
                  {/* Image */}
                  <Image
                    className="w-full aspect-[7/4] object-cover"
                    src={item.imageUrl}
                    width={259}
                    height={148}
                    alt={item.alt}
                  />
                  {/* White box */}
                  <div className="grow bg-white px-4 py-6">
                    {/* Title */}
                    <a
                      className="inline-block font-cabinet-grotesk font-bold text-xl decoration-green-500 decoration-2 underline-offset-2 hover:underline"
                      href="#0"
                    >
                      {item.title}
                    </a>
                    <div className="text-sm text-gray-500 italic">
                      {item.courseCount} 个课程
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {/* Arrows */}
          <div className="flex mt-12 space-x-4 justify-end">
            <button className="carousel-prev relative z-20 w-14 h-14 rounded-full flex items-center justify-center group bg-gray-700 hover:bg-green-500 transition duration-150 ease-in-out">
              <span className="sr-only">上一个</span>
              <svg
                className="w-4 h-4 fill-gray-400 group-hover:fill-white transition duration-150 ease-in-out"
                viewBox="0 0 16 16"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M6.7 14.7l1.4-1.4L3.8 9H16V7H3.8l4.3-4.3-1.4-1.4L0 8z" />
              </svg>
            </button>
            <button className="carousel-next relative z-20 w-14 h-14 rounded-full flex items-center justify-center group bg-gray-700 hover:bg-green-500 transition duration-150 ease-in-out">
              <span className="sr-only">下一个</span>
              <svg
                className="w-4 h-4 fill-gray-400 group-hover:fill-white transition duration-150 ease-in-out"
                viewBox="0 0 16 16"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M9.3 14.7l-1.4-1.4L12.2 9H0V7h12.2L7.9 2.7l1.4-1.4L16 8z" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
