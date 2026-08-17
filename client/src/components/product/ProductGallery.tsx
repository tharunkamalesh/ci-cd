import React, { useState } from 'react';
import { ProductImage } from '../../types';

export interface ProductGalleryProps {
  images: ProductImage[];
  fallbackUrl?: string;
  name: string;
}

export const ProductGallery: React.FC<ProductGalleryProps> = ({
  images,
  fallbackUrl = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
  name,
}) => {
  const imageList = images.length > 0 ? images.map((img) => img.image_url) : [fallbackUrl];
  const [activeImage, setActiveImage] = useState<string>(imageList[0]);

  return (
    <div className="flex flex-col gap-4">
      {/* Main High-Res Preview */}
      <div className="relative aspect-square w-full rounded-3xl bg-slate-100 border border-slate-200/80 overflow-hidden shadow-card group">
        <img
          src={activeImage}
          alt={name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
      </div>

      {/* Thumbnail Bar */}
      {imageList.length > 1 && (
        <div className="flex items-center gap-3 overflow-x-auto pb-2">
          {imageList.map((url, idx) => (
            <button
              key={idx}
              onClick={() => setActiveImage(url)}
              className={`shrink-0 w-20 h-20 rounded-2xl overflow-hidden border-2 transition-all ${
                activeImage === url
                  ? 'border-primary-600 ring-2 ring-primary-500/30 scale-95'
                  : 'border-slate-200 hover:border-slate-300 opacity-70 hover:opacity-100'
              }`}
            >
              <img src={url} alt={`${name} preview ${idx + 1}`} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
