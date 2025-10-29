import API, { PublicAPI } from "../_api";

// Helper untuk normalisasi struktur data
const normalizeUsersResponse = (raw) => {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw; // langsung array
  if (raw.data) {
    if (Array.isArray(raw.data)) return raw.data;
    // Coba beberapa kemungkinan key
    if (Array.isArray(raw.data.users)) return raw.data.users;
    if (Array.isArray(raw.data.data)) return raw.data.data;
  }
  if (Array.isArray(raw.users)) return raw.users;
  return []; // fallback kosong
};

export const getUsers = async () => {
  const tried = [];
  const paths = ["/users", "/admin/users", "/user"];
  for (const path of paths) {
    try {
      const { data } = await API.get(path);
      const normalized = normalizeUsersResponse(data);
      if (normalized.length > 0 || data) {
        return data; // kembalikan bentuk asli (frontend akan handle parsing)
      }
    } catch (err) {
      tried.push({
        path,
        status: err.response?.status,
        message: err.response?.data?.message || err.message,
      });
      // Jika 404, lanjut ke path berikutnya
      if (err.response?.status === 404) continue;
      // Jika error selain 404, lempar langsung
      if (err.response?.status && err.response.status !== 404) {
        throw err;
      }
    }
  }

  // Terakhir coba PublicAPI (mungkin endpoint tidak butuh auth)
  try {
    const { data } = await PublicAPI.get("/users");
    return data;
  } catch (err) {
    tried.push({
      path: "Public /users",
      status: err.response?.status,
      message: err.response?.data?.message || err.message,
    });
  }

  // Jika semua gagal, lempar error terperinci
  const error = new Error(
    "Endpoint users tidak ditemukan pada path yang dicoba."
  );
  error.tried = tried;
  throw error;
};

export const createUser = async (data) => {
  try {
    const response = await API.post("/users", data);
    return response.data;
  } catch (err) {
    // Jika endpoint /users tidak ada, coba alternatif
    if (err.response?.status === 404) {
      try {
        const alt = await API.post("/admin/users", data);
        return alt.data;
      } catch (altErr) {
        throw altErr.response?.data || altErr;
      }
    }
    throw err.response?.data || err;
  }
};
