import React, { useEffect, useState } from "react";
import axios from "axios";

function Products() {
  const [products, setProducts] = useState([]);
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await axios.get("http://localhost:8080/api/products", {
        withCredentials: true,
      });

      setUser(response.data.user);
      setProducts(response.data.products);
    } catch (err) {
      if (err.response?.status === 401) {
        setError("Please login first.");
      } else {
        setError("Unable to fetch products.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <h2>Loading Products...</h2>;
  }

  if (error) {
    return <h2>{error}</h2>;
  }

  return (
    <div className="products-page">
      <h2>Welcome {user?.name}</h2>
      <p>Role: {user?.role}</p>

      <h2>Available Products</h2>

      <div className="product-container">
        {products.map((product) => (
          <div className="product-card" key={product.product_id}>
            <h3>{product.name}</h3>

            <p>{product.description}</p>

            <h4>Price: ₹{product.price}</h4>

            <p>Stock: {product.stock}</p>

            {product.images?.map((image, index) => (
              <img key={index} src={image} alt={product.name} width="150" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Products;
