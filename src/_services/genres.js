import API from "../_api";

export const getGenres = async () => {
  const { data } = await API.get("/genres");
  return data;
};

export const createGenre = async (data) => {
  const response = await API.post("/genres", data);
  return response.data;
};

export const getGenreById = async (id) => {
  const { data } = await API.get(`/genres/${id}`);
  return data;
};

export const updateGenre = async (id, data) => {
  // Gunakan POST untuk method spoofing (PUT) dengan FormData
  const response = await API.post(`/genres/${id}`, data);
  return response.data;
};

export const deleteGenre = async (id) => {
  const response = await API.delete(`/genres/${id}`);
  return response.data;
};
