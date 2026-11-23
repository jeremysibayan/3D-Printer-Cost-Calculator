import React from 'react';

const ProductCard = ({ item, onRequestQuote }) => {
  // Fallback data structure if fields aren't fully populated from the backend yet
  const {
    title = '3D Printed Custom Model',
    seller = 'PrintStudio',
    rating = '4.9',
    reviewsCount = '120',
    distance = '10 mi',
    shippingTime = '3d ship',
    price = '25',
    material = 'PLA',
    isFeatured = true,
    imageUrl
  } = item || {};

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden hover:border-slate-700 transition-all duration-200 flex flex-col justify-between group">
      <div>
        {/* Card Image & Badges Container */}
        <div className="relative h-48 bg-slate-800 overflow-hidden">
          {imageUrl ? (
            <img 
              src={imageUrl} 
              alt={title} 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-600 bg-slate-800/50">
              <span className="text-xs uppercase tracking-wider font-semibold">3D Model Preview</span>
            </div>
          )}

          {/* Top Badges (Featured & Material) */}
          <div className="absolute top-3 left-3 flex gap-2">
            {isFeatured && (
              <span className="bg-emerald-600/90 backdrop-blur-sm text-white text-xs px-2.5 py-1 rounded font-medium">
                Featured
              </span>
            )}
          </div>
          <div className="absolute top-3 right-3">
            <span className="bg-slate-950/80 backdrop-blur-sm text-slate-300 text-xs px-2.5 py-1 rounded font-medium uppercase border border-slate-700/50">
              {material}
            </span>
          </div>
        </div>

        {/* Card Content Details */}
        <div className="p-5 space-y-3">
          <h3 className="font-semibold text-slate-100 text-base line-clamp-1 group-hover:text-emerald-400 transition-colors">
            {title}
          </h3>

          <p className="text-sm text-slate-400 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            {seller}
          </p>

          {/* Rating and Distance Metrics */}
          <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
            <div className="flex items-center gap-1">
              <span className="text-amber-400 font-bold">★</span>
              <span className="text-slate-200 font-medium">{rating}</span>
              <span>({reviewsCount})</span>
            </div>
            <div className="flex items-center gap-2">
              <span>{distance}</span>
              <span>•</span>
              <span>{shippingTime}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Card Footer: Pricing & Action Button */}
      <div className="p-5 pt-0 flex items-center justify-between border-t border-slate-800/60 mt-2">
        <div>
          <span className="text-xs text-slate-400 block">Starting at</span>
          <span className="text-lg font-bold text-slate-100">${price}</span>
        </div>
        <button
          onClick={() => onRequestQuote && onRequestQuote(item)}
          className="bg-amber-600/20 hover:bg-amber-600/30 text-amber-400 border border-amber-500/30 text-sm font-semibold px-4 py-2 rounded-lg transition-colors cursor-pointer"
        >
          Request Quote
        </button>
      </div>
    </div>
  );
};

export default ProductCard;