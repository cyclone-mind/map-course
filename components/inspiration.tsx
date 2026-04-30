"use client";

import { useState, useEffect } from "react";
import Image from "next/image";

// Toast通知组件
function Toast({ message, visible }: { message: string; visible: boolean }) {
  return (
    <div
      className={`fixed top-6 left-1/2 -translate-x-1/2 z-50 transition-all duration-300 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4 pointer-events-none"
      }`}
    >
      <div className="bg-gray-800 text-white px-6 py-3 rounded-lg shadow-xl flex items-center gap-3">
        <svg className="w-5 h-5 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        <span className="font-medium">{message}</span>
      </div>
    </div>
  );
}

// Unsplash免费地图/GIS相关图片
const mapImages = {
  gisData: "/images/air-quality-map.png",
  travelMap: "/images/travel-map.png",
  mapStyle: "/images/map-style.png",
  qgis: "/images/qgis-map.png",
  osm: "/images/osm-map.png",
  pythonData: "/images/python-data-map.png",
  projection: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=352&h=352&fit=crop",
  geojson: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=352&h=352&fit=crop",
  mapDesign: "https://images.unsplash.com/photo-1519378058457-4c29a0a2efac?w=352&h=352&fit=crop",
};

// 提取分类数据
const categoryData = [
  { id: "0", name: "全部内容", count: "27+" },
  { id: "1", name: "GIS基础", count: "9+" },
  { id: "2", name: "Web地图开发", count: "8+" },
  { id: "3", name: "项目实战", count: "10+" },
  { id: "4", name: "地图工具箱", count: "5+" },
];

// 提取图片数据
const galleryData = [
  {
    id: 1,
    imageUrl: mapImages.gisData,
    categories: ["0", "1", "3"],
    title: "全国空气质量数据地图可视化",
    delay: 0,
  },
  {
    id: 2,
    imageUrl: mapImages.travelMap,
    categories: ["0", "1", "2", "3", "4"],
    title: "Leaflet开发交互式旅游地图",
    delay: 500,
  },
  {
    id: 3,
    imageUrl: mapImages.mapStyle,
    categories: ["0", "2", "3"],
    title: "Mapbox地图样式自定义",
    delay: 100,
  },
  {
    id: 4,
    imageUrl: mapImages.qgis,
    categories: ["0", "1", "3", "4"],
    title: "QGIS地理数据处理入门",
    delay: 600,
  },
];

export default function Inspiration() {
  const [category, setCategory] = useState<string>("0");
  const [toastVisible, setToastVisible] = useState(false);

  const showComingSoon = () => {
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 3000);
  };

  return (
    <section>
      <Toast message="功能正在开发中，敬请期待！" visible={toastVisible} />
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="py-12 md:pt-32 md:pb-20">
          <div className="pb-12 md:pb-14">
            <div className="relative text-center md:text-left">
              <svg
                className="fill-gray-300 hidden md:block absolute -ml-7 -mt-8"
                width="22"
                height="30"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M13.07 1.468c-.288-.134-.161-.496.199-1.005.115-.16.583-.483.693-.462.218.039.433.08.612.152.113.04 1.233 1.173 1.62 1.564.385.368.678.795.958 1.234l.841 1.337c.279.446.553.895.814 1.35.089.152.161.312.217.48l.051.17c.177.68.48 1.289.809 1.885l.242.439a.4.4 0 0 0 .179.173c.246.114 1.162 2.064 1.203 2.35.139.698.161 1.445.28 2.146l.028.118a.256.256 0 0 1-.017.196c-.148.296-.038.478.016.685.078.288.145.58.181.883.019.152-.036.331-.064.5-.028.156-.318.209-.367.18-.139-.081-.222.072-.327.133l-.08.043a.206.206 0 0 1-.037.013c-.045.004-1.215-1.096-1.449-1.349l-.032-.037-.77-1.069c-.43-.514-.737-1.116-.83-1.223-.088-.12-.091-.277-.116-.424-.01-.075-1.069-1.706-1.103-1.772-.151-.371-.426-.678-.377-1.151.01-.092-.039-.159-.078-.228-.34-.595-.563-1.25-.826-1.887-.134-.325-.333-.613-.494-.923-.03-.056-.028-.129-.044-.193l-.04-.159a.39.39 0 0 0-.032-.074c-.426-.706-.726-1.492-1.247-2.138-.112-.153-.366-1.07-.52-1.233-.079-.093.024-.652-.093-.704ZM.414 27.098c-.28.091-.397-.262-.414-.873-.006-.196.156-.74.244-.802.172-.117.342-.228.5-.3.098-.038 1.44.005 1.902-.03.446-.021.872.039 1.293.12.859.154 1.728.267 2.596.387.193.027.379.085.562.168.55.26 1.13.358 1.714.417l.386.037a.315.315 0 0 0 .21-.055c.199-.133 2.005.124 2.23.231.561.244 1.11.605 1.677.856.08.04.172.028.236.148.147.276.331.271.509.328.248.077.494.165.737.28.12.059.228.198.341.307.1.1.006.379-.037.407-.124.08-.048.23-.052.353a.583.583 0 0 1-.012.127c-.015.043-1.373.511-1.681.59l-.047.01-1.166.121c-.596.104-1.197.054-1.324.074-.13.013-.25-.07-.374-.124l-1.882-.043c-.352-.077-.728-.03-1.042-.341-.062-.06-.137-.061-.207-.069-.62-.073-1.214-.283-1.813-.465-.305-.092-.623-.129-.934-.196-.056-.012-.104-.059-.158-.086l-.132-.073a.27.27 0 0 0-.07-.023c-.74-.137-1.447-.433-2.202-.517-.175-.017-.911-.496-1.112-.512-.114-.008-.366-.487-.478-.451Z"
                  fillRule="evenodd"
                />
              </svg>
              <h2 className="h2 font-cabinet-grotesk">课程内容精选</h2>
            </div>
          </div>
          <div>
            <div className="mb-8">
              <div className="flex flex-wrap justify-center md:justify-start -m-1.5">
                {categoryData.map((cat) => (
                  <button
                    key={cat.id}
                    className={`relative font-medium text-gray-800 text-sm pl-3 pr-1.5 py-1.5 border rounded-full inline-flex m-1.5 transition-colors ${
                      category === cat.id
                        ? "bg-green-100 border-green-300"
                        : "bg-white border-gray-200 hover:border-green-300"
                    }`}
                    onClick={() => setCategory(cat.id)}
                  >
                    <div className="flex items-center justify-center">
                      <span>{cat.name}</span>
                      <span
                        className={`text-xs font-semibold px-1 py-px rounded-full ml-2 ${
                          category === cat.id
                            ? "text-white bg-green-400"
                            : "text-gray-400 bg-gray-100"
                        }`}
                      >
                        {cat.count}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
            <div className="relative">
              <div
                className="max-w-sm mx-auto sm:max-w-none grid gap-6 sm:grid-cols-2 md:grid-cols-3 items-start"
                data-aos-id-inpspiration
              >
                {galleryData.map((item) => (
                  <a
                    key={item.id}
                    className="relative group hover:shadow-xl transition duration-150 ease-in-out overflow-hidden rounded-lg"
                    style={
                      !item.categories.includes(category)
                        ? { display: "none" }
                        : {}
                    }
                    href="#0"
                    data-aos="fade-down"
                    data-aos-anchor="[data-aos-id-inpspiration]"
                    data-aos-delay={item.delay}
                  >
                    <Image
                      className="w-full aspect-square object-cover transition-all duration-300 group-hover:scale-105"
                      src={item.imageUrl}
                      width="352"
                      height="352"
                      alt={`课程图片 ${item.id}`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                      <div className="font-bold text-white text-center text-lg">
                        {item.title}
                      </div>
                    </div>
                  </a>
                ))}
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-[352px] bg-gradient-to-t from-white to-transparent">
                <div className="flex h-full items-end justify-center">
                  <button
                    className="btn text-white bg-green-500 hover:bg-green-600 shadow-sm mb-6"
                    onClick={showComingSoon}
                  >
                    加入课程学习
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
