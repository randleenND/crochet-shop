import { Link } from "react-router-dom";
import "./ProductCard.css";

export default function ProductCard({ product }) {
  const price = (product.price_cents / 100).toFixed(2);
  const fallback = "https://placehold.co/600x600/f7f3ec/241f1b?text=No+Image";

  return (
    <Link to={`/product/${product.id}`} className="product-card">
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
      <h3 className="product-card__name">{product.name}</h3>
      <p className="product-card__price">${price}</p>
    </Link>
  );
}