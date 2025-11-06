import api from "./api";

export const givingService = {
  // Fetch all givings
  getAll: async () => {
    try {
      const res = await api.get("/givings");
      return res.data;
    } catch (error) {
      console.error("Error fetching givings:", error);
      throw error;
    }
  },

  // Add a single giving record
  add: async (givingData) => {
    try {
      const res = await api.post("/givings", givingData);
      return res.data;
    } catch (error) {
      console.error("Error adding giving:", error);
      throw error;
    }
  },

  // Upload bulk giving data (CSV or Excel)
  bulkUpload: async (formData) => {
    try {
      const res = await api.post("/givings/bulk", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return res.data;
    } catch (error) {
      console.error("Error uploading bulk giving:", error);
      throw error;
    }
  },

  // Fetch reports by type (e.g., monthly, yearly, etc.)
  getReports: async (type) => {
    try {
      const res = await api.get(`/givings/reports/${type}`);
      return res.data;
    } catch (error) {
      console.error("Error fetching giving reports:", error);
      throw error;
    }
  },
};
