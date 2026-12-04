"use client";

// import React from "react";
import { Button } from "./ui/button";
// import { useNavigate } from "";
import { useRouter } from "next/navigation";


function ProductCard({
    item,
    onRequestQuote,
    onDelete,
    canDelete,
    canRequestQuoteQuote = true,
}) {
    const {
        title = "3D Printed Custom Model",
        seller = item?.account_name || "PrintStudio",
        distance,
        price = item?.base_price || "Best Offer",
        material = item?.material_type || "Request",
        isFeatured = true,
        image_url,
    } = item || {};

    const router = useRouter();

    return (
        <article className="product-card">
            <div>
                <div className="product-card-media">
                    {image_url ? (
                        <img src={image_url} alt={title} />
                    ) : (
                        <span className="product-card-placeholder">
                            3D Model Preview
                        </span>
                    )}

                    <div className="product-card-badges">
                        {isFeatured ? (
                            <span className="badge-featured">
                                Featured
                            </span>
                        ) : (
                            <span />
                        )}

                        <span className="badge-material">
                            {material}
                        </span>
                    </div>
                </div>

                <div className="product-card-body">
                    <h3>{title}</h3>

                    <p className="product-card-seller">
                        {seller}
                    </p>

                    <div className="product-card-meta">
                        <span>
                            {distance !== undefined &&
                            distance !== null &&
                            distance !== ""
                                ? `${distance} mi`
                                : "Distance not provided"}
                        </span>
                    </div>
                </div>
            </div>

            <div className="product-card-footer">
                <div>
                    <span className="product-card-price-label">
                        Starting at
                    </span>

                    <span className="product-card-price">
                        ${price}
                    </span>
                </div>

                <div className="product-card-actions">
                    <Button
                        type="button"
                        variant="outline"
                        className="flex-1"
                        onClick={() =>
                            router.push(`/shop/${item.id}`)
                        }
                    >
                        View More
                    </Button>

                    <Button
                        type="button"
                        className="flex-1"
                        onClick={() =>
                            onRequestQuote &&
                            onRequestQuote(item)
                        }
                    >
                        Request Quote
                    </Button>

                    {canDelete &&
                        typeof onDelete === "function" && (
                            <Button
                                type="button"
                                variant="outline"
                                className="flex-1 delete-button"
                                onClick={() =>
                                    onDelete(item.id)
                                }
                            >
                                Delete
                            </Button>
                        )}
                </div>
            </div>
        </article>
    );
}

export default ProductCard;