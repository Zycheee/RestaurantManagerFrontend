import api from "./api";

export const getFoods = () => api.get("/food");

export const createFood = (food) => api.post("/food", food);

export const deleteFood = (id) => api.delete(`/food/${id}`);
