import { ApiPayload, SmartRecord } from "@/types/domain";
import api from "@/utils/api";

export const liveClassService = {
  getMyClasses: async () =>
    api.get<SmartRecord[]>("/classes/my-enrollments"),
  getClassDetail: async (classId: string) =>
    api.get<SmartRecord>(`/classes/${classId}`),
  joinRoom: async (classId: string) =>
    api.get<SmartRecord>(`/classes/${classId}/join`),
  submitExam: async (examId: string, answers: ApiPayload) =>
    api.post<SmartRecord>(`/quiz/submit`, { examId, answers }),
  updateClass: (id: string, data: ApiPayload) =>
    api.put<SmartRecord>(`/classes/${id}`, data),
  deleteClass: (id: string) => api.delete<SmartRecord>(`/classes/${id}`),
  getAllClasses: async () => api.get<SmartRecord[]>("/classes/admin/all"),
  createClass: async (data: ApiPayload) =>
    api.post<SmartRecord>("/classes", data),
  addStudent: async (classId: string, studentId: string) =>
    api.post<SmartRecord>(`/classes/${classId}/students`, { studentId }),
  updateSchedule: async (classId: string, lessonId: string, data: ApiPayload) =>
    api.put<SmartRecord>(`/classes/${classId}/schedule/${lessonId}`, data),
  getAllCourses: async () => api.get<SmartRecord[]>("/courses"),
  getAllTutors: async () => api.get<SmartRecord[]>("/users?role=TUTOR"),
  getAvailableClasses: async (search?: string) =>
    api.get<SmartRecord[]>("/classes/public", { params: { search } }),
  enrollClass: async (classId: string) =>
    api.post<SmartRecord>(`/classes/${classId}/enroll`),
  searchUserByEmail: async (email: string) =>
    api.get<SmartRecord>(`/users/search?email=${email}`),
  syncContent: async (classId: string) =>
    api.put<SmartRecord>(`/classes/${classId}/sync`),
  getAdminCalendar: () =>
    api.get<SmartRecord[] | { data?: SmartRecord[] }>("/classes/admin/calendar"),
  getLessonDetail: async (lessonId: string) =>
    api.get<SmartRecord>(`/courses/lessons/${lessonId}`),
};
