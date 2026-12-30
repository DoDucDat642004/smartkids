import { ApiPayload, SmartRecord } from "@/types/domain";
import api from "@/utils/api";

export const financeService = {
  getPackages: async (activeOnly = false) =>
    api.get<SmartRecord[]>("/finance/packages", { params: { active: activeOnly } }),
  createPackage: async (data: ApiPayload) =>
    api.post<SmartRecord>("/finance/packages", data),
  updatePackage: async (id: string, data: ApiPayload) =>
    api.put<SmartRecord>(`/finance/packages/${id}`, data),
  deletePackage: async (id: string) =>
    api.delete<SmartRecord>(`/finance/packages/${id}`),
  getTransactions: async () => api.get<SmartRecord[]>("/finance/transactions"),
  getSubscriptions: async () => api.get<SmartRecord[]>("/finance/subscriptions"),
  buyPackage: async (data: ApiPayload) =>
    api.post<SmartRecord>("/finance/transactions", data),
  getPublicPackages: async () =>
    api.get<SmartRecord[]>("/finance/packages", { params: { active: true } }),
  createPayment: async (packageId: string, amount: number) =>
    api.post<SmartRecord>("/finance/transactions", {
      packageId,
      amount,
      method: "BANK",
    }),
};
