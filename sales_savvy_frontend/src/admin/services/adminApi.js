import axios from "axios";

const adminApi = axios.create({
  baseURL: "http://localhost:8080",
  withCredentials: true,
});

// ================= PRODUCT APIs =================

export const addProduct = (productData) => {
  return adminApi.post("/admin/products/add", productData);
};

export const deleteProduct = (productId) => {
  return adminApi.delete("/admin/products/delete", {
    data: { productId },
  });
};

// ================= USER APIs =================

export const getUserById = (userId) => {
  return adminApi.get("/admin/user/getbyid", {
    params: { userId },
  });
};

export const modifyUser = (userData) => {
  return adminApi.put("/admin/user/modify", userData);
};

// ================= BUSINESS APIs =================

export const getDailyBusiness = (date) => {
  return adminApi.get("/admin/business/daily", {
    params: { date },
  });
};

export const getMonthlyBusiness = (month, year) => {
  return adminApi.get("/admin/business/monthly", {
    params: { month, year },
  });
};

export const getYearlyBusiness = (year) => {
  return adminApi.get("/admin/business/yearly", {
    params: { year },
  });
};

export const getOverallBusiness = () => {
  return adminApi.get("/admin/business/overall");
};

export default adminApi;
