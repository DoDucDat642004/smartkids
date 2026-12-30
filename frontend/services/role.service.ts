import { ApiPayload, SmartRecord } from "@/types/domain";
import api from "@/utils/api";

export const roleService = {
  getRoles: async () => api.get<SmartRecord[]>("/roles"),
  createRole: async (data: ApiPayload) => api.post<SmartRecord>("/roles", data),
  updateRole: async (id: string, data: ApiPayload) =>
    api.put<SmartRecord>(`/roles/${id}`, data),
  deleteRole: async (id: string) => api.delete<SmartRecord>(`/roles/${id}`),
};
