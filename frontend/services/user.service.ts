import api from "@/utils/api";

interface ProfileItem {
  _id: string;
  name: string;
  type: string;
  thumbnail?: string;
  lottieUrl?: string;
  config?: Record<string, unknown>;
}

interface UserProfile {
  id: string;
  name: string;
  email: string;
  title: string;
  avatar: string;
  level: number;
  xp: number;
  nextLevelXp: number;
  gold: number;
  diamond: number;
  streak: number;
  inventory: ProfileItem[];
  equippedPet: ProfileItem | null;
  joinDate: string;
  badges: { id: string; name: string; icon: string; unlocked: boolean }[];
  attendance: number[];
}

export const userService = {
  getUsers: async (params: {
    search?: string;
    page?: number;
    limit?: number;
    role?: string;
  }) => {
    return api.get("/users", { params });
  },

  updateStatus: async (id: string, isActive: boolean) => {
    return api.patch(`/users/${id}/status`, { isActive });
  },

  giveGift: async (id: string, rewards: { gold: number; diamond: number }) => {
    return api.patch(`/users/${id}/gift`, rewards);
  },

  getStaffs: async () => api.get("/users/staffs"),

  createStaff: async (data: any) => api.post("/users/staffs", data),

  updateUserRole: async (userId: string, roleId: string) => {
    return api.put(`/users/${userId}/role`, { roleId });
  },

  // Dùng chung hàm update user để sửa tên/email nếu cần
  updateUser: async (id: string, data: any) => api.put(`/users/${id}`, data),

  // Xóa
  deleteUser: async (id: string) => api.delete(`/users/${id}/delete`),

  getProfile: async () => {
    return api.get<UserProfile, UserProfile>("/users/profile");
  },

  getLeaderboard: async () => {
    return api.get("/users/leaderboard");
  },

  equipItem: (itemId: string) => {
    return api.post("/users/equip", { itemId });
  },
};
