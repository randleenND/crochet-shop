import { useState } from "react";
import AdminProducts from "../components/AdminProducts.jsx";
import AdminOrders from "../components/AdminOrders.jsx";
import "./Admin.css";

export default function Admin() {
    const [tab, setTab] = useState("products");

    return (
        <main className="admin">
            <h1 className="admin__title">Admin</h1>

            <div className="admin__tabs">
                <button
                    className={`admin__tab ${tab === "products" ? "admin__tab--active" : ""}`}
                    onClick={() => setTab("products")}
                >
                    Products
                </button>
                <button
                    className={`admin__tab ${tab === "orders" ? "admin__tab--active" : ""}`}
                    onClick={() => setTab("orders")}
                >
                    Orders
                </button>
            </div>

            {tab === "products" ? <AdminProducts /> : <AdminOrders />}
        </main>
    );
}
