import getAllCategories from '@/api/allCategories.api'
import React from 'react'
import CategorySwiper from '../CategorySwiper/CategorySwiper';

export default async function CategorySlider() {
  const res = await getAllCategories();
  const data = Array.isArray(res?.data) ? res.data : [];

  return (
      <><CategorySwiper data={data} /></>
  )
}
