import { ApiPayload, SmartRecord, SmartStats } from "@/types/domain";
import api from "@/utils/api";

export interface ProfileItem {
  _id: string;
  name: string;
  type: string;
  price?: number;
  currency?: string;
  description?: string;
  thumbnail?: string;
  lottieUrl?: string;
  config?: SmartRecord;
}

export interface UserProfile {
  _id?: string;
  id: string;
  name: string;
  fullName?: string;
  email: string;
  role?: string;
  title: string;
  avatar: string;
  level: number;
  xp: number;
  nextLevelXp: number;
  gold: number;
  diamond: number;
  streak: number;
  stats?: SmartStats;
  equipped?: Record<string, string | null | undefined>;
  inventory: ProfileItem[];
  equippedPet: ProfileItem | null;
  joinDate: string;
  badges: { id: string; name: string; icon: string; image?: string; unlocked: boolean }[];
  attendance: number[];
}

export interface PaginatedUsers {
  data: SmartRecord[];
  total?: number;
  page?: number;
  lastPage?: number;
}

export const userService = {
  getUsers: async (params: {
    search?: string;
    page?: number;
    limit?: number;
    role?: string;
  }) => api.get<PaginatedUsers>("/users", { params }),
  updateStatus: async (id: string, isActive: boolean) =>
    api.patch<SmartRecord>(`/users/${id}/status`, { isActive }),
  giveGift: async (id: string, rewards: { gold: number; diamond: number }) =>
    api.patch<SmartRecord>(`/users/${id}/gift`, rewards),
  getStaffs: async () => api.get<SmartRecord[]>("/users/staffs"),
  createStaff: async (data: ApiPayload) =>
    api.post<SmartRecord>("/users/staffs", data),
  updateUserRole: async (userId: string, roleId: string) =>
    api.put<SmartRecord>(`/users/${userId}/role`, { roleId }),
  updateUser: async (id: string, data: ApiPayload) =>
    api.put<SmartRecord>(`/users/${id}`, data),
  deleteUser: async (id: string) =>
    api.delete<SmartRecord>(`/users/${id}/delete`),
  getProfile: async () => api.get<UserProfile, UserProfile>("/users/profile"),
  getLeaderboard: async () => api.get<SmartRecord[]>("/users/leaderboard"),
  equipItem: (itemId: string) =>
    api.post<SmartRecord>("/users/equip", { itemId }),
};
