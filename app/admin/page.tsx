"use client"

import React from 'react';
import { motion } from 'framer-motion';
import { Package, Grid3X3, Award, FileText, ArrowUpRight, ShoppingCart } from 'lucide-react';
import api from '@/lib/api';
import Link from 'next/link';
import useSWR from 'swr';

const fetcher = (url: string) => api.get(url, { bypassCache: true }).then(res => res.data);

export default function AdminDashboard() {
  const { data: stats, error } = useSWR('/products/dashboard/stats', fetcher, {
    revalidateOnFocus: false,
    dedupingInterval: 15000,
  });

  if (!stats && !error) return <div className="text-xs font-bold uppercase tracking-widest animate-pulse p-4">Loading data...</div>;
  if (!stats) return <div className="text-xs font-bold uppercase tracking-widest text-red-600 p-4">Failed to load dashboard stats.</div>;

  const cards = [
    { title: 'Total Products', value: stats.products, icon: Package, href: '/admin/products' },
    { title: 'Categories', value: stats.categories, icon: Grid3X3, href: '/admin/categories' },
    { title: 'Brands', value: stats.brands, icon: Award, href: '/admin/brands' },
    { title: 'Blog Posts', value: stats.blogs, icon: FileText, href: '/admin/blogs' },
    { title: 'Customer Enquiries', value: stats.orders || 0, icon: ShoppingCart, href: '/admin/orders' },
  ];

  return (
    <div className="space-y-12">
      <div className="flex justify-between items-end border-b border-border pb-8">
        <div>
          <h1 className="text-3xl font-bold text-primary uppercase tracking-tighter">Dashboard</h1>
          <p className="text-xs font-bold text-accent uppercase tracking-[0.3em] mt-2">Overview of your products and store</p>
        </div>
        <div className="text-right">
           <span className="text-[10px] font-bold text-muted-foreground uppercase block mb-1">Last Updated</span>
           <span className="text-xs font-bold text-primary">{new Date().toLocaleTimeString()}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {cards.map((card, index) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white p-8 border border-border group hover:border-accent transition-all relative overflow-hidden"
          >
            <card.icon className="w-8 h-8 text-accent mb-6 group-hover:scale-110 transition-transform" />
            <dt className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">{card.title}</dt>
            <dd className="text-4xl font-extrabold text-primary tracking-tighter">{card.value}</dd>
            <Link href={card.href} className="absolute top-4 right-4 p-2 opacity-20 group-hover:opacity-100 transition-opacity">
               <ArrowUpRight className="w-5 h-5 text-accent" />
            </Link>
          </motion.div>
        ))}
      </div>
      
      <div className="grid lg:grid-cols-2 gap-8 mt-12">
        <div className="bg-primary p-10 text-white relative h-64 flex flex-col justify-center">
            <h2 className="text-2xl font-bold uppercase tracking-tight mb-4">Manage Products</h2>
            <p className="text-white/60 text-sm italic mb-8">Maintain the high standard of Tawwakal Automation by reviewing and updating your product catalog.</p>
            <Link href="/admin/products" className="inline-flex items-center gap-4 text-[10px] font-bold uppercase tracking-widest text-accent hover:gap-6 transition-all">
              Manage Products <ArrowUpRight className="w-4 h-4" />
            </Link>
        </div>
        <div className="bg-white p-10 border border-border h-64 flex flex-col justify-center">
            <h2 className="text-2xl font-bold text-primary uppercase tracking-tight mb-4">Blog & Brands</h2>
            <p className="text-muted-foreground text-sm mb-8">Publish blog posts or manage brand partners to keep your customers informed.</p>
            <div className="flex gap-6">
                <Link href="/admin/blogs" className="text-[10px] font-bold uppercase tracking-widest text-accent hover:text-primary">Update Blog</Link>
                <Link href="/admin/brands" className="text-[10px] font-bold uppercase tracking-widest text-accent hover:text-primary">Manage Brands</Link>
            </div>
        </div>
      </div>
    </div>
  );
}
