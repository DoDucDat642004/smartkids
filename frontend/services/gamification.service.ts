import { ApiPayload, SmartRecord } from "@/types/domain";
import api from "@/utils/api";

export const gamificationService = {
  getQuests: async () => api.get<SmartRecord[]>("/gamification/quests"),
  createQuest: async (data: ApiPayload) =>
    api.post<SmartRecord>("/gamification/quests", data),
  updateQuest: async (id: string, data: ApiPayload) =>
    api.put<SmartRecord>(`/gamification/quests/${id}`, data),
  deleteQuest: async (id: string) =>
    api.delete<SmartRecord>(`/gamification/quests/${id}`),

  getLevels: async () => api.get<SmartRecord[]>("/gamification/levels"),
  createLevel: async (data: ApiPayload) =>
    api.post<SmartRecord>("/gamification/levels", data),
  updateLevel: async (id: string, data: ApiPayload) =>
    api.put<SmartRecord>(`/gamification/levels/${id}`, data),
  deleteLevel: async (id: string) =>
    api.delete<SmartRecord>(`/gamification/levels/${id}`),

  getBadges: async () => api.get<SmartRecord[]>("/gamification/achievements"),
  createBadge: async (data: ApiPayload) =>
    api.post<SmartRecord>("/gamification/achievements", data),
  updateBadge: async (id: string, data: ApiPayload) =>
    api.put<SmartRecord>(`/gamification/achievements/${id}`, data),
  deleteBadge: async (id: string) =>
    api.delete<SmartRecord>(`/gamification/achievements/${id}`),

  getMyQuests: async () => api.get<SmartRecord[]>("/gamification/quests/me"),
  claimReward: async (questId: string) =>
    api.post<SmartRecord>(`/gamification/quests/${questId}/claim`),
};
