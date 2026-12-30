import { SmartRecord } from "@/types/domain";
import api from "@/utils/api";

export const handbookService = {
  getItems: async () => api.get<SmartRecord[]>("/handbook/items"),
};
