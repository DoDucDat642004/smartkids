import { ApiPayload, SmartRecord } from "@/types/domain";
import api from "@/utils/api";

export const postService = {
  getAll: <T = SmartRecord>(category?: string) =>
    api.get<T[] | { data?: T[] }>(
      `/posts${category ? `?category=${category}` : ""}`,
    ),
  getBySlug: <T = SmartRecord>(slug: string) =>
    api.get<T>(`/posts/${slug}`),
  getAllAdmin: () =>
    api.get<SmartRecord[] | { data?: SmartRecord[] }>("/posts/admin/all"),
  create: (data: ApiPayload) => api.post<SmartRecord>("/posts", data),
  update: (id: string, data: ApiPayload) =>
    api.put<SmartRecord>(`/posts/${id}`, data),
  delete: (id: string) => api.delete<SmartRecord>(`/posts/${id}`),
};
