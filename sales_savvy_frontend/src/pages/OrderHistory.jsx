import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./OrderHistory.css";

const ORDER_URL = "http://localhost:8080/api/orders";

function OrderHistory() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch order history from Spring Boot
  const fetchOrders = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await axios.get(ORDER_URL, {
        withCredentials: true,
      });

      setOrders(response.data.products || []);
      setUsername(response.data.username || "");
    } catch (err) {
      console.error("Order fetching error:", err);

      if (err.response?.status === 401) {
        setError("Please login to view your orders.");
      } else {
        setError(err.response?.data?.error || "Unable to fetch order history.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Load orders when page opens
  useEffect(() => {
    fetchOrders();
  }, []);

  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
    });
  };

  return (
    <div className="order-history-container">
      {/* Header */}
      <header className="orders-header">
        <h2>SalesSavvy</h2>

        <button onClick={() => navigate("/products")}>Continue Shopping</button>
      </header>

      {/* Order History Section */}
      <main className="orders-main">
        <div className="orders-title">
          <div>
            <h1>My Orders</h1>
            <p>Welcome {username}! Here is your purchase history.</p>
          </div>

          <button onClick={fetchOrders}>Refresh Orders</button>
        </div>

        {loading && <p className="orders-status">Loading your orders...</p>}

        {error && <div className="orders-error">{error}</div>}

        {!loading && !error && orders.length === 0 && (
          <div className="empty-orders">
            <div className="empty-icon">📦</div>

            <h2>No Orders Yet!</h2>

            <p>You haven't purchased any products yet. Start shopping today.</p>

            <button onClick={() => navigate("/products")}>
              Start Shopping
            </button>
          </div>
        )}

        {/* Display purchased products */}
        {!loading && !error && orders.length > 0 && (
          <div className="orders-list">
            {orders.map((item, index) => (
              <div
                className="order-card"
                key={`${item.order_id}-${item.product_id}-${index}`}
              >
                <div className="order-card-header">
                  <h3>Order #{item.order_id}</h3>

                  <span className="order-success">SUCCESS</span>
                </div>

                <div className="order-product">
                  <div className="order-product-image">
                    {item.image_url ? (
                      <img src={item.image_url} alt={item.name} />
                    ) : (
                      <div className="no-order-image">No Image</div>
                    )}
                  </div>

                  <div className="order-product-details">
                    <h3>{item.name}</h3>

                    <p>{item.description}</p>

                    <p>Product ID: {item.product_id}</p>

                    <p>Quantity: {item.quantity}</p>

                    <p>Price per unit: {formatPrice(item.price_per_unit)}</p>

                    <h3 className="order-total">
                      Total: {formatPrice(item.total_price)}
                    </h3>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default OrderHistory;
