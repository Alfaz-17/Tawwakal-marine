"use client"

import { useParams } from 'next/navigation';
import { AdminProductForm } from '@/components/admin/product-form';

export default function AdminProductEditPage() {
  const params = useParams();
  const id = String(params?.id || '');

  return <AdminProductForm mode="edit" productId={id} />;
}
