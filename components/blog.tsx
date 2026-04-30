"use client";

import { useState } from "react";
import Image from "next/image";
import OotdMiniProgram from "@/public/images/ootd-miniprogoram.png";
import ZhihuChromeExtension from "@/public/images/zhihu-chrome-extension.png";
import SupabaseTutorial from "@/public/images/supabase-tutorial.png";
import YihuiAvatar from "@/public/images/yihui-avatar.png";
import Toast from "@/components/ui/Toast";

export default function Blog() {
  const [toastVisible, setToastVisible] = useState(false);

  const showComingSoon = () => {
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 3000);
  };

  return (
    <section>
      <Toast message="功能正在开发中，敬请期待！" visible={toastVisible} onClose={() => setToastVisible(false)} />
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="py-12 md:py-20">
          {/* Section header */}
          <div className="pb-12 md:pb-20">
            <h2 className="h2 font-cabinet-grotesk text-center md:text-left">
              最新教程文章
            </h2>
          </div>
          {/* Posts */}
          <div className="max-w-sm mx-auto md:max-w-none grid gap-12 md:grid-cols-3 md:gap-x-6 md:gap-y-8 items-start">
            {/* 1st Post */}
            <article
              className="h-full flex flex-col space-y-5"
              data-aos="fade-down"
            >
              {/* Image */}
              <a className="block group overflow-hidden" href="#0">
                <Image
                  className="w-full aspect-[7/4] object-cover group-hover:scale-105 transition duration-700 ease-out"
                  src={OotdMiniProgram}
                  width={347}
                  height={198}
                  alt="全栈天气OOTD小程序"
                />
              </a>
              {/* Content */}
              <div className="grow flex flex-col">
                <header>
                  <h3 className="h4 font-cabinet-grotesk font-bold mb-2">
                    <button
                      className="inline-block decoration-green-600 decoration-2 underline-offset-2 hover:underline"
                      onClick={showComingSoon}
                    >
                      全国空气质量地图可视化
                    </button>
                  </h3>
                </header>
                <p className="text-gray-500 grow">
                  学习如何使用QGIS和Python处理空气质量数据，并在Web地图上可视化展示，从数据获取到地图制作的完整流程。
                </p>
                <footer className="flex items-center text-sm mt-4">
                  <a href="#0">
                    <Image
                      className="rounded-full shrink-0 mr-3"
                      src={YihuiAvatar}
                      width={32}
                      height={32}
                      alt="作者头像"
                    />
                  </a>
                  <div>
                    <a
                      className="font-medium decoration-green-600 decoration-2 underline-offset-2 hover:underline"
                      href="#0"
                    >
                      熠辉
                    </a>
                  </div>
                </footer>
              </div>
            </article>
            {/* 2nd Post */}
            <article
              className="h-full flex flex-col space-y-5"
              data-aos="fade-down"
              data-aos-delay="100"
            >
              {/* Image */}
              <a className="block group overflow-hidden" href="#0">
                <Image
                  className="w-full aspect-[7/4] object-cover group-hover:scale-105 transition duration-700 ease-out"
                  src={ZhihuChromeExtension}
                  width={347}
                  height={198}
                  alt="Chrome插件开发"
                />
              </a>
              {/* Content */}
              <div className="grow flex flex-col">
                <header>
                  <h3 className="h4 font-cabinet-grotesk font-bold mb-2">
                    <button
                      className="inline-block decoration-green-600 decoration-2 underline-offset-2 hover:underline"
                      onClick={showComingSoon}
                    >
                      使用Leaflet开发交互式旅游地图
                    </button>
                  </h3>
                </header>
                <p className="text-gray-500 grow">
                  本教程教你如何使用Leaflet开源库开发一个交互式旅游地图，包含景点标注、路线规划和信息窗口等常用功能。
                </p>
                <footer className="flex items-center text-sm mt-4">
                  <a href="#0">
                    <Image
                      className="rounded-full shrink-0 mr-3"
                      src={YihuiAvatar}
                      width={32}
                      height={32}
                      alt="作者头像"
                    />
                  </a>
                  <div>
                    <a
                      className="font-medium decoration-green-600 decoration-2 underline-offset-2 hover:underline"
                      href="#0"
                    >
                      熠辉
                    </a>
                  </div>
                </footer>
              </div>
            </article>
            {/* 3rd Post */}
            <article
              className="h-full flex flex-col space-y-5"
              data-aos="fade-down"
              data-aos-delay="200"
            >
              {/* Image */}
              <a className="block group overflow-hidden" href="#0">
                <Image
                  className="w-full aspect-[7/4] object-cover group-hover:scale-105 transition duration-700 ease-out"
                  src={SupabaseTutorial}
                  width={347}
                  height={198}
                  alt="Supabase教程"
                />
              </a>
              {/* Content */}
              <div className="grow flex flex-col">
                <header>
                  <h3 className="h4 font-cabinet-grotesk font-bold mb-2">
                    <button
                      className="inline-block decoration-green-600 decoration-2 underline-offset-2 hover:underline"
                      onClick={showComingSoon}
                    >
                      Mapbox地图样式自定义教程
                    </button>
                  </h3>
                </header>
                <p className="text-gray-500 grow">
                  全面介绍Mapbox的强大样式自定义功能，学习如何制作属于自己的个性化地图样式，让你的地图作品与众不同。
                </p>
                <footer className="flex items-center text-sm mt-4">
                  <a href="#0">
                    <Image
                      className="rounded-full shrink-0 mr-3"
                      src={YihuiAvatar}
                      width={32}
                      height={32}
                      alt="作者头像"
                    />
                  </a>
                  <div>
                    <a
                      className="font-medium decoration-green-600 decoration-2 underline-offset-2 hover:underline"
                      href="#0"
                    >
                      熠辉
                    </a>
                  </div>
                </footer>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
