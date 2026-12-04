"use client";

import React, { useEffect, useState } from "react";
// import { Link, useParams } from "";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getCertainShoplist } from "../../api/shopApi";
import "./ShopListingPage.css";

function ShopListingPage() {
    const { listingId } = useParams();

    const [listing, setListing] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadListing() {
            try {
                const data =
                    await getCertainShoplist(listingId);

                setListing(data);
            } catch (requestError) {
                setError(
                    "Unable to load this product listing."
                );
            } finally {
                setLoading(false);
            }
        }

        loadListing();
    }, [listingId]);

    if (loading) {
        return (
            <main className="listing-page">
                Loading listing...
            </main>
        );
    }

    if (error || !listing) {
        return (
            <main className="listing-page">
                <p>{error || "Listing not found."}</p>
                <Link href="/shop">Back to Shop</Link>
            </main>
        );
    }

    return (
        <main className="listing-page">
            <Link
                href="/shop"
                className="back-to-shop"
            >
                ← Back to Shop
            </Link>

            <section className="listing-details">
                {listing.image_url ? (
                    <img
                        src={listing.image_url}
                        alt={listing.title}
                        className="listing-details-image"
                    />
                ) : (
                    <div className="listing-details-placeholder">
                        No Image Available
                    </div>
                )}

                <div className="listing-details-content">
                    <h1>{listing.title}</h1>

                    <p className="listing-description">
                        {listing.description}
                    </p>

                    <p>
                        <strong>Material:</strong>{" "}
                        {listing.material_type}
                    </p>

                    <p>
                        <strong>Price:</strong>{" "}
                        ${listing.base_price}
                    </p>

                    <button type="button">
                        Request Quote
                    </button>
                </div>
            </section>
        </main>
    );
}

export default ShopListingPage;