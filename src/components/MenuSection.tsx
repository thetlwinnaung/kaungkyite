import React, { useState, useMemo } from 'react';
import { REGULAR_MENU } from '../data';
import { MenuItem } from '../types';
import { SheetMenuItem } from '../services/menuApi';
import { Search, Plus, Minus, ShoppingBag, Check } from 'lucide-react';

interface MenuSectionProps {
  language: 'my' | 'en';
  onAddToOrder: (item: MenuItem, qty: number) => void;
  cartItems: { [key: string]: number };
  liveMenu?: SheetMenuItem[];
}

export default function MenuSection({
  language,
  onAddToOrder,
  cartItems,
  liveMenu = [],
}: MenuSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | 'curry' | 'soup' | 'side' | 'dessert'>('all');
  const [quantities, setQuantities] = useState<{ [key: string]: number }>({});
  const [addedAnimation, setAddedAnimation] = useState<{ [key: string]: boolean }>({});

  // Merge static menu with live Google Sheet data (price, stock, available)
  const mergedMenu = useMemo(() => {
    const liveMap = new Map(liveMenu.map((item) => [item.id, item]));
    return REGULAR_MENU.map((item) => {
      const live = liveMap.get(item.id);
      return {
        ...item,
        price: live ? live.price : item.price,
        stock: live ? live.stock : undefined,
        available: live ? live.available && live.stock > 0 : true,
      };
    });
  }, [liveMenu]);

  const handleQtyChange = (id: string, delta: number, maxStock?: number) => {
    const current = quantities[id] || 1;
    let next = Math.max(1, current + delta);
    if (maxStock !== undefined) {
      next = Math.min(next, maxStock);
    }
    setQuantities((prev) => ({ ...prev, [id]: next }));
  };

  const handleAdd = (item: MenuItem) => {
    const qty = quantities[item.id] || 1;
    onAddToOrder(item, qty);

    setAddedAnimation((prev) => ({ ...prev, [item.id]: true }));
    setTimeout(() => {
      setAddedAnimation((prev) => ({ ...prev, [item.id]: false }));
    }, 1500);

    setQuantities((prev) => ({ ...prev, [item.id]: 1 }));
  };

  const filteredItems = useMemo(() => {
    return mergedMenu.filter((item) => {
      const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
      const term = searchQuery.toLowerCase();
      const matchesSearch =
        item.name.toLowerCase().includes(term) ||
        item.nameEn.toLowerCase().includes(term) ||
        item.description.toLowerCase().includes(term) ||
        item.descriptionEn.toLowerCase().includes(term);
      return matchesCategory && matchesSearch;
    });
  }, [mergedMenu, searchQuery, activeCategory]);

  const categories = [
    { id: 'all', labelMy: 'အားလုံး', labelEn: 'All Dishes' },
    { id: 'curry', labelMy: 'ဆီပြန်ဟင်းများ', labelEn: 'Curries' },
    { id: 'soup', labelMy: 'ဟင်းရည်များ', labelEn: 'Soups' },
    { id: 'side', labelMy: 'အသုပ်နှင့်အကြော်', labelEn: 'Sides & Salads' },
    { id: 'dessert', labelMy: 'မုန့်အချိုပွဲ', labelEn: 'Desserts' }
  ];

  return (
    <div className="w-full">
      {/* Category Selection Tabs & Search Box */}
      <div className="mb-6 space-y-4">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder={language === 'my' ? 'ဟင်းပွဲအမည်များဖြင့် ရှာဖွေပါ...' : 'Search delicious dishes...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white/70 text-sm focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-hidden transition-all duration-200"
            id="menu-search-input"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id as any)}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 shrink-0 cursor-pointer
                ${activeCategory === cat.id
                  ? 'bg-brand-charcoal text-white shadow-sm'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                }
              `}
              id={`cat-btn-${cat.id}`} > {language === 'my' ? cat.labelMy : cat.labelEn} </button> ))} </div> </div>  {/* Grid of Menu Items */} {filteredItems.length === 0 ? ( <div className="text-center py-12 bg-white rounded-2xl border border-gray-100"> <p className="text-gray-400 text-sm"> {language === 'my' ? 'ရှာဖွေမှုမတွေ့ရှိပါ - အခြားအမည်ဖြင့် ရှာဖွေကြည့်ပါ' : 'No dishes found matching your search.'} </p> </div> ) : ( <div className="grid grid-cols-1 md:grid-cols-2 gap-4"> {filteredItems.map((item) => { const currentQty = quantities[item.id] \vert{}\vert{} 1; const inCartCount = cartItems[item.id] \vert{}\vert{} 0; const isAdded = addedAnimation[item.id]; const isSoldOut = !item.available;  return ( <div key={item.id} id={`menu-card-${item.id}`}
                className={`bg-white rounded-2xl p-4 border border-gray-100 shadow-xs transition-all duration-300 flex flex-col justify-between relative group ${
                  isSoldOut ? 'opacity-65' : 'hover:
