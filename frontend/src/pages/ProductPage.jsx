import "./ProductPage.css";
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

export default function ProductPage() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [allProducts, setAllProducts] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [detailsOpen, setDetailsOpen] = useState(true);
  const [loading, setLoading] = useState(true);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    setLoading(true);
    setQuantity(1);
    fetch(`${API_URL}/api/products/${id}`)
      .then((res) => res.json())
      .then(setProduct)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  // Fetched once and filtered client-side, same pattern the shop page already uses.
  useEffect(() => {
    fetch(`${API_URL}/api/products`)
      .then((res) => res.json())
      .then(setAllProducts)
      .catch(console.error);
  }, []);

  const similarProducts = useMemo(() => {
    if (!product) return [];

    const others = allProducts.filter((p) => p.id !== product.id);
    const currentCategory = product.category?.trim().toLowerCase();

    const sameCategory = others.filter(
      (p) => p.category?.trim().toLowerCase() === currentCategory
    );
    const otherCategories = others.filter(
      (p) => p.category?.trim().toLowerCase() !== currentCategory
    );

    // Same-category items first, then everything else fills the remaining slots.
    return [...sameCategory, ...otherCategories].slice(0, 10);
  }, [allProducts, product]);

  if (loading) {
    return <p className="product__status">Winding the yarn — loading…</p>;
  }

  if (!product) {
    return <p className="product__status">We couldn't find that piece.</p>;
  }

  const priceLabel = `$${(product.price_cents / 100).toFixed(2)}`;
  const inStock = product.stock_quantity > 0;

  const decrement = () => setQuantity((q) => Math.max(1, q - 1));
  const increment = () =>
    setQuantity((q) => Math.min(product.stock_quantity || 1, q + 1));

  const handleAddToCart = () => {
    addToCart(product.id, quantity);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  return (
    <main className="product">
      <nav className="product__crumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/">Shop</Link>
        {product.category && (
          <>
            <span>/</span>
            <span>{product.category}</span>
          </>
        )}
        <span>/</span>
        <span className="product__crumb-current">{product.name}</span>
      </nav>

      <div className="product__layout">
        <div className="product__gallery">
          <img
            className="product__image"
            src={product.image_url || "/placeholder.jpg"}
            alt={product.name}
          />
        </div>

        <div className="product__info">
          {product.category && (
            <p className="product__eyebrow">{product.category}</p>
          )}
          <h1 className="product__name">{product.name}</h1>
          {product.yarn_color && (
            <p className="product__variant">Colorway: {product.yarn_color}</p>
          )}
          <p className="product__price">{priceLabel}</p>

          <div className="product__stock">
            {inStock ? (
              <span className="product__stock-badge product__stock-badge--in">
                In stock — {product.stock_quantity} left
              </span>
            ) : (
              <span className="product__stock-badge product__stock-badge--out">
                Sold out
              </span>
            )}
          </div>

          <div className="product__purchase-row">
            <div className="product__qty">
              <button
                type="button"
                onClick={decrement}
                aria-label="Decrease quantity"
                disabled={!inStock}
              >
                −
              </button>
              <span>{quantity}</span>
              <button
                type="button"
                onClick={increment}
                aria-label="Increase quantity"
                disabled={!inStock}
              >
                +
              </button>
            </div>
            <button
              className="product__cta"
              disabled={!inStock}
              onClick={handleAddToCart}
            >
              {!inStock ? "Sold out" : justAdded ? "Added ✓" : "Add to cart"}
            </button>
          </div>

          <div className="product__details">
            <button
              type="button"
              className="product__details-toggle"
              onClick={() => setDetailsOpen((open) => !open)}
              aria-expanded={detailsOpen}
            >
              Product Details
              <span
                className={`product__details-chevron${detailsOpen ? " product__details-chevron--open" : ""
                  }`}
              >
                ⌄
              </span>
            </button>

            {detailsOpen && (
              <div className="product__details-body">
                {product.description && <p>{product.description}</p>}
                <ul>
                  {product.category && (
                    <li>
                      <strong>Category:</strong> {product.category}
                    </li>
                  )}
                  {product.yarn_color && (
                    <li>
                      <strong>Yarn color:</strong> {product.yarn_color}
                    </li>
                  )}
                  <li>
                    <strong>Made:</strong> By hand, one stitch at a time
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      {similarProducts.length > 0 && (
        <section className="product__similar">
          <h2 className="product__similar-title">Shop Similar</h2>
          <div className="product__similar-grid">
            {similarProducts.map((p) => (
              <Link
                to={`/product/${p.id}`}
                key={p.id}
                className="similar-card"
              >
                <div className="similar-card__image-wrap">
                  <img
                    src={p.image_url || "/placeholder.jpg"}
                    alt={p.name}
                    className="similar-card__image"
                  />
                </div>
                <p className="similar-card__name">{p.name}</p>
                <p className="similar-card__price">
                  ${(p.price_cents / 100).toFixed(2)}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}