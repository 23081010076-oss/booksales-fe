import API, { PublicAPI } from "../_api";

export const getBooks = async () => {
  const { data } = await PublicAPI.get("/books");
  return data;
};

export const getBookById = async (id) => {
  const { data } = await PublicAPI.get(`/books/${id}`);
  return data;
};

export const createBook = async (data) => {
  try {
    const response = await API.post("/books", data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  } catch (error) {
    throw error.response.data;
  }
};

export const updateBook = async (id, data) => {
  try {
    const response = await API.post(`/books/${id}`, data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  } catch (error) {
    throw error.response.data;
  }
};

export const deleteBook = async (id) => {
  try {
    const response = await API.delete(`/books/${id}`);
    return response.data;
  } catch (error) {
    throw error.response.data;
  }
};
