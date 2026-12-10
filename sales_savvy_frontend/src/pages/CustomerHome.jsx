import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./CustomerHome.css";

const API_URL = "http://localhost:8080/api/products";
const CART_URL = "http://localhost:8080/api/cart";
const PAYMENT_URL = "http://localhost:8080/api/payment";
const LOGOUT_URL = "http://localhost:8080/api/auth/logout";

const categories = [
  "Shirts",
  "Pants",
  "Accessories",
  "Mobiles",
  "Mobile Accessories",
];

function CustomerHome() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [user, setUser] = useState(null);

  const [selectedCategory, setSelectedCategory] = useState("");

  const [cart, setCart] = useState([]);

  const [loading, setLoading] = useState(false);
  const [cartLoading, setCartLoading] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);

  const [error, setError] = useState("");
  const [cartError, setCartError] = useState("");

  const [message, setMessage] = useState("");

  const [showProfile, setShowProfile] = useState(false);
  const [showCart, setShowCart] = useState(false);

  // Fetch products from Spring Boot
  const fetchProducts = async (category = "") => {
    setLoading(true);
    setError("");

    try {
      const response = await axios.get(API_URL, {
        params: category ? { category } : {},
        withCredentials: true,
      });

      setProducts(response.data.products || []);
      setUser(response.data.user || null);
    } catch (err) {
      console.error("Product fetching error:", err);

      if (err.response?.status === 401) {
        setError("Session expired. Please login again.");
      } else if (err.response?.status === 403) {
        setError("You do not have permission to view products.");
      } else {
        setError(err.response?.data?.error || "Unable to load products.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Fetch cart items from Spring Boot
  const fetchCart = async () => {
    setCartLoading(true);
    setCartError("");

    try {
      const response = await axios.get(CART_URL, {
        withCredentials: true,
      });

      const cartProducts = response.data.cart?.products || [];

      setCart(cartProducts);

      // Set logged-in user details
      setUser((previousUser) => ({
        ...(previousUser || {}),
        name: response.data.username,
        role: response.data.role,
      }));
    } catch (err) {
      console.error("Cart fetching error:", err);

      if (err.response?.status === 401) {
        setCartError("Please login to view your cart.");
      } else {
        setCartError("Unable to fetch cart items.");
      }
    } finally {
      setCartLoading(false);
    }
  };

  // Load products and cart when page opens
  useEffect(() => {
    fetchProducts();
    fetchCart();
  }, []);

  // Category selection
  const handleCategoryClick = (category) => {
    setSelectedCategory(category);
    fetchProducts(category);
  };

  // Add product to cart using backend API
  const addToCart = async (product) => {
    setMessage("");
    setCartError("");

    try {
      await axios.post(
        `${CART_URL}/add`,
        {
          product_id: product.product_id,
          quantity: 1,
        },
        {
          withCredentials: true,
        },
      );

      setMessage("Product added to cart successfully!");

      // Refresh cart from MySQL
      await fetchCart();
    } catch (err) {
      console.error("Add to cart error:", err);

      if (err.response?.status === 401) {
        setCartError("Please login first.");
      } else {
        setCartError(
          err.response?.data?.error || "Unable to add product to cart.",
        );
      }
    }
  };

  // Remove product from cart using backend API
  const removeFromCart = async (productId) => {
    setCartError("");

    try {
      await axios.delete(`${CART_URL}/${productId}`, {
        withCredentials: true,
      });

      setMessage("Product removed from cart!");

      // Refresh cart from MySQL
      await fetchCart();
    } catch (err) {
      console.error("Remove cart error:", err);

      setCartError(err.response?.data?.error || "Unable to remove product.");
    }
  };

  // Logout functionality
  const handleLogout = async () => {
    setLogoutLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await axios.post(
        LOGOUT_URL,
        {},
        {
          withCredentials: true,
        },
      );

      console.log("Logout Response:", response.data);

      // Clear frontend user data
      setUser(null);
      setCart([]);
      setProducts([]);
      setShowProfile(false);
      setShowCart(false);

      setMessage("");

      // Navigate to Login page
      navigate("/login", { replace: true });
    } catch (err) {
      console.error("Logout Error:", err);

      setError(
        err.response?.data?.message || "Logout failed. Please try again.",
      );
    } finally {
      setLogoutLoading(false);
    }
  };

  // Razorpay payment integration
  const handlePayment = async () => {
    if (cart.length === 0) {
      setCartError("Your cart is empty.");
      return;
    }

    if (!window.Razorpay) {
      setCartError("Razorpay Checkout did not load. Please refresh the page.");
      return;
    }

    setPaymentLoading(true);
    setCartError("");
    setMessage("");

    try {
      // Step 1: Create Razorpay order from backend
      const response = await axios.post(
        `${PAYMENT_URL}/create`,
        {},
        {
          withCredentials: true,
        },
      );

      const orderData = response.data;

      // Step 2: Configure Razorpay Checkout
      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "SalesSavvy",
        description: "E-commerce product purchase",
        order_id: orderData.razorpayOrderId,

        // Step 3: Verify payment on backend
        handler: async function (paymentResponse) {
          try {
            const verifyResponse = await axios.post(
              `${PAYMENT_URL}/verify`,
              {
                razorpayOrderId: paymentResponse.razorpay_order_id,
                razorpayPaymentId: paymentResponse.razorpay_payment_id,
                razorpaySignature: paymentResponse.razorpay_signature,
              },
              {
                withCredentials: true,
              },
            );

            setMessage(
              verifyResponse.data ||
                "Payment successful! Your order has been placed.",
            );

            setShowCart(false);

            // Refresh cart after successful payment
            await fetchCart();
          } catch (err) {
            console.error("Payment verification error:", err);

            setCartError(err.response?.data || "Payment verification failed.");
          } finally {
            setPaymentLoading(false);
          }
        },

        // If customer closes Razorpay window
        modal: {
          ondismiss: function () {
            setPaymentLoading(false);
            setMessage("Payment window closed.");
          },
        },

        theme: {
          color: "#2874f0",
        },
      };

      // Step 4: Open Razorpay Checkout
      const razorpay = new window.Razorpay(options);

      // Handle payment failure
      razorpay.on("payment.failed", function (paymentError) {
        console.error("Razorpay payment failed:", paymentError);

        setCartError(
          paymentError.error?.description ||
            "Payment failed. Please try again.",
        );

        setPaymentLoading(false);
      });

      razorpay.open();
    } catch (err) {
      console.error("Create payment order error:", err);

      setCartError(
        err.response?.data || "Unable to start payment. Please try again.",
      );

      setPaymentLoading(false);
    }
  };

  // Total cart quantity
  const cartCount = cart.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0,
  );

  // Total cart amount
  const cartTotal = cart.reduce(
    (total, item) => total + Number(item.total_price || 0),
    0,
  );

  return (
    <div className="customer-home">
      {/* Header */}
      <header className="main-header">
        <div className="brand">
          <span className="brand-icon">S</span>
          <h2>SalesSavvy</h2>
        </div>

        <div className="header-actions">
          {/* My Orders Button */}
          <button
            className="header-icon"
            onClick={() => navigate("/orders")}
            title="My Orders"
          >
            📦
          </button>

          {/* Cart Button */}
          <button
            className="header-icon cart-button"
            onClick={() => {
              setShowCart(!showCart);

              if (!showCart) {
                fetchCart();
              }
            }}
          >
            🛒
            <span className="cart-count">{cartCount}</span>
          </button>

          {/* Profile */}
          <div className="profile-section">
            <button
              className="header-icon"
              onClick={() => setShowProfile(!showProfile)}
            >
              👤
            </button>

            {showProfile && (
              <div className="profile-dropdown">
                <h4>{user?.name || "Customer"}</h4>

                <p>{user?.role || "CUSTOMER"}</p>

                <hr />

                {/* Logout Button */}
                <button
                  className="logout-button"
                  onClick={handleLogout}
                  disabled={logoutLoading}
                >
                  {logoutLoading ? "Logging out..." : "Logout"}
                </button>

                {/* Close Button */}
                <button
                  className="close-button"
                  onClick={() => setShowProfile(false)}
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Category Navigation */}
      <nav className="category-navbar">
        {categories.map((category) => (
          <button
            key={category}
            className={
              selectedCategory === category
                ? "category-link active"
                : "category-link"
            }
            onClick={() => handleCategoryClick(category)}
          >
            {category}
          </button>
        ))}
      </nav>

      {/* Products Section */}
      <main className="products-section">
        <div className="section-heading">
          <div>
            <h2>{selectedCategory || "All Products"}</h2>
            <p>Discover products you love</p>
          </div>

          <button
            className="view-all-button"
            onClick={() => {
              setSelectedCategory("");
              fetchProducts();
            }}
          >
            View All
          </button>
        </div>

        {message && <p className="success-message">{message}</p>}

        {error && <p className="error-message">{error}</p>}

        {loading && <p className="status-message">Loading products...</p>}

        {!loading && !error && products.length === 0 && (
          <p className="status-message">
            No products available in this category.
          </p>
        )}

        {/* Product Cards */}
        <div className="product-grid">
          {!loading &&
            products.map((product) => (
              <div className="product-card" key={product.product_id}>
                <div className="product-image">
                  {product.images?.length > 0 ? (
                    <img src={product.images[0]} alt={product.name} />
                  ) : (
                    <div className="no-image">No Image Available</div>
                  )}
                </div>

                <div className="product-details">
                  <h3>{product.name}</h3>

                  <p className="product-description">{product.description}</p>

                  <h4 className="product-price">
                    ₹{Number(product.price).toFixed(2)}
                  </h4>

                  <p className="stock-info">
                    {product.stock > 0
                      ? `Available: ${product.stock}`
                      : "Out of Stock"}
                  </p>

                  <button
                    className="add-cart-button"
                    disabled={product.stock <= 0}
                    onClick={() => addToCart(product)}
                  >
                    {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
                  </button>
                </div>
              </div>
            ))}
        </div>
      </main>

      {/* Cart Panel */}
      {showCart && (
        <div className="cart-panel">
          <div className="cart-heading">
            <h3>My Cart ({cartCount})</h3>

            <button onClick={() => setShowCart(false)}>✕</button>
          </div>

          {cartLoading && <p>Loading cart...</p>}

          {cartError && <p className="error-message">{cartError}</p>}

          {!cartLoading && cart.length === 0 && <p>Your cart is empty.</p>}

          {!cartLoading && cart.length > 0 && (
            <>
              {cart.map((item) => (
                <div className="cart-item" key={item.productId}>
                  <div>
                    <img src={item.image_url} alt={item.name} width="70" />

                    <h4>{item.name}</h4>

                    <p>
                      ₹{item.price_per_unit} × {item.quantity}
                    </p>

                    <p>Total: ₹{item.total_price}</p>
                  </div>

                  <button onClick={() => removeFromCart(item.productId)}>
                    Remove
                  </button>
                </div>
              ))}

              <h3>Total: ₹{cartTotal.toFixed(2)}</h3>

              {/* Razorpay Pay Now Button */}
              <button
                className="pay-now-button"
                onClick={handlePayment}
                disabled={paymentLoading || cartLoading}
              >
                {paymentLoading ? "Processing..." : "Pay Now"}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default CustomerHome;
