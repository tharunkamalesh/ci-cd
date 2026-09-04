import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, SlidersHorizontal, X, ArrowUpDown, Sparkles, LayoutGrid } from 'lucide-react';
import api from '../../api/client';
import { Product, Category, Pagination as PaginationType } from '../../types';
import { fallbackProducts, fallbackCategories } from '../../data/fallbackData';
import { ProductCard } from '../../components/product/ProductCard';
import { ProductFilters, FilterState } from '../../components/product/ProductFilters';
import { Pagination } from '../../components/common/Pagination';
import { Modal } from '../../components/common/Modal';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const ShopPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [pagination, setPagination] = useState<PaginationType>({ total: 0, page: 1, limit: 16, totalPages: 1 });
  const [isLoading, setIsLoading] = useState(true);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Parse state from URL params
  const currentCategory = searchParams.get('category') || '';
  const currentSearch = searchParams.get('search') || '';
  const currentSort = searchParams.get('sort') || 'featured';
  const currentPage = parseInt(searchParams.get('page') || '1', 10);
  const currentMinPrice = searchParams.get('minPrice') || '';
  const currentMaxPrice = searchParams.get('maxPrice') || '';
  const currentInStock = searchParams.get('inStock') === 'true';
  const currentFeatured = searchParams.get('featured') === 'true';

  const filterState: FilterState = {
    category: currentCategory,
    minPrice: currentMinPrice,
    maxPrice: currentMaxPrice,
    inStock: currentInStock,
    featured: currentFeatured,
  };

  const fetchCategories = async () => {
    try {
      const res = await api.get('/categories');
      if (res.data.success && res.data.data.length > 0) {
        setCategories(res.data.data);
      } else {
        setCategories(fallbackCategories);
      }
    } catch (err) {
      console.error('Failed to load categories, using fallback:', err);
      setCategories(fallbackCategories);
    }
  };

  const fetchProducts = useCallback(async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams(searchParams);
      if (!params.has('limit')) params.set('limit', '16');

      const res = await api.get(`/products?${params.toString()}`);
      if (res.data.success && res.data.data.length > 0) {
        setProducts(res.data.data);
        if (res.data.pagination) {
          setPagination(res.data.pagination);
        }
      } else {
        setProducts(fallbackProducts);
        setPagination({ total: fallbackProducts.length, page: 1, limit: 16, totalPages: 1 });
      }
    } catch (err) {
      console.error('Failed to fetch products, using fallback:', err);
      setProducts(fallbackProducts);
      setPagination({ total: fallbackProducts.length, page: 1, limit: 16, totalPages: 1 });
    } finally {
      setIsLoading(false);
    }
  }, [searchParams]);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [fetchProducts]);

  const updateFilters = (newFilters: FilterState) => {
    const params = new URLSearchParams(searchParams);
    if (newFilters.category) params.set('category', newFilters.category);
    else params.delete('category');

    if (newFilters.minPrice) params.set('minPrice', newFilters.minPrice);
    else params.delete('minPrice');

    if (newFilters.maxPrice) params.set('maxPrice', newFilters.maxPrice);
    else params.delete('maxPrice');

    if (newFilters.inStock) params.set('inStock', 'true');
    else params.delete('inStock');

    if (newFilters.featured) params.set('featured', 'true');
    else params.delete('featured');

    params.set('page', '1');
    setSearchParams(params);
  };

  const handleSortChange = (newSort: string) => {
    const params = new URLSearchParams(searchParams);
    params.set('sort', newSort);
    params.set('page', '1');
    setSearchParams(params);
  };

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', newPage.toString());
    setSearchParams(params);
  };

  const resetFilters = () => {
    const params = new URLSearchParams();
    if (currentSearch) params.set('search', currentSearch);
    setSearchParams(params);
  };

  const currentCategoryObj = categories.find((c) => c.slug === currentCategory);

  return (
    <div className="bg-slate-50/70 min-h-screen pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Amazon-Style Results Summary & Sort Header */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-sm sm:text-base font-black text-slate-900">
              {currentSearch ? (
                <>
                  Results for <span className="text-amber-600 font-extrabold">"{currentSearch}"</span>
                </>
              ) : currentCategoryObj ? (
                currentCategoryObj.name
              ) : (
                'All Marketplace Products'
              )}
            </h1>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Showing {products.length > 0 ? (currentPage - 1) * pagination.limit + 1 : 0}-
              {Math.min(currentPage * pagination.limit, pagination.total)} of {pagination.total} results
            </p>
          </div>

          {/* Sort & Mobile Filter Buttons */}
          <div className="flex items-center gap-3">
            {/* Mobile Filter Toggle */}
            <button
              onClick={() => setIsMobileFilterOpen(true)}
              className="lg:hidden py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" /> Filters
            </button>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-bold hidden sm:inline">Sort by:</span>
              <select
                value={currentSort}
                onChange={(e) => handleSortChange(e.target.value)}
                className="bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-400 cursor-pointer shadow-sm"
              >
                <option value="featured">Featured Deals</option>
                <option value="popular">Best Sellers / Most Popular</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Avg. Customer Review</option>
                <option value="newest">Newest Arrivals</option>
              </select>
            </div>
          </div>
        </div>

        {/* Main Content Layout: Sidebar + Product Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Desktop Left Sidebar Filters (3 Cols) */}
          <div className="hidden lg:block lg:col-span-3 sticky top-28">
            <ProductFilters
              categories={categories}
              filters={filterState}
              onChange={updateFilters}
              onReset={resetFilters}
            />
          </div>

          {/* Product Cards Grid Area (9 Cols) */}
          <div className="lg:col-span-9 space-y-6">
            {isLoading ? (
              <div className="min-h-[400px] flex items-center justify-center bg-white rounded-3xl border border-slate-200">
                <LoadingSpinner size="lg" text="Searching marketplace items..." />
              </div>
            ) : products.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-sm space-y-4">
                <h3 className="text-lg font-black text-slate-900">No products found</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  We couldn't find any products matching your current search or filters. Try clearing some filters.
                </p>
                <button
                  onClick={resetFilters}
                  className="py-2.5 px-6 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs shadow-sm"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {/* Pagination Controls */}
                {pagination.totalPages > 1 && (
                  <div className="pt-6 flex justify-center">
                    <Pagination
                      currentPage={pagination.page}
                      totalPages={pagination.totalPages}
                      onPageChange={handlePageChange}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filters Modal */}
      <Modal
        isOpen={isMobileFilterOpen}
        onClose={() => setIsMobileFilterOpen(false)}
        title="Filter Marketplace"
      >
        <ProductFilters
          categories={categories}
          filters={filterState}
          onChange={(newFilters) => {
            updateFilters(newFilters);
            setIsMobileFilterOpen(false);
          }}
          onReset={() => {
            resetFilters();
            setIsMobileFilterOpen(false);
          }}
        />
      </Modal>
    </div>
  );
};
