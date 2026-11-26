import React from "react";
import { Button } from "../components/ui/button";

function ProductCard({ item, onRequestQuote }) {
    const {
        title = "3D Printed Custom Model",
        seller = "PrintStudio",
        rating = "4.9",
        reviewsCount = "120",
        distance = "10 mi",
        shippingTime = "3d ship",
        price = "25",
        material = "PLA",
        isFeatured = true,
        imageUrl,
    } = item || {};

    return (
        <article className="product-card">
            <div>
                <div className="product-card-media">
                    {imageUrl ? (
                        <img src={imageUrl} alt={title} />
                    ) : (
                        <span className="product-card-placeholder">
                            3D Model Preview
                        </span>
                    )}

                    <div className="product-card-badges">
                        {isFeatured ? (
                            <span className="badge-featured">Featured</span>
                        ) : (
                            <span />
                        )}
                        <span className="badge-material">{material}</span>
                    </div>
                </div>

                <div className="product-card-body">
                    <h3>{title}</h3>
                    <p className="product-card-seller">{seller}</p>

                    <div className="product-card-meta">
                        <span>
                            ★ {rating} ({reviewsCount})
                        </span>
                        <span>
                            {distance} · {shippingTime}
                        </span>
                    </div>
                </div>
            </div>

            <div className="product-card-footer">
                <div>
                    <span className="product-card-price-label">
                        Starting at
                    </span>
                    <span className="product-card-price">${price}</span>
                </div>

                <Button
                    type="button"
                    onClick={() => onRequestQuote && onRequestQuote(item)}
                >
                    Request Quote
                </Button>
            </div>
        </article>
    );
}

export default ProductCard;