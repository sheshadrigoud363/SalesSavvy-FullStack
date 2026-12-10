import React, { useState } from "react";
import { addProduct, deleteProduct } from "../services/adminApi";
import "../css/AdminProducts.css";

function AdminProducts() {
  const [product, setProduct] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    categoryId: "",
    imageUrl: "",
  });

  const [productId, setProductId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setProduct({
      ...product,
      [e.target.name]: e.target.value,
    });
  };

  // ADD PRODUCT
  const handleAddProduct = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    try {
      setLoading(true);

      const productData = {
        name: product.name,
        description: product.description,
        price: Number(product.price),
        stock: Number(product.stock),
        categoryId: Number(product.categoryId),
        imageUrl: product.imageUrl,
      };

      const response = await addProduct(productData);

      setMessage("Product added successfully!");

      console.log("Added Product:", response.data);

      setProduct({
        name: "",
        description: "",
        price: "",
        stock: "",
        categoryId: "",
        imageUrl: "",
      });
    } catch (err) {
      console.error("Add Product Error:", err);
      setError(
        typeof err.response?.data === "string"
          ? err.response.data
          : err.response?.data?.message || "Unable to add product",
      );
    } finally {
      setLoading(false);
    }
  };

  // DELETE PRODUCT
  const handleDeleteProduct = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!productId || Number(productId) <= 0) {
      setError("Please enter a valid Product ID");
      return;
    }

    try {
      setLoading(true);

      const response = await deleteProduct(Number(productId));

      setMessage(
        typeof response.data === "string"
          ? response.data
          : "Product deleted successfully!",
      );

      setProductId("");
    } catch (err) {
      console.error("Delete Product Error:", err);
      setError(
        typeof err.response?.data === "string"
          ? err.response.data
          : err.response?.data?.message || "Unable to delete product",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-products">
      <h1>Product Management</h1>
      <p className="products-subtitle">
        Add and delete products in your SalesSavvy store.
      </p>

      {message && <div className="product-success">{message}</div>}
      {error && <div className="product-error">{error}</div>}

      {/* ADD PRODUCT */}
      <div className="product-form-card">
        <h2>Add New Product</h2>

        <form onSubmit={handleAddProduct}>
          <label>Product Name</label>
          <input
            type="text"
            name="name"
            value={product.name}
            onChange={handleChange}
            placeholder="Enter product name"
            required
          />

          <label>Description</label>
          <textarea
            name="description"
            value={product.description}
            onChange={handleChange}
            placeholder="Enter product description"
            required
          />

          <label>Price (₹)</label>
          <input
            type="number"
            name="price"
            value={product.price}
            onChange={handleChange}
            placeholder="Enter price"
            min="0.01"
            step="0.01"
            required
          />

          <label>Stock</label>
          <input
            type="number"
            name="stock"
            value={product.stock}
            onChange={handleChange}
            placeholder="Enter stock quantity"
            min="0"
            step="1"
            required
          />

          <label>Category ID</label>
          <input
            type="number"
            name="categoryId"
            value={product.categoryId}
            onChange={handleChange}
            placeholder="Enter existing category ID"
            min="1"
            step="1"
            required
          />

          <label>Product Image URL</label>
          <input
            type="url"
            name="imageUrl"
            value={product.imageUrl}
            onChange={handleChange}
            placeholder="Paste image URL"
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Please wait..." : "Add Product"}
          </button>
        </form>
      </div>

      {/* DELETE PRODUCT */}
      <div className="delete-product-card">
        <h2>Delete Product</h2>

        <form onSubmit={handleDeleteProduct}>
          <label>Product ID</label>
          <input
            type="number"
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            placeholder="Enter Product ID"
            min="1"
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Please wait..." : "Delete Product"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AdminProducts;
