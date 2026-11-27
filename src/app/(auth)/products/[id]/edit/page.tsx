import React from 'react';
import ProductEditClient from '../../../../../components/ProductEditClient';



export default async function ProductEditPage({ params }: { params?: Promise<{ id: string }> }) {
  const p = params ? await params : undefined;
  const id = p?.id ?? '';

  return (
    <div className="p-6">
      <ProductEditClient id={id} />
    </div>
  );
}
