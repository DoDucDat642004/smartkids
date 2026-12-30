import { ApiPayload, SmartRecord } from "@/types/domain";
import api from "@/utils/api";

export const practiceService = {
  getAll: async (type?: string) => {
    const params = type && type !== "ALL" ? { type } : {};
    return api.get<SmartRecord[]>("/practice/questions", { params });
  },
  create: async (data: ApiPayload) =>
    api.post<SmartRecord>("/practice/questions", data),
  update: async (id: string, data: ApiPayload) =>
    api.put<SmartRecord>(`/practice/questions/${id}`, data),
  delete: async (id: string) =>
    api.delete<SmartRecord>(`/practice/questions/${id}`),
  getStats: async <T = SmartRecord[]>() =>
    api.get<T>("/practice/stats"),
};
