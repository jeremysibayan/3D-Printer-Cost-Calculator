"use client";

import React, { useEffect, useState } from "react";
import {
    customerRequestProduct,
    getAllShopList,
    vendorCreateProduct,
    deleteCertainShoplist,
} from "../../api/shopApi";

import ShopFilters from "../ShopFilters";
import ProductCard from "../ProductCard";
import CommissionModal from "../CommissionModal";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

import "./ShopPage.css";

function formatApiError(requestError, fallbackMessage) {
    const detail = requestError?.response?.data?.detail;

    if (!detail) {
        return requestError?.message || fallbackMessage;
    }

    if (typeof detail === "string") {
        return detail;
    }

    if (Array.isArray(detail)) {
        return detail
            .map((err) => {
                if (typeof err === "string") return err;

                const field = Array.isArray(err?.loc)
                    ? err.loc
                          .filter((part) => part !== "body")
                          .join(".")
                    : "";

                return field
                    ? `${field}: ${err?.msg}`
                    : err?.msg || JSON.stringify(err);
            })
            .join(" | ");
    }

    if (typeof detail === "object") {
        return detail.msg || JSON.stringify(detail);
    }

    return fallbackMessage;
}

const DEFAULT_NEW_LISTING = {
    title: "",
    description: "",
    image_url: "",
    post_type: "product",
    material: "PLA",
    price: "",
    estimated_delivery_days: "3",
    distance: "",
    shippingTime: "3d ship",
    category: "Figurines & Miniatures",
};

function ShopPage() {
    const { user } = useAuth();

    const isVendor =
        String(user?.role || "").toLowerCase() === "vendor";

    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const [selectedItemForQuote, setSelectedItemForQuote] =
        useState(null);

    const [isCommissionModalOpen, setIsCommissionModalOpen] =
        useState(false);

    const [showCreateForm, setShowCreateForm] = useState(false);

    const [newListing, setNewListing] =
        useState(DEFAULT_NEW_LISTING);

    const [filters, setFilters] = useState({
        budget: 200,
        shippingDistance: 500,
        deliveryTime: 14,
        materials: [],
        category: "",
        myOwnListings: false,
    });

    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        loadListings();
    }, []);

    async function loadListings() {
        try {
            setLoading(true);
            setError("");

            const data = await getAllShopList();

            setListings(Array.isArray(data) ? data : []);
        } catch (requestError) {
            setError(
                formatApiError(
                    requestError,
                    "Unable to load shop listings."
                )
            );
        } finally {
            setLoading(false);
        }
    }

    async function handleCreateListing(event) {
        event.preventDefault();

        if (!isVendor) {
            setError("Only vendors can create shop listings.");
            return;
        }

        setSubmitting(true);

        try {
            setError("");

            const numericPrice = Number(newListing.price);

            const numericDeliveryDays = Number(
                newListing.estimated_delivery_days
            );

            const numericDistance = Number(
                newListing.distance
            );

            await vendorCreateProduct({
                title: newListing.title,
                description: newListing.description,
                image_url:
                    newListing.image_url.trim() || null,
                post_type: newListing.post_type,
                material_type: newListing.material,
                material: newListing.material,
                base_price: numericPrice,
                price: numericPrice,
                estimated_delivery_days:
                    numericDeliveryDays,
                distance: numericDistance,
                category: newListing.category,
                shippingTime: `${numericDeliveryDays}d ship`,
            });

            await loadListings();

            setNewListing(DEFAULT_NEW_LISTING);
            setShowCreateForm(false);
        } catch (requestError) {
            setError(
                formatApiError(
                    requestError,
                    "Unable to create listing."
                )
            );
        } finally {
            setSubmitting(false);
        }
    }

    async function handleDeleteListing(listingId) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this listing?"
        );

        if (!confirmed) {
            return;
        }

        try {
            setError("");

            await deleteCertainShoplist(listingId);

            setListings((currentListings) =>
                currentListings.filter(
                    (listing) =>
                        String(listing.id) !==
                        String(listingId)
                )
            );
        } catch (requestError) {
            console.error(
                "Delete listing error:",
                requestError
            );

            setError(
                formatApiError(
                    requestError,
                    "Unable to delete this listing."
                )
            );
        }
    }

    function handleOpenQuoteModal(item) {
        setSelectedItemForQuote(item);
        setIsCommissionModalOpen(true);
    }

    function handleCloseQuoteModal() {
        setIsCommissionModalOpen(false);
        setSelectedItemForQuote(null);
    }

    const filteredListings = listings.filter((item) => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    const searchableText = [
        item.title,
        item.description,
        item.material_type,
        item.material,
        item.category,
        item.vendor_username,
        item.vendor_name,
    ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

    const matchesSearch =
        !normalizedSearch ||
        searchableText.includes(normalizedSearch);

    const itemPrice = Number(
        item.base_price ?? item.price ?? 0
    );

    const itemMaterial =
        item.material_type ?? item.material;

    const matchesBudget =
        itemPrice <= filters.budget;

    const matchesMaterial =
        filters.materials.length === 0 ||
        filters.materials.includes(itemMaterial);

    const matchesCategory =
        !filters.category ||
        item.category === filters.category;

    const matchesOwner =
        !filters.myOwnListings ||
        String(item.vendor_id) === String(user?.id);

    return (
        matchesSearch &&
        matchesBudget &&
        matchesMaterial &&
        matchesCategory &&
        matchesOwner
    );
});

    if (loading) {
        return (
            <main className="shop-page">
                <p>Loading shop listings...</p>
            </main>
        );
    }

    return (
        <main className="shop-page">
            <div className="shop-heading">
                <div>
                    <h1>Shop &amp; Commissions</h1>

                    <p>
                        Browse 3D printed products, filter by
                        material or budget, and request custom
                        commissions.
                    </p>
                </div>

                {isVendor && (
                    <Button
                        type="button"
                        onClick={() =>
                            setShowCreateForm(
                                (previousValue) =>
                                    !previousValue
                            )
                        }
                    >
                        {showCreateForm
                            ? "Close Listing Form"
                            : "+ Create Listing"}
                    </Button>
                )}
            </div>

            {error && (
                <p className="page-error" role="alert">
                    {error}
                </p>
            )}

            {isVendor && showCreateForm && (
                <form
                    className="shop-create-form"
                    onSubmit={handleCreateListing}
                >
                    <h2>New Vendor Listing</h2>

                    <Label>
                        Listing Title

                        <Input
                            type="text"
                            placeholder="e.g. Calibration Benchy"
                            value={newListing.title}
                            onChange={(event) =>
                                setNewListing({
                                    ...newListing,
                                    title: event.target.value,
                                })
                            }
                            required
                        />
                    </Label>

                    <Label>
                        Description

                        <textarea
                            rows="3"
                            placeholder="Describe dimensions, finish, print quality, or notes..."
                            value={newListing.description}
                            onChange={(event) =>
                                setNewListing({
                                    ...newListing,
                                    description:
                                        event.target.value,
                                })
                            }
                            required
                        />
                    </Label>

                    <Label>
                        Image URL (optional)

                        <Input
                            type="url"
                            placeholder="https://example.com/my-print.jpg"
                            value={newListing.image_url}
                            onChange={(event) =>
                                setNewListing({
                                    ...newListing,
                                    image_url:
                                        event.target.value,
                                })
                            }
                        />
                    </Label>

                    <Label>
                        Post Type

                        <select
                            value={newListing.post_type}
                            onChange={(event) =>
                                setNewListing({
                                    ...newListing,
                                    post_type:
                                        event.target.value,
                                })
                            }
                        >
                            <option value="product">
                                Product
                            </option>

                            <option value="commission">
                                Commission
                            </option>
                        </select>
                    </Label>

                    <Label>
                        Material

                        <select
                            value={newListing.material}
                            onChange={(event) =>
                                setNewListing({
                                    ...newListing,
                                    material:
                                        event.target.value,
                                })
                            }
                        >
                            <option value="PLA">PLA</option>
                            <option value="ABS">ABS</option>
                            <option value="PETG">PETG</option>
                            <option value="TPU">TPU</option>
                            <option value="Resin">Resin</option>
                            <option value="Nylon">Nylon</option>
                            <option value="Carbon Fiber">
                                Carbon Fiber
                            </option>
                        </select>
                    </Label>

                    <Label>
                        Category

                        <select
                            value={newListing.category}
                            onChange={(event) =>
                                setNewListing({
                                    ...newListing,
                                    category:
                                        event.target.value,
                                })
                            }
                        >
                            <option value="Figurines & Miniatures">
                                Figurines &amp; Miniatures
                            </option>

                            <option value="Engineering Parts">
                                Engineering Parts
                            </option>

                            <option value="Home Decor">
                                Home Decor
                            </option>

                            <option value="Tabletop Gaming">
                                Tabletop Gaming
                            </option>
                        </select>
                    </Label>

                    <Label>
                        Base Price ($)

                        <Input
                            type="number"
                            placeholder="e.g. 15"
                            min="1"
                            step="any"
                            value={newListing.price}
                            onChange={(event) =>
                                setNewListing({
                                    ...newListing,
                                    price: event.target.value,
                                })
                            }
                            required
                        />
                    </Label>

                    <Label>
                        Estimated Delivery (Days)

                        <Input
                            type="number"
                            placeholder="e.g. 3"
                            min="1"
                            step="1"
                            value={
                                newListing.estimated_delivery_days
                            }
                            onChange={(event) =>
                                setNewListing({
                                    ...newListing,
                                    estimated_delivery_days:
                                        event.target.value,
                                })
                            }
                            required
                        />
                    </Label>

                    <Label>
                        Distance (Miles)

                        <Input
                            type="number"
                            placeholder="e.g. 10"
                            min="0"
                            step="0.1"
                            value={newListing.distance}
                            onChange={(event) =>
                                setNewListing({
                                    ...newListing,
                                    distance:
                                        event.target.value,
                                })
                            }
                            required
                        />
                    </Label>

                    <Button
                        type="submit"
                        disabled={submitting}
                    >
                        {submitting
                            ? "Saving..."
                            : "Publish Listing"}
                    </Button>
                </form>
            )}

            <div className="shop-layout">
                <aside className="shop-sidebar">
                    <ShopFilters
                        filters={filters}
                        setFilters={setFilters}
                        isVendor={isVendor}
                    />
                </aside>

                <section className="shop-results">
                    <div className="shop-search">
                        <Label htmlFor="shop-search-input">
                            Search Listings
                        </Label>

                        <Input
                            id="shop-search-input"
                            type="search"
                            placeholder="Search by title, material, category, or seller..."
                            value={searchTerm}
                            onChange={(event) =>
                                setSearchTerm(event.target.value)
                            }
                        />
                    </div>
                    <h2>
                        Available Listings (
                        {filteredListings.length})
                    </h2>

                    {filteredListings.length === 0 ? (
                        <p className="empty-message">
                            No listings match your current
                            filters.
                        </p>
                    ) : (
                        <div className="shop-grid">
                            {filteredListings.map((item) => (
                                <ProductCard
                                    key={item.id || item._id}
                                    item={item}
                                    onRequestQuote={
                                        handleOpenQuoteModal
                                    }
                                    canDelete={
                                        isVendor &&
                                        String(item.vendor_id) ===
                                            String(user.id)
                                    }
                                    onDelete={
                                        handleDeleteListing
                                    }
                                />
                            ))}
                        </div>
                    )}
                </section>
            </div>

            <CommissionModal
                isOpen={isCommissionModalOpen}
                onClose={handleCloseQuoteModal}
                selectedItem={selectedItemForQuote}
            />
        </main>
    );
}

export default ShopPage;