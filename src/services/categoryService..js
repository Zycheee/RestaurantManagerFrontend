import api from "./api";

export const getCategories = () => api.get("/foodcategories");

export const createCategory = (category) =>
  api.post("/foodcategories", category);
