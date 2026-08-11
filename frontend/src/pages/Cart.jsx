import { useEffect, useState } from "react";
import { useCart } from "../context/CartContext.jsx";
import "./Cart.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

export default function Cart() {
  const { cartRefs, removeFromCart, updateCartQuantity, clearCart } = useCart();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: "", phone: "", address: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [orderPlaced, setOrderPlaced] = useState(false);

  useEffect(() => {
    if (cartRefs.length === 0) {
      setItems([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    fetch(`${API_URL}/api/products`)
      .then((res) => res.json())
      .then((allProducts) => {
        const cartItems = cartRefs
          .map((ref) => {
            const product = allProducts.find((p) => p.id === ref.product_id);
            return product ? { ...product, quantity: ref.quantity } : null;
          })
          .filter(Boolean);
        setItems(cartItems);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [cartRefs]);

  const subtotalCents = items.reduce(
    (sum, item) => sum + item.price_cents * item.quantity,
    0
  );
  const shippingCents = subtotalCents > 0 ? 500 : 0;
  const totalCents = subtotalCents + shippingCents;

  const formatPrice = (cents) => `$${(cents / 100).toFixed(2)}`;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || !form.address.trim()) return;

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch(`${API_URL}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: form.name,
          customer_phone: form.phone,
          customer_address: form.address,
          items: items.map((item) => ({
            product_id: item.id,
            quantity: item.quantity,
            price_cents: item.price_cents,
          })),
        }),
      });

      if (!res.ok) throw new Error("Order failed");
      clearCart();
      setOrderPlaced(true);
    } catch (err) {
      console.error(err);
      setError("Something went wrong placing your order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (orderPlaced) {
    return (
      <main className="cart">
        <div className="cart__confirmation">
          <h1>Order placed</h1>
          <p>
            Thanks, {form.name.split(" ")[0]} — your order will be paid by{" "}
            <strong>cash on delivery</strong>. We'll call you at {form.phone}{" "}
            to confirm before it ships to:
          </p>
          <p className="cart__confirmation-address">{form.address}</p>
        </div>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="cart">
        <p className="cart__empty">Loading your cart…</p>
      </main>
    );
  }

  return (
    <main className="cart">
      <nav className="cart__crumb">
        <span>Home</span>
        <span className="cart__crumb-sep">/</span>
        <span>Cart</span>
      </nav>

      <h1 className="cart__title">
        Cart <span className="cart__count">({items.length} product{items.length !== 1 ? "s" : ""})</span>
      </h1>

      {items.length === 0 ? (
        <p className="cart__empty">Your cart is empty.</p>
      ) : (
        <div className="cart__layout">
          <div className="cart__items">
            {items.map((item) => (
              <div className="cart__item" key={item.id}>
                <img
                  src={item.image_url}
                  alt={item.name}
                  className="cart__item-image"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src =
                      "https://placehold.co/200x200/f7f3ec/241f1b?text=No+Image";
                  }}
                />
                <div className="cart__item-details">
                  <p className="cart__item-name">{item.name}</p>
                  {item.yarn_color && (
                    <p className="cart__item-meta">Color: {item.yarn_color}</p>
                  )}
                  <p className="cart__item-price">
                    {formatPrice(item.price_cents)}
                  </p>
                </div>
                <div className="cart__item-qty">
                  <label htmlFor={`qty-${item.id}`}>Qty</label>
                  <select
                    id={`qty-${item.id}`}
                    value={item.quantity}
                    onChange={(e) =>
                      updateCartQuantity(item.id, Number(e.target.value))
                    }
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  className="cart__item-remove"
                  onClick={() => removeFromCart(item.id)}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className="cart__summary">
            <h2>Summary</h2>
            <div className="cart__summary-row">
              <span>Subtotal</span>
              <span>{formatPrice(subtotalCents)}</span>
            </div>
            <div className="cart__summary-row">
              <span>Shipping</span>
              <span>{formatPrice(shippingCents)}</span>
            </div>
            <div className="cart__summary-row cart__summary-total">
              <span>Order total</span>
              <span>{formatPrice(totalCents)}</span>
            </div>

            <form className="cart__checkout-form" onSubmit={handleSubmit}>
              <p className="cart__form-label">Cash on delivery details</p>

              <label htmlFor="name">Full name</label>
              <input
                id="name"
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                placeholder="Your full name"
                required
              />

              <label htmlFor="phone">Phone number</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                placeholder="+961 00 000 000"
                required
              />

              <label htmlFor="address">Delivery address</label>
              <textarea
                id="address"
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="Street, building, city"
                rows={3}
                required
              />

              {error && <p className="cart__error">{error}</p>}

              <button
                type="submit"
                className="cart__checkout-btn"
                disabled={submitting}
              >
                {submitting ? "Placing order…" : "Place order — pay on delivery"}
              </button>

              <p className="cart__cod-note">
                You'll pay in cash when your order arrives. No card details needed.
              </p>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}