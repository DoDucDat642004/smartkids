import { SmartRecord } from "@/types/domain";
import api from "@/utils/api";

export const chatService = {
  chat: async (message: string, history: SmartRecord[]) => {
    return api.post<SmartRecord>("/chat/talk", {
      message,
      history,
    });
  },
};
