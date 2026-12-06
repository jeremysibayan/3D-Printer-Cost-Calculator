"use client";
import { Button } from "./ui/button";
import { useRouter } from "next/navigation";

function ProductCard({
    item,
    distance,
    vendorCity,
    onRequestQuote,
    onDelete,
    canDelete,
    canRequestQuote = true,
}) {
    const {
        title = "3D Printed Custom Model",
        seller = item?.account_name || "PrintStudio",
        price = item?.base_price || "Best Offer",
        material = item?.material_type || "Request",
        isFeatured = true,
        image_url,
    } = item || {};

    const resolvedDistance =
        distance !== undefined ? distance : item?.distance_miles;
    const resolvedCity =
        vendorCity || item?.vendor?.address?.city || item?.vendor_city;
    
    const hasValidDistance =
        resolvedDistance !== undefined &&
        resolvedDistance !== null &&
        resolvedDistance !== "" &&
        !Number.isNaN(Number(resolvedDistance));

    const router = useRouter();

    let locationLabel = "Location unavailable";
    if (hasValidDistance) {
        locationLabel = `${resolvedDistance} mi away`;
    } else if (resolvedCity) {
        locationLabel = `From ${resolvedCity}`;
    }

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
                        <span>{locationLabel}</span>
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
                                variant="delete_button" 
                                className="flex-1"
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