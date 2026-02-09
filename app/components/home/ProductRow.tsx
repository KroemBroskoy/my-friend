'use client';

import React from 'react';
import { Star, ShoppingCart, Heart } from 'lucide-react';

interface Product {
  id: string;
  title: string;
  price: number;
  sale_price?: number;
  image: string;
  rating: number;
  category: string;
}

const MOCK_PRODUCTS: Product[] = [
  {
    id: '1',
    title: 'Ultra-Wide Curved Monitor',
    price: 899.99,
    sale_price: 749.99,
    image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500&q=80',
    rating: 4.8,
    category: 'Electronics'
  },
  {
    id: '2',
    title: 'Premium Wireless Headphones',
    price: 349.99,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80',
    rating: 4.9,
    category: 'Audio'
  },
  {
    id: '3',
    title: 'Mechanical Gaming Keyboard',
    price: 159.99,
    sale_price: 129.99,
    image: 'https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=500&q=80',
    rating: 4.7,
    category: 'Accessories'
  },
  {
    id: '4',
    title: 'Minimalist Desk Lamp',
    price: 89.99,
    image: 'https://images.unsplash.com/photo-1534073828943-f801091bb18c?w=500&q=80',
    rating: 4.5,
    category: 'Home'
  },
  {
    id: '5',
    title: 'Smart Fitness Watch',
    price: 299.99,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80',
    rating: 4.6,
    category: 'Wearables'
  }
];

export default function ProductRow({ title }: { title: string }) {
  return (
    <section className="py-12">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-black tracking-tight dark:text-white">{title}</h2>
          <button className="text-blue-600 font-bold hover:underline">View All</button>
        </div>

        <div className="flex gap-6 overflow-x-auto pb-8 scrollbar-hide snap-x">
          {MOCK_PRODUCTS.map((product) => (
            <div 
              key={product.id} 
              className="min-w-[280px] md:min-w-[320px] group snap-start"
            >
              <div className="relative aspect-[4/5] rounded-3xl overflow-hidden bg-gray-100 dark:bg-zinc-900 mb-4">
                <img 
                  src={product.image} 
                  alt={product.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <button className="absolute top-4 right-4 p-2 bg-white/80 dark:bg-zinc-800/80 backdrop-blur-md rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                  <Heart size={18} className="text-zinc-900 dark:text-white" />
                </button>
                <div className="absolute bottom-4 left-4 right-4 translate-y-12 group-hover:translate-y-0 transition-transform duration-300">
                  <button className="w-full bg-blue-600 text-white py-3 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl">
                    <ShoppingCart size={18} /> Add to Cart
                  </button>
                </div>
              </div>
              
              <div>
                <div className="flex items-center gap-1 text-amber-400 mb-1">
                  <Star size={14} fill="currentColor" />
                  <span className="text-xs font-bold text-zinc-500">{product.rating}</span>
                </div>
                <h3 className="font-bold text-lg mb-1 dark:text-white line-clamp-1">{product.title}</h3>
                <div className="flex items-center gap-2">
                  {product.sale_price ? (
                    <>
                      <span className="text-xl font-black text-blue-600">${product.sale_price}</span>
                      <span className="text-sm text-zinc-400 line-through">${product.price}</span>
                    </>
                  ) : (
                    <span className="text-xl font-black dark:text-white">${product.price}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
