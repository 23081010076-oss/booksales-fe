import API from "../_api";

export const getAuthors = async () => {
  const { data } = await API.get("/authors");
  return data;
};

export const getAuthorById = async (id) => {
  const { data } = await API.get(`/authors/${id}`);
  return data;
};

export const createAuthor = async (data) => {
  const response = await API.post("/authors", data);
  return response.data;
};

export const updateAuthor = async (id, data) => {
  const response = await API.post(`/authors/${id}`, data);
  return response.data;
};

export const deleteAuthor = async (id) => {
  const response = await API.delete(`/authors/${id}`);
  return response.data;
};
