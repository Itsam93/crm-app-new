import api from "./api";

export const AdminService = {
  // ==========================
  // DASHBOARD SUMMARY
  // ==========================
  async getSummary() {
    try {
      const res = await api.get("/admin/summary");
      return res.data;
    } catch (error) {
      console.error("Error fetching admin summary:", error);
      throw error;
    }
  },

  // ✅ NEW: Upcoming Birthdays
  async getUpcomingBirthdays() {
    try {
      const res = await api.get("/admin/upcoming-birthdays");
      return res.data;
    } catch (error) {
      console.error("Error fetching upcoming birthdays:", error);
      throw error;
    }
  },

  // ==========================
  // GROUP MANAGEMENT
  // ==========================
  async getGroups() {
    try {
      const res = await api.get("/admin/groups");
      return res.data;
    } catch (error) {
      console.error("Error fetching groups:", error);
      throw error;
    }
  },

  async createGroup(data) {
    try {
      const res = await api.post("/admin/groups", data);
      return res.data;
    } catch (error) {
      console.error("Error creating group:", error);
      throw error;
    }
  },

  async updateGroup(id, data) {
    try {
      const res = await api.put(`/admin/groups/${id}`, data);
      return res.data;
    } catch (error) {
      console.error("Error updating group:", error);
      throw error;
    }
  },

  async deleteGroup(id) {
    try {
      const res = await api.delete(`/admin/groups/${id}`);
      return res.data;
    } catch (error) {
      console.error("Error deleting group:", error);
      throw error;
    }
  },

  // ==========================
  // CHURCH MANAGEMENT
  // ==========================
  async getChurches() {
    try {
      const res = await api.get("/admin/churches");
      return res.data;
    } catch (error) {
      console.error("Error fetching churches:", error);
      throw error;
    }
  },

  async createChurch(data) {
    try {
      const res = await api.post("/admin/churches", data);
      return res.data;
    } catch (error) {
      console.error("Error creating church:", error);
      throw error;
    }
  },

  async updateChurch(id, data) {
    try {
      const res = await api.put(`/admin/churches/${id}`, data);
      return res.data;
    } catch (error) {
      console.error("Error updating church:", error);
      throw error;
    }
  },

  async deleteChurch(id) {
    try {
      const res = await api.delete(`/admin/churches/${id}`);
      return res.data;
    } catch (error) {
      console.error("Error deleting church:", error);
      throw error;
    }
  },

  // ==========================
  // MEMBER MANAGEMENT
  // ==========================
  async getMembers() {
    try {
      const res = await api.get("/admin/members");
      return res.data;
    } catch (error) {
      console.error("Error fetching members:", error);
      throw error;
    }
  },

  async createMember(data) {
    try {
      const res = await api.post("/admin/members", data);
      return res.data;
    } catch (error) {
      console.error("Error creating member:", error);
      throw error;
    }
  },

  async updateMember(id, data) {
    try {
      const res = await api.put(`/admin/members/${id}`, data);
      return res.data;
    } catch (error) {
      console.error("Error updating member:", error);
      throw error;
    }
  },

  async deleteMember(id) {
    try {
      const res = await api.delete(`/admin/members/${id}`);
      return res.data;
    } catch (error) {
      console.error("Error deleting member:", error);
      throw error;
    }
  },

  // ==========================
  // GIVINGS / PARTNERSHIP MANAGEMENT
  // ==========================
  async getGivings() {
    try {
      const res = await api.get("/admin/givings");
      return res.data;
    } catch (error) {
      console.error("Error fetching givings:", error);
      throw error;
    }
  },

  async createGiving(data) {
    try {
      const res = await api.post("/admin/givings", data);
      return res.data;
    } catch (error) {
      console.error("Error creating giving:", error);
      throw error;
    }
  },

  async bulkUploadGivings(fileData) {
    try {
      const formData = new FormData();
      formData.append("file", fileData);
      const res = await api.post("/admin/givings/bulk-upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return res.data;
    } catch (error) {
      console.error("Error uploading givings in bulk:", error);
      throw error;
    }
  },

  // ==========================
  // REPORTS
  // ==========================
  async getReports() {
    try {
      const res = await api.get("/admin/reports");
      return res.data;
    } catch (error) {
      console.error("Error fetching reports:", error);
      throw error;
    }
  },
};
