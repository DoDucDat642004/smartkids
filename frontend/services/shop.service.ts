import { ApiPayload, SmartRecord } from "@/types/domain";
import api from "@/utils/api";

export const shopService = {
  getItems: async (type?: string) => {
    const params = type && type !== "ALL" ? { type } : {};
    return api.get<SmartRecord[]>("/shop", { params });
  },
  createItem: async (data: ApiPayload) => api.post<SmartRecord>("/shop", data),
  updateItem: async (id: string, data: ApiPayload) =>
    api.put<SmartRecord>(`/shop/${id}`, data),
  deleteItem: async (id: string) => api.delete<SmartRecord>(`/shop/${id}`),
  buyItem: async (itemId: string) =>
    api.post<SmartRecord>("/shop/buy", { itemId }),
  equipItem: async (itemId: string) =>
    api.post<SmartRecord>("/shop/equip", { itemId }),
};
