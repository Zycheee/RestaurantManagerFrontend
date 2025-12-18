import axios from "axios";

// CHANGE THIS LINE: Use your computer's IP address and Port 5000
const api = axios.create({
  baseURL: "http://192.168.1.100:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;
