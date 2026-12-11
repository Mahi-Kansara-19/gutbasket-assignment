import React, { useEffect, useState } from "react";

const PRODUCT_OPTIONS = [
  { id: "classic-cold-brew", label: "Classic Cold Brew" },
  { id: "hazelnut-cold-brew", label: "Hazelnut Cold Brew" }
];

export default function ProductPage() {
  const [selectedId, setSelectedId] = useState("classic-cold-brew");
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [openFaq, setOpenFaq] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setLoading(true);
    fetch(`/data/${selectedId}.json`)
      .then((res) => res.json())
      .then((data) => {
        setProduct(data);
        setOpenFaq(0);
        setQuantity(1);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [selectedId]);

  if (loading || !product) {
    return <div className="loading-state">Loading product...</div>;
  }

  const discountPct = Math.round(((product.mrp - product.price) / product.mrp) * 100);

  return (
    <section className="product-page" id="products">
      <div className="product-switcher" role="tablist" aria-label="Select Product">
        {PRODUCT_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            role="tab"
            aria-selected={selectedId === opt.id}
            className={`switcher-btn ${selectedId === opt.id ? "active" : ""}`}
            onClick={() => setSelectedId(opt.id)}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="product-hero">
        <div className="product-image-wrap">
          {product.badge && <span className="product-badge">{product.badge}</span>}
          <img src={product.image} alt={product.name} className="product-image" />
        </div>

        <div className="product-info">
          <p className="pack-size">{product.packSize}</p>
          <h1 className="product-title">{product.name}</h1>
          <p className="product-tagline">{product.tagline}</p>

          <div className="rating-row">
            <span className="stars">{"★".repeat(Math.round(product.rating))}</span>
            <span className="rating-text">
              {product.rating} ({product.reviewCount} reviews)
            </span>
          </div>

          <div className="price-row">
            <span className="price">
              {product.currency}
              {product.price}
            </span>
            <span className="mrp">
              {product.currency}
              {product.mrp}
            </span>
            <span className="discount-pill">Save {discountPct}%</span>
          </div>

          <div className="cta-row">
            <div className="qty-control">
              <button
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                −
              </button>
              <span>{quantity}</span>
              <button
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => q + 1)}
              >
                +
              </button>
            </div>
            <button className="add-to-cart-btn">
              Add to Cart — {product.currency}
              {product.price * quantity}
            </button>
          </div>
        </div>
      </div>

      <div className="section-block">
        <h2>Why You'll Love It</h2>
        <div className="benefits-grid">
          {product.benefits.map((b, i) => (
            <div key={i} className="benefit-card">
              <h3>{b.title}</h3>
              <p>{b.description}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="two-col-details">
        <div className="section-block">
          <h2>Ingredients</h2>
          <p className="ingredients-text">{product.ingredients}</p>
        </div>

        <div className="section-block">
          <h2>How to Serve</h2>
          <ol className="serve-list">
            {product.howToServe.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </div>
      </div>

      <div className="section-block">
        <h2>Frequently Asked Questions</h2>
        <div className="faq-list">
          {product.faqs.map((faq, i) => (
            <div key={i} className="faq-item">
              <button
                className="faq-question"
                aria-expanded={openFaq === i}
                onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
              >
                <span>{faq.question}</span>
                <span>{openFaq === i ? "−" : "+"}</span>
              </button>
              {openFaq === i && <p className="faq-answer">{faq.answer}</p>}
            </div>
          ))}
        </div>
      </div>

      <div className="section-block">
        <h2>Customer Reviews</h2>
        <div className="reviews-grid">
          {product.reviews.map((rev, i) => (
            <div key={i} className="review-card">
              <div className="review-header">
                <strong>{rev.author}</strong>
                <span className="stars">{"★".repeat(rev.rating)}</span>
              </div>
              <p>{rev.comment}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
