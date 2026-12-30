import { ApiPayload, SmartRecord } from "@/types/domain";
import api from "@/utils/api";

export const authService = {
  register: (data: ApiPayload) => {
    return api.post<SmartRecord>("/users", data);
  },

  login: async (data: ApiPayload) => {
    return api.post<SmartRecord>("/auth/login", data);
  },

  logout: async () => {
    return api.post<SmartRecord>("/auth/logout");
  },

  getProfile: async () => {
    return api.get<SmartRecord>("/auth/profile");
  },

  forgotPassword: (email: string) => {
    return api.post<SmartRecord>("/auth/forgot-password", { email });
  },
};
