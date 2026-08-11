import ProductCard from "./ProductCard.jsx";

export default function ProductList({ products }) {
  if (!products.length) {
    return <p>No products yet.</p>;
  }

  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
