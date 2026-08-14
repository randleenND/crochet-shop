import { NavLink, useSearchParams } from "react-router-dom";
import "./Navbar.css";

export default function Navbar() {
    const [searchParams, setSearchParams] = useSearchParams();
    const query = searchParams.get("search") || "";

    const handleChange = (e) => {
        const value = e.target.value;
        const next = new URLSearchParams(searchParams);
        if (value) {
            next.set("search", value);
        } else {
            next.delete("search");
        }
        setSearchParams(next, { replace: true });
    };

    return (
        <header className="navbar">
            <NavLink to="/" className="navbar__logo">
                <span className="navbar__logo-mark">RRAND</span>
                <span className="navbar__logo-sub">archive</span>
            </NavLink>

            <form className="navbar__search" onSubmit={(e) => e.preventDefault()}>
                <svg viewBox="0 0 24 24" className="navbar__search-icon" aria-hidden="true">
                    <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <input
                    type="search"
                    placeholder="Search pieces"
                    aria-label="Search products"
                    value={query}
                    onChange={handleChange}
                />
            </form>

            <nav className="navbar__icons">
                <NavLink to="/" className="navbar__icon-link" aria-label="Home" end>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path
                            d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </NavLink>

                <NavLink to="/product" className="navbar__icon-link" aria-label="Products">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path
                            d="M20.59 13.41L11 3.83A2 2 0 009.59 3.2L3.2 9.59A2 2 0 003.2 11l9.58 9.58a2 2 0 002.82 0l4.99-4.99a2 2 0 000-2.18z"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinejoin="round"
                        />
                        <circle cx="7.5" cy="7.5" r="1.5" fill="currentColor" />
                    </svg>
                </NavLink>

                <NavLink to="/cart" className="navbar__icon-link" aria-label="Cart">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path
                            d="M6 6h15l-1.5 9h-12z M6 6L5 3H2 M9 20a1 1 0 100-2 1 1 0 000 2z M18 20a1 1 0 100-2 1 1 0 000 2z"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </NavLink>
            </nav>
        </header>
    );
}