// src/services/PartnerService.js
import api from "./api";

export const PartnerService = {
  async getByArm(arm) {
    return await api.get(`/partners/arm/${arm}`);
  },
};
