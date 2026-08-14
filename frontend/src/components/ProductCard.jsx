import { Link } from "react-router-dom";
import "./ProductCard.css";

const CARD_TONES = [
  "lavender",
  "butter",
  "powder",
  "mint",
  "pink",
];

export default function ProductCard({ product, colorIndex = 0 }) {
  const price = (product.price_cents / 100).toFixed(2);
  const fallback = "https://placehold.co/600x600/e8e2f8/2a2420?text=RRAND";
  const tone = CARD_TONES[colorIndex % CARD_TONES.length];

  return (
    <Link
      to={`/product/${product.id}`}
      className={`product-card product-card--${tone}`}
    >
      <div className="product-card__image">
        <img
          src={product.image_url || fallback}
          alt={product.name}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = fallback;
          }}
        />
      </div>
      <div className="product-card__meta">
        <h3 className="product-card__name">{product.name}</h3>
        <p className="product-card__price">${price}</p>
      </div>
    </Link>
  );
}
