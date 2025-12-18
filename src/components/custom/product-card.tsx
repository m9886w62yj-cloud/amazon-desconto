'use client';

import { Product } from '@/lib/types';
import { Star, Heart, TrendingDown, ShoppingCart, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProductCardProps {
  product: Product;
  onFavoriteToggle: (product: Product) => void;
  isFavorite: boolean;
  onClick: () => void;
  onBuyClick: () => void;
}

export function ProductCard({ product, onFavoriteToggle, isFavorite, onClick, onBuyClick }: ProductCardProps) {
  return (
    <div
      className="group relative bg-[#1A1A1A] rounded-2xl overflow-hidden border border-[#2A2A2A] hover:border-[#FFA500] transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-[#FFA500]/20"
    >
      {/* Discount Badge */}
      {product.discount > 0 && (
        <div className="absolute top-4 left-4 z-10 bg-gradient-to-r from-[#FFA500] to-[#FF8C00] text-black px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 shadow-lg">
          <TrendingDown className="w-3 h-3" />
          {product.discount}% OFF
        </div>
      )}

      {/* Favorite Button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onFavoriteToggle(product);
        }}
        className={cn(
          "absolute top-4 right-4 z-10 p-2 rounded-full transition-all duration-300 backdrop-blur-sm",
          isFavorite 
            ? "bg-[#FFA500] text-black" 
            : "bg-black/50 text-white hover:bg-[#FFA500] hover:text-black"
        )}
      >
        <Heart className={cn("w-4 h-4", isFavorite && "fill-current")} />
      </button>

      {/* Product Image */}
      <div 
        className="relative h-48 bg-[#0D0D0D] overflow-hidden cursor-pointer"
        onClick={onClick}
      >
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
      </div>

      {/* Product Info */}
      <div className="p-5 space-y-3">
        {/* Category */}
        <div className="text-[#FFA500] text-xs font-medium uppercase tracking-wider">
          {product.category}
        </div>

        {/* Product Name */}
        <h3 
          className="text-white font-semibold text-base line-clamp-2 min-h-[3rem] leading-tight cursor-pointer hover:text-[#FFA500] transition-colors"
          onClick={onClick}
        >
          {product.name}
        </h3>

        {/* Rating */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={cn(
                  "w-4 h-4",
                  i < Math.floor(product.rating)
                    ? "fill-[#FFA500] text-[#FFA500]"
                    : "text-[#3A3A3A]"
                )}
              />
            ))}
          </div>
          <span className="text-white text-sm font-medium">{product.rating}</span>
          <span className="text-gray-500 text-xs">({product.reviewCount})</span>
        </div>

        {/* Price */}
        <div className="flex items-end gap-3 pt-2 border-t border-[#2A2A2A]">
          <div className="flex flex-col">
            <span className="text-2xl font-bold text-[#FFA500]">
              ${product.price.toFixed(2)}
            </span>
            {product.originalPrice > product.price && (
              <span className="text-gray-500 text-sm line-through">
                ${product.originalPrice.toFixed(2)}
              </span>
            )}
          </div>
          <div className={cn(
            "ml-auto px-2 py-1 rounded text-xs font-medium",
            product.inStock 
              ? "bg-green-500/20 text-green-400" 
              : "bg-red-500/20 text-red-400"
          )}>
            {product.inStock ? 'Em Estoque' : 'Fora de Estoque'}
          </div>
        </div>

        {/* Botão Comprar na Amazon */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onBuyClick();
          }}
          className="w-full bg-gradient-to-r from-[#FFA500] to-[#FF8C00] text-black py-3 rounded-xl font-bold text-sm hover:shadow-lg hover:shadow-[#FFA500]/50 transition-all duration-300 flex items-center justify-center gap-2"
        >
          <ShoppingCart className="w-4 h-4" />
          Comprar na Amazon
          <ExternalLink className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}
