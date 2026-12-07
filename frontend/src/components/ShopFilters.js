"use client";
import React from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

function ShopFilters({ filters, setFilters, isVendor, sortBy, setSortBy }) {
    const materialsList = [
        { name: "PLA", color: "#10b981" },
        { name: "ABS", color: "#f59e0b" },
        { name: "PETG", color: "#0ea5e9" },
        { name: "TPU", color: "#f43f5e" },
        { name: "Resin", color: "#a855f7" },
        { name: "Nylon", color: "#6366f1" },
        { name: "Carbon Fiber", color: "#94a3b8" },
    ];

    const categoriesList = [
        "Figurines & Miniatures",
        "Engineering Parts",
        "Home Decor",
        "Tabletop Gaming",
    ];

    function handleSliderChange(event, field) {
        setFilters({
            ...filters,
            [field]: Number(event.target.value),
        });
    }

    function handleMaterialToggle(materialName) {
        const exists = filters.materials.includes(materialName);
        const updatedMaterials = exists
            ? filters.materials.filter((m) => m !== materialName)
            : [...filters.materials, materialName];

        setFilters({
            ...filters,
            materials: updatedMaterials,
        });
    }

    function handleCategorySelect(category) {
        setFilters({
            ...filters,
            category: filters.category === category ? "" : category,
        });
    }

    function handleReset() {
        setFilters({
            budget: 1000,
            shippingDistance: 1000,
            materials: [],
            category: "",
            showOnlyMine: false,
        });
        if (typeof setSortBy === "function") {
            setSortBy("featured");
        }
    }

    return (
        <div className="shop-filters">
            <div className="shop-filters-header">
                <h2>Filters</h2>
                <Button
                    type="button"
                    className="shop-reset-button"
                    onClick={handleReset}
                >
                    Reset
                </Button>
            </div>

            {/* Sort By */}
            <div className="shop-filter-group">
                <Label htmlFor="shop-sort-by">Sort By</Label>
                <select
                    id="shop-sort-by"
                    value={sortBy}
                    onChange={(event) => setSortBy(event.target.value)}
                >
                    <option value="featured">Default</option>
                    <option value="distance_asc">Distance: Nearest First</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="newest">Newest</option>
                </select>
            </div>

            {isVendor && (
                <div className="shop-filter-group">
                    <Label className="shop-filter-checkbox">
                        <Input
                            type="checkbox"
                            checked={filters.showOnlyMine}
                            onChange={(event) =>
                                setFilters({
                                    ...filters,
                                    showOnlyMine: event.target.checked,
                                })
                            }
                        />
                        <span>Only show my listings</span>
                    </Label>
                </div>
            )}

            {/* Budget Filter */}
            <div className="shop-filter-group">
                <div className="shop-filter-label-row">
                    <Label htmlFor="filter-budget">Max Budget</Label>
                    <span>
                        {Number(filters.budget) >= 1000
                            ? "Any price, big spender 😎"
                            : `$${filters.budget}`}
                    </span>
                </div>
                <Input
                    id="filter-budget"
                    type="range"
                    min="10"
                    max="1000"
                    step="5"
                    value={filters.budget}
                    onChange={(e) => handleSliderChange(e, "budget")}
                />
            </div>

            {/* Shipping Distance Filter */}
            <div className="shop-filter-group">
                <div className="shop-filter-label-row">
                    <Label htmlFor="filter-distance">Shipping Distance</Label>
                    <span>
                        {Number(filters.shippingDistance) >= 1000
                            ? "Any distance, beware the tariffs 😱"
                            : `Within ${filters.shippingDistance} mi`}
                    </span>
                </div>
                <Input
                    id="filter-distance"
                    type="range"
                    min="10"
                    max="1000"
                    step="10"
                    value={filters.shippingDistance}
                    onChange={(e) => handleSliderChange(e, "shippingDistance")}
                />
            </div>

            {/* Delivery Time Filter (PHASED OUT)*/}
            {/* <div className="shop-filter-group">
                <div className="shop-filter-label-row">
                    <Label htmlFor="filter-delivery">Delivery Time</Label>
                    <span>Within {filters.deliveryTime} days</span>
                </div>
                <Input
                    id="filter-delivery"
                    type="range"
                    min="1"
                    max="30"
                    step="1"
                    value={filters.deliveryTime}
                    onChange={(e) => handleSliderChange(e, "deliveryTime")}
                />
            </div> */}

            <hr className="shop-filter-divider" />

            {/* Material Checkboxes */}
            <div className="shop-filter-group">
                <h3>Material</h3>
                <div className="shop-filter-checkboxes">
                    {materialsList.map((mat) => (
                        <Label
                            key={mat.name}
                            className="shop-filter-checkbox"
                        >
                            <Input
                                type="checkbox"
                                checked={filters.materials.includes(mat.name)}
                                onChange={() => handleMaterialToggle(mat.name)}
                            />
                            <span
                                className="material-dot"
                                style={{ backgroundColor: mat.color }}
                            />
                            <span className="material-name">{mat.name}</span>
                        </Label>
                    ))}
                </div>
            </div>

            <hr className="shop-filter-divider" />

            {/* Category Buttons */}
            <div className="shop-filter-group">
                <h3>Category</h3>
                <div className="shop-category-list">
                    {categoriesList.map((cat) => {
                        const isActive = filters.category === cat;
                        return (
                            <Button
                                key={cat}
                                type="button"
                                className={`shop-category-button ${
                                    isActive ? "active" : ""
                                }`}
                                onClick={() => handleCategorySelect(cat)}
                            >
                                {cat}
                            </Button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

export default ShopFilters;