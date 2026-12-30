import { ApiPayload, SmartRecord } from "@/types/domain";
import api from "@/utils/api";

export const liveService = {
  getClasses: async (params?: ApiPayload) =>
    api.get<SmartRecord[]>("/booking/list", { params }),
  createClass: async (data: ApiPayload) =>
    api.post<SmartRecord>("/booking/create-class", data),
  addStudent: async (classId: string, studentId: string) =>
    api.put<SmartRecord>(`/booking/${classId}/add-student`, { studentId }),
  updateRecord: async (classId: string, url: string) =>
    api.put<SmartRecord>(`/booking/${classId}/recording`, { url }),
  deleteClass: async (classId: string) =>
    api.delete<SmartRecord>(`/booking/${classId}`),
  getStudents: async () => api.get<SmartRecord[]>("/users?role=STUDENT"),
  getTutors: async () =>
    api.get<SmartRecord[] | { data?: SmartRecord[] }>("/users?role=TUTOR"),
  createTutor: async (data: ApiPayload) =>
    api.post<SmartRecord>("/users/tutors", data),
  updateTutor: async (id: string, data: ApiPayload) =>
    api.put<SmartRecord>(`/users/${id}`, data),
  deleteTutor: async (id: string) => api.delete<SmartRecord>(`/users/${id}`),
  joinRoom: async (bookingId: string) =>
    api.get<SmartRecord>(`/live/join/${bookingId}`),
};
