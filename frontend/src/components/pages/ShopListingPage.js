"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getCertainShoplist } from "../../api/shopApi";
import "./ShopListingPage.css";
import { Button } from "../ui/button";
import { useAuth } from "../../context/AuthContext";
import CommissionModal from "../CommissionModal";
import LoginModal from "../LoginModal";

function ShopListingPage() {
    const { listingId } = useParams();
    const { user } = useAuth();

    const [listing, setListing] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isCommissionModalOpen, setIsCommissionModalOpen] = useState(false);
    const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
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

    function handleRequestQuote() {
        if (!user) {
            setIsLoginModalOpen(true);
            return;
        }

        setIsCommissionModalOpen(true);
    }

    function handleLoginSuccess() {
        setIsLoginModalOpen(false);
        setIsCommissionModalOpen(true);
    }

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

                    <Button
                        type="button"
                        variant="default"
                        onClick={handleRequestQuote}
                    >
                        Request Quote
                    </Button>
                </div>
            </section>
            
            <LoginModal
                isOpen={isLoginModalOpen}
                onClose={() => setIsLoginModalOpen(false)}
                onLoginSuccess={handleLoginSuccess}
            />
            <CommissionModal
                isOpen={isCommissionModalOpen}
                onClose={() => setIsCommissionModalOpen(false)}
                selectedItem={listing}
            />
        </main>
    );
}

export default ShopListingPage;