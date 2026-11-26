"use client";

import React, { useRef, useState } from "react";
import Image, { StaticImageData } from "next/image";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import { Autoplay } from "swiper/modules";
import "swiper/css";
import { ChevronLeft, ChevronRight } from "lucide-react";

import Img1 from "../../../assests/img1.jpg";
import Img2 from "../../../assests/img2.jpg";
import Img3 from "../../../assests/img3.jpg";
import Img4 from "../../../assests/img4.jpg";
import Img5 from "../../../assests/img5.jpg";

interface HeroSlide {
  id: string;
  badge: string;
  titlePrefix: string;
  titleHighlight: string;
  titleSuffix: string;
  description: string;
  primaryCta: string;
  secondaryCta: string;
  image: StaticImageData;
  alt: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "shopping-day",
    badge: "SHOPPING DAY",
    titlePrefix: "Up to ",
    titleHighlight: "50% off",
    titleSuffix: " all week",
    description:
      "Fresh deals across fashion, home, baby and more. Ends Sunday.",
    primaryCta: "Shop the sale",
    secondaryCta: "View all deals",
    image: Img1,
    alt: "Shopping day deals banner",
  },
  {
    id: "seasonal-edit",
    badge: "SEASONAL EDIT",
    titlePrefix: "Upgrade your ",
    titleHighlight: "everyday",
    titleSuffix: " essentials",
    description:
      "Curated electronics, home picks, and daily favorites at fresh prices.",
    primaryCta: "Shop essentials",
    secondaryCta: "View all deals",
    image: Img2,
    alt: "Seasonal essentials banner",
  },
  {
    id: "top-brands",
    badge: "LIMITED TIME",
    titlePrefix: "Extra ",
    titleHighlight: "savings",
    titleSuffix: " on top brands",
    description:
      "Discover verified bestsellers delivered straight to your door.",
    primaryCta: "Explore offers",
    secondaryCta: "View all deals",
    image: Img3,
    alt: "Top brands savings banner",
  },
];

export default function MainSlider() {
  const swiperRef = useRef<SwiperType | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section className="mx-auto mt-4 max-w-7xl px-4 sm:mt-6 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
        {/* ---------- MAIN HERO SLIDER ---------- */}
        <div className="relative overflow-hidden rounded-2xl bg-[#0D4F31] sm:rounded-3xl lg:col-span-8">
          <Swiper
            onSwiper={(swiper) => {
              swiperRef.current = swiper;
            }}
            onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
            spaceBetween={0}
            slidesPerView={1}
            modules={[Autoplay]}
            autoplay={{
              delay: 6000,
              disableOnInteraction: false,
              pauseOnMouseEnter: true,
            }}
            loop={true}
            className="h-full [&_.swiper-wrapper]:items-stretch"
          >
            {HERO_SLIDES.map((slide, idx) => (
              <SwiperSlide key={slide.id} className="relative !h-auto w-full">
                <Image
                  src={slide.image}
                  alt={slide.alt}
                  fill
                  priority={idx === 0}
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  className="object-cover object-center"
                />

                {/* Directional scrim: protects left text while letting the photo breathe on the right */}
                <div className="absolute inset-0 bg-gradient-to-r from-[#1F1712]/90 via-[#1F1712]/45 to-[#1F1712]/10 sm:via-[#1F1712]/35 sm:to-transparent" />
                {/* Content (grows cleanly on narrow screens instead of clipping) */}
                <div className="relative z-10 flex h-full min-h-[300px] flex-col justify-center px-5 pt-7 pb-16 sm:min-h-[360px] sm:px-9 sm:pt-10 sm:pb-16 lg:min-h-[420px] lg:px-12 lg:py-12 lg:pb-16">
                  <div className="max-w-md lg:max-w-lg">
                    <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-[10px] font-semibold tracking-wider text-white/95 uppercase backdrop-blur-xs sm:px-3.5 sm:text-[11px]">
                      {slide.badge}
                    </span>

                    <h1 className="mt-3 text-2xl font-bold leading-[1.15] tracking-tight text-white sm:mt-4 sm:text-4xl lg:text-[44px]">
                      {slide.titlePrefix}
                      <span className="text-brand-yellow">
                        {slide.titleHighlight}
                      </span>
                      {slide.titleSuffix}
                    </h1>

                    <p className="mt-2.5 max-w-sm text-xs leading-relaxed text-white/85 sm:mt-3 sm:max-w-md sm:text-sm md:text-base">
                      {slide.description}
                    </p>

                    <div className="mt-5 flex flex-wrap items-center gap-2.5 sm:mt-6 sm:gap-3">
                      <Link
                        href="/products"
                        className="inline-flex h-9 items-center justify-center rounded-full bg-brand-yellow px-4 text-xs font-semibold text-brand-yellow-foreground shadow-xs transition-transform hover:brightness-95 active:scale-[0.98] sm:h-10 sm:px-6 sm:text-sm"
                      >
                        {slide.primaryCta}
                      </Link>
                      <Link
                        href="/products"
                        className="inline-flex h-9 items-center justify-center rounded-full border border-white/45 bg-white/5 px-4 text-xs font-medium text-white backdrop-blur-xs transition-colors hover:border-white/75 hover:bg-white/15 sm:h-10 sm:px-6 sm:text-sm"
                      >
                        {slide.secondaryCta}
                      </Link>
                    </div>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>

          {/* Bottom-left pagination pills */}
          <div className="absolute bottom-4 left-5 z-20 flex items-center gap-2 sm:bottom-5 sm:left-9 lg:left-12">
            {HERO_SLIDES.map((slide, index) => {
              const isCurrent = activeIndex === index;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => swiperRef.current?.slideToLoop(index)}
                  aria-label={`Go to slide ${index + 1}`}
                  className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${
                    isCurrent
                      ? "w-6 bg-brand-yellow sm:w-7"
                      : "w-2 bg-white/45 hover:bg-white/75"
                  }`}
                />
              );
            })}
          </div>

          {/* Bottom-right navigation arrows */}
          <div className="absolute bottom-3.5 right-4 z-20 flex items-center gap-2 sm:bottom-4 sm:right-8">
            <button
              type="button"
              onClick={() => swiperRef.current?.slidePrev()}
              aria-label="Previous slide"
              className="flex size-8 cursor-pointer items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-xs transition-colors hover:bg-white/35 sm:size-9"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => swiperRef.current?.slideNext()}
              aria-label="Next slide"
              className="flex size-8 cursor-pointer items-center justify-center rounded-full bg-white text-[#0D4F31] shadow-sm transition-colors hover:bg-white/90 sm:size-9"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>

        {/* ---------- RIGHT PROMO CARDS (< md: 1 col | md..lg: 2 cols | lg+: 1 col stacked) ---------- */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:col-span-4 lg:grid-cols-1 lg:grid-rows-2 lg:gap-5">
          {/* Card 1: New Arrivals */}
          <Link
            href="/products"
            className="group relative flex min-h-[155px] flex-col justify-end overflow-hidden rounded-2xl p-5 sm:min-h-[175px] sm:rounded-3xl sm:p-6 md:min-h-[190px] lg:min-h-0"
          >
            <Image
              src={Img4}
              alt="New arrivals collection"
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1F1712]/90 via-[#1F1712]/45 to-[#1F1712]/10 transition-opacity duration-300 group-hover:from-[#1F1712]/95" />
            <div className="relative z-10">
              <span className="text-[10px] font-semibold tracking-wider text-[#FCD7B8] uppercase sm:text-[11px]">
                NEW ARRIVALS
              </span>
              <h2 className="mt-1 text-lg font-bold leading-snug text-white sm:text-xl">
                Fresh styles for the season
              </h2>
            </div>
          </Link>

          {/* Card 2: Gift Ideas */}
          <Link
            href="/products"
            className="group relative flex min-h-[155px] flex-col justify-end overflow-hidden rounded-2xl p-5 sm:min-h-[175px] sm:rounded-3xl sm:p-6 md:min-h-[190px] lg:min-h-0"
          >
            <Image
              src={Img5}
              alt="Gift ideas collection"
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#191B3A]/90 via-[#191B3A]/50 to-[#191B3A]/15 transition-opacity duration-300 group-hover:from-[#191B3A]/95" />
            <div className="relative z-10">
              <span className="text-[10px] font-semibold tracking-wider text-[#D0D4FF] uppercase sm:text-[11px]">
                GIFT IDEAS
              </span>
              <h2 className="mt-1 text-lg font-bold leading-snug text-white sm:text-xl">
                Find the perfect gift
              </h2>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
