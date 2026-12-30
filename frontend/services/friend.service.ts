import { SmartRecord } from "@/types/domain";
import api from "@/utils/api";

export const friendService = {
  getFriends: async () =>
    api.get<SmartRecord[] | { data?: SmartRecord[] }>("/friends"),
  getRequests: async () =>
    api.get<SmartRecord[] | { data?: SmartRecord[] }>("/friends/requests"),
  sendRequest: async (friendId: string) =>
    api.post<SmartRecord>("/friends/request", { friendId }),
  acceptRequest: async (requestId: string) =>
    api.patch<SmartRecord>(`/friends/accept/${requestId}`),
  rejectRequest: async (requestId: string) =>
    api.delete<SmartRecord>(`/friends/reject/${requestId}`),
  unfriend: async (friendId: string) =>
    api.delete<SmartRecord>(`/friends/${friendId}`),
  searchUser: async (query: string) =>
    api.get<SmartRecord[] | { data?: SmartRecord[] }>(
      `/users?search=${query}&limit=5`,
    ),
};
