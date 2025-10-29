import API from "../_api";

export const getTransactions = async () => {
  const { data } = await API.get("/transactions");
  return data;
};

export const createTransaction = async (transactionData) => {
  try {
    const response = await API.post("/transactions", transactionData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};
