import "./Home.css";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ProductList from "../components/ProductList.jsx";
import CategoryStrip from "../components/CategoryStrip.jsx";
import Pagination from "../components/Pagination.jsx";
import useReveal from "../hooks/useReveal.js";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";
const PAGE_SIZE = 5;

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchParams] = useSearchParams();
  const searchQuery = (searchParams.get("search") || "").trim().toLowerCase();
  const productsRevealRef = useReveal();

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

  useEffect(() => {
    setPage(1);
  }, [searchQuery]);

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
  const heroFeaturedImage =
    products.find((p) => p.image_url)?.image_url ||
    "https://placehold.co/800x1000/e8e2f8/2a2420?text=RRAND";

  const handleSelectCategory = (name) => {
    setSelectedCategory(name);
    setPage(1);
  };

  const emptyMessage = searchQuery
    ? `No pieces matching "${searchParams.get("search")}".`
    : "No pieces in this category right now.";

  return (
    <main className="shop">
      <section className="shop__hero" aria-label="RRAND hero">
        <div className="shop__hero-bg" aria-hidden="true">
          <div className="shop__hero-shape shop__hero-shape--lavender" />
          <div className="shop__hero-shape shop__hero-shape--butter" />
          <div className="shop__hero-shape shop__hero-shape--mint" />
          <div className="shop__hero-shape shop__hero-shape--coral" />
          <svg className="shop__hero-thread" viewBox="0 0 400 80" preserveAspectRatio="none">
            <path
              d="M0 40 Q100 10 200 45 T400 35"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          </svg>
        </div>

        <div className="shop__hero-layout">
          <div className="shop__hero-content">
            <p className="shop__eyebrow">NEW AGE CROCHET</p>
            <h1 className="shop__title">RRAND</h1>
            <p className="shop__tagline">A WORLD OF COLOR + THREAD</p>
            <p className="shop__sub">
              Small-batch pieces, worked slowly and sold as they're finished.
            </p>
          </div>

          <div className="shop__hero-visual">
            <div className="shop__hero-frame">
              <div className="shop__hero-frame-accent" aria-hidden="true" />
              <img
                className="shop__hero-image"
                src={heroFeaturedImage}
                alt=""
                loading="eager"
              />
            </div>
          </div>
        </div>

        <nav className="shop__crumb" aria-label="Breadcrumb">
          <span>Home</span>
          <span className="shop__crumb-sep">/</span>
          <span>Shop</span>
        </nav>
      </section>

      <section className="shop__categories" aria-label="Browse categories">
        <CategoryStrip
          categories={categories}
          selected={selectedCategory}
          onSelectCategory={handleSelectCategory}
        />
      </section>

      <section
        className="shop__products reveal"
        ref={productsRevealRef}
        aria-label="Shop products"
      >
        <header className="shop__products-header">
          <p className="shop__products-eyebrow">Curated collection</p>
          <h2 className="shop__products-title">Shop</h2>
        </header>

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
      </section>

      <div className="shop__end-spacer" aria-hidden="true" />
    </main>
  );
}
