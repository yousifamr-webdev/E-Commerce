"use client";

import React, { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import { Autoplay } from "swiper/modules";
import "swiper/css";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CategoryType } from "@/types/category.type";

export default function CategorySwiper({ data }: { data: CategoryType[] }) {
  const swiperRef = useRef<SwiperType | null>(null);

  return (
    <section className="mx-auto my-10 max-w-7xl px-4 sm:px-6 lg:px-8">
      {/* Header Row */}
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Shop popular categories
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Browse by what you need today.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => swiperRef.current?.slidePrev()}
            aria-label="Previous categories"
            className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 transition-colors hover:border-primary hover:bg-secondary/60 hover:text-primary"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => swiperRef.current?.slideNext()}
            aria-label="Next categories"
            className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 transition-colors hover:border-primary hover:bg-secondary/60 hover:text-primary"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

      {/* Category Carousel */}
      <Swiper
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
        }}
        spaceBetween={16}
        slidesPerView={2}
        modules={[Autoplay]}
        autoplay={{
          delay: 4000,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        }}
        loop={true}
        breakpoints={{
          320: { slidesPerView: 2, spaceBetween: 12 },
          640: { slidesPerView: 3, spaceBetween: 14 },
          768: { slidesPerView: 4, spaceBetween: 16 },
          1024: { slidesPerView: 5, spaceBetween: 16 },
          1280: { slidesPerView: 7, spaceBetween: 16 },
        }}
      >
        {data.map((category: CategoryType) => (
          <SwiperSlide key={category._id}>
            <Link
              href={`/categories/${category._id}`}
              className="group block text-center"
            >
              <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-gray-100 bg-gray-50 shadow-2xs transition-all duration-300 group-hover:border-primary/30 group-hover:shadow-md">
                <Image
                  alt={category.name}
                  src={category.image}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 15vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <p className="mt-2.5 line-clamp-1 text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
                {category.name}
              </p>
            </Link>
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
}