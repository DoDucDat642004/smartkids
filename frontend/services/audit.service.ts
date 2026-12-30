import { SmartRecord } from "@/types/domain";
import api from "@/utils/api";

export interface PaginatedAuditLogs {
  data: SmartRecord[];
  total?: number;
  page?: number;
  lastPage?: number;
}

export const auditService = {
  getLogs: async (params: {
    page?: number;
    limit?: number;
    module?: string;
    search?: string;
  }) => {
    return api.get<PaginatedAuditLogs>("/audit", { params });
  },
};
