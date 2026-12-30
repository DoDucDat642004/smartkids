import { SmartRecord } from "@/types/domain";
import api from "@/utils/api";

export const communityService = {
  getPosts: async (status: string = "ALL") => {
    return api.get<SmartRecord[]>("/community/posts", { params: { status } });
  },
  approvePost: async (id: string) => {
    return api.patch<SmartRecord>(`/community/posts/${id}/status`, { status: "APPROVED" });
  },
  rejectPost: async (id: string) => {
    return api.patch<SmartRecord>(`/community/posts/${id}/status`, { status: "REJECTED" });
  },
  toggleFeature: async (id: string) => {
    return api.patch<SmartRecord>(`/community/posts/${id}/feature`);
  },
  deletePost: async (id: string) => {
    return api.delete<SmartRecord>(`/community/posts/${id}`);
  },
  getReports: async (status: string = "OPEN") => {
    return api.get<SmartRecord[]>("/community/reports", { params: { status } });
  },
  resolveReport: async (id: string, action: "RESOLVED" | "DISMISSED") => {
    return api.patch<SmartRecord>(`/community/reports/${id}/resolve`, { action });
  },
  getPublicFeed: async () => {
    return api.get<SmartRecord[] | { data?: SmartRecord[] }>("/community/posts", {
      params: { status: "APPROVED" },
    });
  },
  likePost: async (id: string, liked: boolean) => {
    return api.patch<SmartRecord>(`community/posts/${id}/like`, {
      params: { liked },
    });
  },
};
