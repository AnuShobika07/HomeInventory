import api from "./api";

// Get all items of the logged-in user
export const getMyItems = async () => {
  const response = await api.get("/items");
  return response.data;
};

// Get item by ID
export const getItemById = async (id) => {
  const response = await api.get(`/items/${id}`);
  return response.data;
};

// Create a new item
export const createItem = async (itemData) => {
  const response = await api.post("/items", itemData);
  return response.data;
};

// Update an existing item
export const updateItem = async (id, itemData) => {
  const response = await api.put(`/items/${id}`, itemData);
  return response.data;
};

// Delete an item
export const deleteItem = async (id) => {
  const response = await api.delete(`/items/${id}`);
  return response.data;
};

// Look up product details by barcode UPC
export const lookupBarcode = async (barcode) => {
  const response = await api.get(`/items/lookup?barcode=${barcode}`);
  return response.data;
};

// Upload an item image
export const uploadImage = async (file) => {
  const formData = new FormData();
  formData.append("file", file);
  const response = await api.post("/images/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

// Get dashboard statistics
export const getDashboardStats = async () => {
  const response = await api.get("/dashboard/stats");
  return response.data;
};