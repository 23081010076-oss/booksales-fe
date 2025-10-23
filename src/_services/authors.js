import API from "../_api";

export const getAuthors = async () => {
    const { data } = await API.get("/authors");
    return data;
}

export const createAuthor = async (data) => {
    const response = await API.post("/authors", data);
    return response.data;
}
