import API from "../_api";

export const getUsers = async () => {
    const { data } = await API.get("/users");
    return data;
}

export const createUser = async (data) => {
    const response = await API.post("/users", data);
    return response.data;
}