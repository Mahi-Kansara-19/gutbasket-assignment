import React from "react";
import OfferBanner from "./components/OfferBanner";
import ProductPage from "./components/ProductPage";

export default function App() {
  return (
    <div className="app-shell">
      <OfferBanner />
      <header className="navbar">
        <div className="brand">Daily Brew</div>
        <nav className="nav-links">
          <a href="#products">Products</a>
          <a href="#brew-buddy">Brew Buddy</a>
        </nav>
      </header>
      <main className="main-content">
        <ProductPage />
      </main>
    </div>
  );
}
