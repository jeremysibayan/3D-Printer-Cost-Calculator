import React, { useState, useEffect } from 'react';
import { getAllShopList } from '../api/shopApi';
import ShopFilters from '../components/ShopFilters';
import ProductCard from '../components/ProductCard';

const ShopPage = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter state matching the Figma wireframe specifications
  const [filters, setFilters] = useState({
    budget: 200,
    shippingDistance: 500,
    deliveryTime: 14,
    materials: [],
    category: ''
  });

  useEffect(() => {
    const fetchListings = async () => {
      try {
        setLoading(true);
        // Calls the API function provided by your groupmate
        const data = await getAllShopList();
        setListings(data);
      } catch (err) {
        console.error('Error fetching shop listings:', err);
        setError('Failed to load marketplace listings. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchListings();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-8">
        
        {/* Left Sidebar: Filters */}
        <aside className="w-full md:w-64 shrink-0">
          <ShopFilters filters={filters} setFilters={setFilters} />
        </aside>

        {/* Main Marketplace Area */}
        <main className="flex-1">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-2xl font-bold">Shop & Commissions</h1>
              <p className="text-slate-400 text-sm">Browse 3D printed products and commission local vendors.</p>
            </div>
            <span className="text-slate-400 text-sm">{listings.length} results</span>
          </div>

          {loading ? (
            <div className="flex justify-center items-center h-64 text-slate-400">
              Loading marketplace listings...
            </div>
          ) : error ? (
            <div className="bg-red-950/50 border border-red-800 text-red-200 p-4 rounded-lg">
              {error}
            </div>
          ) : listings.length === 0 ? (
            <div className="text-center py-16 text-slate-400">
              No listings found matching your criteria.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {listings.map((item) => (
                <ProductCard key={item.id || item._id} item={item} />
              ))}
            </div>
          )}
        </main>

      </div>
    </div>
  );
};

export default ShopPage;