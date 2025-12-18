import api from "./api";

export const getOrderItems = () => api.get("/orderitems");

export const createOrderItem = (item) => api.post("/orderitems", item);
