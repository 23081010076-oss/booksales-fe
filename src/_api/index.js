import axios from "axios";

const baseURL = "http://127.0.0.1:8000/api";

export const PublicAPI = axios.create({
  baseURL,
});

const API = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
});

// Menambahkan interceptor untuk setiap request
API.interceptors.request.use(
  (config) => {
    // Ambil token dari localStorage (atau di mana pun Anda menyimpannya)
    const token = localStorage.getItem("token");

    // Jika token ada, tambahkan ke header Authorization
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default API;
