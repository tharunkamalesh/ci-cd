import React from 'react';
import { Product } from '../../types';
import { ProductCard } from './ProductCard';
import { EmptyState } from '../common/EmptyState';
import { PackageSearch } from 'lucide-react';

export interface ProductGridProps {
  products: Product[];
  isLoading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
}

export const ProductGrid: React.FC<ProductGridProps> = ({
  products,
  isLoading = false,
  emptyTitle = 'No products found',
  emptyDescription = 'Try adjusting your search query, filter criteria, or category selection.',
}) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="bg-white rounded-2xl border border-slate-100 p-4 shadow-soft flex flex-col gap-3 animate-pulse"
          >
            <div className="w-full aspect-square bg-slate-200 rounded-xl" />
            <div className="w-1/3 h-3 bg-slate-200 rounded" />
            <div className="w-3/4 h-4 bg-slate-200 rounded" />
            <div className="w-1/2 h-3 bg-slate-200 rounded" />
            <div className="w-full h-8 bg-slate-200 rounded-xl mt-2" />
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <EmptyState
        icon={<PackageSearch className="w-8 h-8 text-primary-600" />}
        title={emptyTitle}
        description={emptyDescription}
        actionText="View All Products"
        actionHref="/shop"
      />
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
};
