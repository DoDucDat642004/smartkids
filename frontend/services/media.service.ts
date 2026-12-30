import { ApiPayload, SmartRecord, TranscriptLine, UploadResult } from "@/types/domain";
import api from "@/utils/api";

export interface MediaItem {
  _id: string;
  title?: string;
  name?: string;
  type: string;
  url: string;
  provider?: string;
  thumbnail?: string;
  duration?: number;
  size?: number | string;
  tags?: string[];
  transcript?: TranscriptLine[];
  createdAt?: string | Date;
}

export const mediaService = {
  getAll: async (params?: { type?: string; search?: string }) =>
    api.get<MediaItem[], MediaItem[]>("/media", { params }),
  create: async (data: ApiPayload) => api.post<MediaItem>("/media", data),
  update: async (id: string, data: ApiPayload) =>
    api.put<MediaItem>(`/media/${id}`, data),
  delete: async (id: string) => api.delete<SmartRecord>(`/media/${id}`),
  uploadFile: async (file: File): Promise<UploadResult> => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await api.post<UploadResult | string>("/files/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return typeof res === "string" ? { url: res } : res;
  },
};
