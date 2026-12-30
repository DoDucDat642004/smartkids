import { ApiPayload, SmartRecord } from "@/types/domain";
import api from "@/utils/api";

export interface CategorySummary {
  _id: string;
  title: string;
  type?: string;
  level?: string | number;
  thumbnail?: string;
  description?: string;
  videos?: SmartRecord[];
}

export const entertainmentService = {
  getCategories: async (type?: string) => {
    return api.get<CategorySummary[], CategorySummary[]>("/categories", {
      params: { type },
    });
  },
  createCategory: async (data: ApiPayload) => {
    return api.post<CategorySummary>("/categories", data);
  },
  getCategoryDetail: async (id: string) => {
    return api.get<CategorySummary>(`/categories/${id}`);
  },
  deleteCategory: async (id: string) => {
    return api.delete<SmartRecord>(`/categories/${id}`);
  },
  addVideoToCategory: async (categoryId: string, mediaId: string) => {
    return api.post<CategorySummary>(`/categories/${categoryId}/videos`, { mediaId });
  },
  removeVideoFromCategory: async (categoryId: string, mediaId: string) => {
    return api.delete<CategorySummary>(`/categories/${categoryId}/videos/${mediaId}`);
  },
};
