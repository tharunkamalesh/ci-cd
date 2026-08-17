import React from 'react';
import { Category } from '../../types';
import { RotateCcw, Filter, Check, Star, Sparkles, Flame, Percent } from 'lucide-react';
import { RatingStars } from '../common/RatingStars';

export interface FilterState {
  category: string;
  minPrice: string;
  maxPrice: string;
  inStock: boolean;
  featured: boolean;
}

export interface ProductFiltersProps {
  categories: Category[];
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  onReset: () => void;
  className?: string;
}

export const ProductFilters: React.FC<ProductFiltersProps> = ({
  categories,
  filters,
  onChange,
  onReset,
  className = '',
}) => {
  const handleCategoryChange = (slug: string) => {
    onChange({
      ...filters,
      category: filters.category === slug ? '' : slug,
    });
  };

  const setPriceBracket = (min: string, max: string) => {
    onChange({
      ...filters,
      minPrice: min,
      maxPrice: max,
    });
  };

  const hasActiveFilters =
    filters.category !== '' ||
    filters.minPrice !== '' ||
    filters.maxPrice !== '' ||
    filters.inStock ||
    filters.featured;

  return (
    <div className={`bg-white rounded-3xl border border-slate-200/80 p-5 shadow-sm space-y-6 ${className}`}>
      {/* Filter Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-amber-500" />
          <h3 className="font-black text-slate-900 text-sm">Filter Results</h3>
        </div>
        {hasActiveFilters && (
          <button
            onClick={onReset}
            className="text-[11px] font-bold text-rose-600 hover:underline flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" /> Clear all
          </button>
        )}
      </div>

      {/* 1. Department / Category */}
      <div>
        <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider mb-2.5">
          Department
        </h4>
        <div className="space-y-1 max-h-56 overflow-y-auto pr-1 scrollbar-thin">
          <button
            onClick={() => handleCategoryChange('')}
            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              filters.category === ''
                ? 'bg-amber-100 text-slate-950 font-black'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <span>All Departments</span>
            {filters.category === '' && <Check className="w-3.5 h-3.5" />}
          </button>

          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleCategoryChange(cat.slug)}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filters.category === cat.slug
                  ? 'bg-amber-100 text-slate-950 font-black'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span className="truncate text-left">{cat.name}</span>
              <span className="text-[10px] text-slate-400 font-normal ml-2">
                ({cat.product_count || 4})
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* 2. Customer Reviews */}
      <div className="pt-3 border-t border-slate-100">
        <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider mb-2.5">
          Customer Reviews
        </h4>
        <div className="space-y-1.5 text-xs text-slate-700 font-medium">
          <button
            onClick={() => onChange({ ...filters, featured: true })}
            className="flex items-center gap-1.5 hover:text-amber-600 w-full text-left"
          >
            <RatingStars rating={4} size="sm" />
            <span className="text-slate-600 text-[11px]">& Up</span>
          </button>
          <button
            onClick={() => onChange({ ...filters, featured: true })}
            className="flex items-center gap-1.5 hover:text-amber-600 w-full text-left"
          >
            <RatingStars rating={3} size="sm" />
            <span className="text-slate-600 text-[11px]">& Up</span>
          </button>
        </div>
      </div>

      {/* 3. Price Brackets & Range */}
      <div className="pt-3 border-t border-slate-100 space-y-3">
        <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">
          Price Range
        </h4>

        {/* Quick Price Buttons */}
        <div className="space-y-1 text-xs">
          <button
            onClick={() => setPriceBracket('0', '50')}
            className="block text-left text-slate-600 hover:text-amber-600 py-0.5 hover:underline"
          >
            Under $50
          </button>
          <button
            onClick={() => setPriceBracket('50', '100')}
            className="block text-left text-slate-600 hover:text-amber-600 py-0.5 hover:underline"
          >
            $50 to $100
          </button>
          <button
            onClick={() => setPriceBracket('100', '250')}
            className="block text-left text-slate-600 hover:text-amber-600 py-0.5 hover:underline"
          >
            $100 to $250
          </button>
          <button
            onClick={() => setPriceBracket('250', '')}
            className="block text-left text-slate-600 hover:text-amber-600 py-0.5 hover:underline"
          >
            $250 & Above
          </button>
        </div>

        {/* Custom Min / Max Inputs */}
        <div className="flex items-center gap-2 pt-1">
          <div className="relative flex-1">
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">$</span>
            <input
              type="number"
              placeholder="Min"
              min="0"
              value={filters.minPrice}
              onChange={(e) => onChange({ ...filters, minPrice: e.target.value })}
              className="w-full pl-5 pr-2 py-1 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-amber-400"
            />
          </div>
          <span className="text-slate-400 text-xs">-</span>
          <div className="relative flex-1">
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">$</span>
            <input
              type="number"
              placeholder="Max"
              min="0"
              value={filters.maxPrice}
              onChange={(e) => onChange({ ...filters, maxPrice: e.target.value })}
              className="w-full pl-5 pr-2 py-1 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-amber-400"
            />
          </div>
        </div>
      </div>

      {/* 4. Deals & Availability */}
      <div className="pt-3 border-t border-slate-100 space-y-2.5">
        <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">
          Deals & Availability
        </h4>

        <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={filters.inStock}
            onChange={(e) => onChange({ ...filters, inStock: e.target.checked })}
            className="w-4 h-4 rounded border-slate-300 text-amber-500 focus:ring-amber-400"
          />
          <span>In Stock Only</span>
        </label>

        <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={filters.featured}
            onChange={(e) => onChange({ ...filters, featured: e.target.checked })}
            className="w-4 h-4 rounded border-slate-300 text-amber-500 focus:ring-amber-400"
          />
          <span className="flex items-center gap-1 font-bold text-amber-900">
            <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" /> Featured Deals
          </span>
        </label>
      </div>
    </div>
  );
};
