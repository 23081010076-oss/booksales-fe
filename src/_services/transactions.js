import API from "../_api";

export const getTransactions = async () => {
    const { data } = await API.get("/transactions");
    return data;
}
