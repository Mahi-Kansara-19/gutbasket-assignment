import React from "react";

export default function App() {
  return (
    <div className="app-shell">
      <header className="navbar">
        <div className="brand">Daily Brew</div>
        <nav className="nav-links">
          <a href="#home">Home</a>
          <a href="#products">Products</a>
          <a href="#brew-buddy">Brew Buddy</a>
        </nav>
      </header>
      <main className="main-content">
        <h1>Daily Brew — Gutbasket Assignment</h1>
        <p>Phase 1 setup complete. Ready for Part A and Part B.</p>
      </main>
    </div>
  );
}
