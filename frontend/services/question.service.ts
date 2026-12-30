import { ApiPayload, SmartRecord } from "@/types/domain";
import api from "@/utils/api";

export const questionService = {
  getAll: async (params?: {
    type?: string;
    difficulty?: string;
    search?: string;
  }) => api.get<SmartRecord[]>("/questions", { params }),
  create: async (data: ApiPayload) => api.post<SmartRecord>("/questions", data),
  update: async (id: string, data: ApiPayload) =>
    api.put<SmartRecord>(`/questions/${id}`, data),
  delete: async (id: string) => api.delete<SmartRecord>(`/questions/${id}`),
};
