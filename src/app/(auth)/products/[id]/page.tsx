"use client"
import React from 'react';
import ProductDetailClient from '../../../../components/ProductDetailClient';
import { useParams } from 'next/navigation';

type Params = { id: string };



export default function ProductPage({ params }: { params?: Promise<Params> }) {
  const id = useParams();



  return (
    <div className="p-6">
      <ProductDetailClient id={id?.id as unknown as string} />
    </div>
  );
}
