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

// Interceptor untuk response - handle JWT errors
API.interceptors.response.use(
  (response) => response,
  (error) => {
    // Cek jika error adalah JWT token invalid/expired
    if (error.response?.status === 401) {
      // Clear token dan redirect ke login
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      // Redirect ke login jika belum di halaman login
      if (!window.location.pathname.includes("/login")) {
        window.location.href = "/login";
      }
    }

    // Jika error message adalah "Wrong number of segments" (JWT error)
    if (error.message === "Wrong number of segments") {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }

    return Promise.reject(error);
  }
);

export default API;
