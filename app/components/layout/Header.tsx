'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Search, ShoppingCart, User, Menu, X, Heart, ChevronDown } from 'lucide-react';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-gray-100 dark:bg-zinc-950/80 dark:border-zinc-800">
      <div className="container mx-auto px-4 h-20 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="text-2xl font-black tracking-tighter text-blue-600 dark:text-blue-500">
          MEGA<span className="text-zinc-900 dark:text-white">MART</span>
        </Link>

        {/* Desktop Mega Menu Trigger */}
        <nav className="hidden lg:flex items-center gap-8">
          <div className="group relative py-4">
            <button className="flex items-center gap-1 font-medium hover:text-blue-600 transition-colors">
              Categories <ChevronDown size={16} />
            </button>
            {/* Mega Menu Dropdown */}
            <div className="absolute top-full left-0 w-[600px] bg-white dark:bg-zinc-900 shadow-2xl rounded-2xl p-8 grid grid-cols-3 gap-8 opacity-0 translate-y-4 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 group-hover:pointer-events-auto transition-all duration-300 border border-gray-100 dark:border-zinc-800">
              <div>
                <h4 className="font-bold mb-4 text-blue-600">Electronics</h4>
                <ul className="space-y-2 text-sm text-gray-600 dark:text-zinc-400">
                  <li><Link href="/category/phones" className="hover:text-blue-600">Smartphones</Link></li>
                  <li><Link href="/category/laptops" className="hover:text-blue-600">Laptops</Link></li>
                  <li><Link href="/category/audio" className="hover:text-blue-600">Audio & Headphones</Link></li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold mb-4 text-blue-600">Fashion</h4>
                <ul className="space-y-2 text-sm text-gray-600 dark:text-zinc-400">
                  <li><Link href="/category/mens" className="hover:text-blue-600">Men's Wear</Link></li>
                  <li><Link href="/category/womens" className="hover:text-blue-600">Women's Wear</Link></li>
                  <li><Link href="/category/shoes" className="hover:text-blue-600">Footwear</Link></li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold mb-4 text-blue-600">Home</h4>
                <ul className="space-y-2 text-sm text-gray-600 dark:text-zinc-400">
                  <li><Link href="/category/furniture" className="hover:text-blue-600">Furniture</Link></li>
                  <li><Link href="/category/decor" className="hover:text-blue-600">Decor</Link></li>
                  <li><Link href="/category/kitchen" className="hover:text-blue-600">Kitchen</Link></li>
                </ul>
              </div>
            </div>
          </div>
          <Link href="/deals" className="font-medium hover:text-blue-600 transition-colors">Deals</Link>
          <Link href="/new" className="font-medium hover:text-blue-600 transition-colors">New Arrivals</Link>
        </nav>

        {/* Search Bar */}
        <div className="hidden md:flex flex-1 max-w-md relative">
          <input 
            type="text" 
            placeholder="Search for products..." 
            className="w-full bg-gray-100 dark:bg-zinc-900 border-none rounded-full py-2.5 pl-12 pr-4 focus:ring-2 focus:ring-blue-500 transition-all"
          />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 md:gap-4">
          <button className="p-2 hover:bg-gray-100 dark:hover:bg-zinc-900 rounded-full transition-colors relative">
            <Heart size={22} />
          </button>
          <button className="p-2 hover:bg-gray-100 dark:hover:bg-zinc-900 rounded-full transition-colors relative">
            <ShoppingCart size={22} />
            <span className="absolute top-1 right-1 bg-blue-600 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">0</span>
          </button>
          <Link href="/login" className="p-2 hover:bg-gray-100 dark:hover:bg-zinc-900 rounded-full transition-colors">
            <User size={22} />
          </Link>
          <button 
            className="lg:hidden p-2 hover:bg-gray-100 dark:hover:bg-zinc-900 rounded-full transition-colors"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="lg:hidden bg-white dark:bg-zinc-950 border-t border-gray-100 dark:border-zinc-800 p-4 space-y-4">
          <div className="relative">
            <input 
              type="text" 
              placeholder="Search..." 
              className="w-full bg-gray-100 dark:bg-zinc-900 border-none rounded-xl py-3 pl-12 pr-4"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          </div>
          <nav className="flex flex-col gap-4 font-medium">
            <Link href="/categories" className="py-2 border-b border-gray-50 dark:border-zinc-900">Categories</Link>
            <Link href="/deals" className="py-2 border-b border-gray-50 dark:border-zinc-900">Deals</Link>
            <Link href="/new" className="py-2 border-b border-gray-50 dark:border-zinc-900">New Arrivals</Link>
          </nav>
        </div>
      )}
    </header>
  );
}
