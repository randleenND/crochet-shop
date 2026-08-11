import "./Home.css";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ProductList from "../components/ProductList.jsx";
import CategoryStrip from "../components/CategoryStrip.jsx";
import Pagination from "../components/Pagination.jsx";
import heroImage from "../assets/hero-granny-square.jpg";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";
const PAGE_SIZE = 5;

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchParams] = useSearchParams();
  const searchQuery = (searchParams.get("search") || "").trim().toLowerCase();

  useEffect(() => {
    fetch(`${API_URL}/api/products`)
      .then((res) => res.json())
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  // Reset to page 1 whenever the search term changes, so a new search
  // doesn't strand the user on a page number that no longer has results.
  useEffect(() => {
    setPage(1);
  }, [searchQuery]);

  // Build the category strip from whatever categories actually exist in the DB,
  // normalizing case so "Hats" and "hats" collapse into one entry.
  const categories = useMemo(() => {
    const map = new Map();
    for (const p of products) {
      if (!p.category) continue;
      const key = p.category.trim().toLowerCase();
      if (!map.has(key)) {
        map.set(key, {
          name: key,
          label: p.category.trim().replace(/^./, (c) => c.toUpperCase()),
          image: p.image_url || "https://placehold.co/200x200?text=" + key,
        });
      }
    }
    return Array.from(map.values());
  }, [products]);

  const filteredProducts = useMemo(() => {
    let result = products;

    if (selectedCategory) {
      result = result.filter(
        (p) => p.category?.trim().toLowerCase() === selectedCategory
      );
    }

    if (searchQuery) {
      result = result.filter((p) =>
        p.name.toLowerCase().includes(searchQuery)
      );
    }

    return result;
  }, [products, selectedCategory, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const start = (page - 1) * PAGE_SIZE;
  const visibleProducts = filteredProducts.slice(start, start + PAGE_SIZE);

  const handleSelectCategory = (name) => {
    setSelectedCategory(name);
    setPage(1); // reset to page 1 whenever the filter changes
  };

  const emptyMessage = searchQuery
    ? `No pieces matching "${searchParams.get("search")}".`
    : "No pieces in this category right now.";

  return (
    <main className="shop">
      <section
        className="shop__hero"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="shop__hero-scrim" />
        <div className="shop__hero-content">
          <p className="shop__eyebrow">Made by hand, one stitch at a time</p>
          <h1 className="shop__title">rrand.archive</h1>
          <p className="shop__sub">
            Small-batch pieces, worked slowly and sold as they're finished.
          </p>
        </div>
        <nav className="shop__crumb">
          <span>Home</span>
          <span className="shop__crumb-sep">/</span>
          <span>Shop</span>
        </nav>
      </section>

      <CategoryStrip
        categories={categories}
        selected={selectedCategory}
        onSelectCategory={handleSelectCategory}
      />

      {loading ? (
        <p className="shop__status">Winding the yarn — loading products…</p>
      ) : filteredProducts.length === 0 ? (
        <p className="shop__status">{emptyMessage}</p>
      ) : (
        <>
          <ProductList products={visibleProducts} />
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </>
      )}

      <div className="shop__end-spacer" />
    </main>
  );
}