import React, { useMemo, useState } from "react";
import { useCart } from "../context/CartContext";
import ProductCard from "../components/ProductCard";

const ELECTRONICS_PRODUCTS = [
  {
    id: 1,
    title: "Wireless Noise-Canceling Headphones",
    price: 129.99,
    thumbnail:
      "https://images.unsplash.com/photo-1518441902117-f0a9e4f6f0b1?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.6 },
  },
  {
    id: 2,
    title: "Smartphone 128GB (5G) - Midnight",
    price: 599.0,
    thumbnail:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.4 },
  },
  {
    id: 3,
    title: "Laptop 15.6 \"\u2014\" - 16GB RAM, 512GB SSD",
    price: 899.5,
    thumbnail:
      "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.7 },
  },
  {
    id: 4,
    title: "4K Ultra HD Smart TV 55-Inch",
    price: 749.99,
    thumbnail:
      "https://images.unsplash.com/photo-1588508063816-2f6b0d6e0a6b?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.5 },
  },
  {
    id: 5,
    title: "Bluetooth Earbuds - Charging Case",
    price: 79.99,
    thumbnail:
      "https://images.unsplash.com/photo-1524678606370-a47ad25cb82a?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.3 },
  },
  {
    id: 6,
    title: "Wireless Computer Mouse - Ergonomic",
    price: 24.99,
    thumbnail:
      "https://images.unsplash.com/photo-1551229171-3f6b0f3f4f5a?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.2 },
  },
  {
    id: 7,
    title: "Mechanical Gaming Keyboard - RGB",
    price: 69.99,
    thumbnail:
      "https://images.unsplash.com/photo-1518717758536-85ae29035b6d?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.6 },
  },
  {
    id: 8,
    title: "WiFi 6 Router - Gigabit Speeds",
    price: 89.49,
    thumbnail:
      "https://images.unsplash.com/photo-1615737895771-5ce76c3d2c4a?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.1 },
  },
  {
    id: 9,
    title: "Digital Camera 24MP with 3x Zoom",
    price: 349.0,
    thumbnail:
      "https://images.unsplash.com/photo-1519183071298-a2962ead8b5f?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.4 },
  },
  {
    id: 10,
    title: "Tablet 10.1 - 64GB, WiFi",
    price: 279.99,
    thumbnail:
      "https://images.unsplash.com/photo-1549984634-0cc2d6bca3d3?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.5 },
  },
  {
    id: 11,
    title: "Smart Watch - Health Tracking",
    price: 199.99,
    thumbnail:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.2 },
  },
  {
    id: 12,
    title: "Portable Bluetooth Speaker - Deep Bass",
    price: 59.99,
    thumbnail:
      "https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=800&q=80",
    rating: { rate: 4.3 },
  },
];

function Products() {
  const [search, setSearch] = useState("");
  const { addToCart, toggleWishlist } = useCart();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return ELECTRONICS_PRODUCTS;
    return ELECTRONICS_PRODUCTS.filter((product) =>
      product.title.toLowerCase().includes(q),
    );
  }, [search]);

  const handleAddToCart = (product) => {
    addToCart(product);
  };

  const handleToggleWishlist = (id) => {
    const product = ELECTRONICS_PRODUCTS.find((p) => p.id === id);
    if (product) toggleWishlist(product);
  };

  return (
    <div className="products-page">
      <div className="text-center mb-5">
        <br />
        <h2 className="fw-bold">Electronics Collection</h2>
        <p className="text-muted">Top-quality gadgets and gear at unbeatable prices.</p>
      </div>

      <div className="row mb-4 justify-content-center">
        <div className="col-md-6">
          <input
            type="text"
            className="form-control shadow-sm"
            placeholder="Search electronics..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ fontFamily: "Poppins, sans-serif" }}
          />
        </div>
      </div>

      <div className="container">
        <div className="row">
          {filtered.length > 0 ? (
            filtered.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={() => handleAddToCart(product)}
                onToggleWishlist={() => handleToggleWishlist(product.id)}
              />
            ))
          ) : (
            <div className="text-center">
              <p className="lead">No electronics found.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Products;

