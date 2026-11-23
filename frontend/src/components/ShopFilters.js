import React from 'react';

const ShopFilters = ({ filters, setFilters }) => {
  const materialsList = [
    { name: 'PLA', color: 'bg-emerald-500' },
    { name: 'ABS', color: 'bg-amber-500' },
    { name: 'PETG', color: 'bg-sky-500' },
    { name: 'TPU', color: 'bg-rose-500' },
    { name: 'Resin', color: 'bg-purple-500' },
    { name: 'Nylon', color: 'bg-indigo-500' },
    { name: 'Carbon Fiber', color: 'bg-zinc-700' }
  ];

  const categoriesList = [
    'Figurines & Miniatures',
    'Engineering Parts',
    'Home Decor',
    'Tabletop Gaming'
  ];

  const handleSliderChange = (e, field) => {
    setFilters({
      ...filters,
      [field]: Number(e.target.value)
    });
  };

  const handleMaterialToggle = (materialName) => {
    const exists = filters.materials.includes(materialName);
    const updatedMaterials = exists
      ? filters.materials.filter((m) => m !== materialName)
      : [...filters.materials, materialName];

    setFilters({
      ...filters,
      materials: updatedMaterials
    });
  };

  const handleCategorySelect = (category) => {
    setFilters({
      ...filters,
      category: filters.category === category ? '' : category
    });
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-6 text-slate-200">
      <div className="flex justify-between items-center">
        <h2 className="font-semibold text-lg text-slate-100">Filters</h2>
        <button
          onClick={() =>
            setFilters({
              budget: 200,
              shippingDistance: 500,
              deliveryTime: 14,
              materials: [],
              category: ''
            })
          }
          className="text-xs text-slate-400 hover:text-slate-200 underline"
        >
          Reset
        </button>
      </div>

      {/* BUDGET FILTER */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <label className="font-medium text-slate-300">Max Budget</label>
          <span className="text-emerald-400 font-semibold">${filters.budget}</span>
        </div>
        <input
          type="range"
          min="10"
          max="500"
          step="10"
          value={filters.budget}
          onChange={(e) => handleSliderChange(e, 'budget')}
          className="w-full accent-emerald-500 bg-slate-800 cursor-pointer h-2 rounded-lg"
        />
      </div>

      {/* SHIPPING DISTANCE FILTER */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <label className="font-medium text-slate-300">Shipping Distance</label>
          <span className="text-slate-400">Within {filters.shippingDistance} mi</span>
        </div>
        <input
          type="range"
          min="10"
          max="500"
          step="10"
          value={filters.shippingDistance}
          onChange={(e) => handleSliderChange(e, 'shippingDistance')}
          className="w-full accent-emerald-500 bg-slate-800 cursor-pointer h-2 rounded-lg"
        />
      </div>

      {/* DELIVERY TIME FILTER */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <label className="font-medium text-slate-300">Delivery Time</label>
          <span className="text-slate-400">Within {filters.deliveryTime} days</span>
        </div>
        <input
          type="range"
          min="1"
          max="30"
          step="1"
          value={filters.deliveryTime}
          onChange={(e) => handleSliderChange(e, 'deliveryTime')}
          className="w-full accent-emerald-500 bg-slate-800 cursor-pointer h-2 rounded-lg"
        />
      </div>

      <hr className="border-slate-800" />

      {/* MATERIAL CHECKBOXES */}
      <div className="space-y-3">
        <label className="font-medium text-sm text-slate-300 block">Material</label>
        <div className="space-y-2">
          {materialsList.map((mat) => (
            <label key={mat.name} className="flex items-center gap-3 text-sm cursor-pointer group">
              <input
                type="checkbox"
                checked={filters.materials.includes(mat.name)}
                onChange={() => handleMaterialToggle(mat.name)}
                className="rounded bg-slate-800 border-slate-700 text-emerald-600 focus:ring-emerald-500 h-4 w-4"
              />
              <span className="flex items-center gap-2 text-slate-300 group-hover:text-white">
                <span className={`w-2.5 h-2.5 rounded-full ${mat.color}`}></span>
                {mat.name}
              </span>
            </label>
          ))}
        </div>
      </div>

      <hr className="border-slate-800" />

      {/* CATEGORY SELECTION */}
      <div className="space-y-3">
        <label className="font-medium text-sm text-slate-300 block">Category</label>
        <div className="space-y-1.5">
          {categoriesList.map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategorySelect(cat)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                filters.category === cat
                  ? 'bg-emerald-600/20 text-emerald-400 font-medium border border-emerald-500/30'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ShopFilters;