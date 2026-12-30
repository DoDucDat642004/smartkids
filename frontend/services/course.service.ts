import { ApiPayload, SmartRecord, SmartStats, SmartTheme, UploadResult } from "@/types/domain";
import api from "@/utils/api";

export interface LessonSummary {
  _id: string;
  id?: string;
  title: string;
  type?: string;
  description?: string;
  order?: number;
  status?: string;
  isCompleted?: boolean;
  isLocked?: boolean;
  videoUrl?: string;
  thumbnail?: string;
}

export interface CourseUnit {
  _id: string;
  id?: string;
  title: string;
  description?: string;
  order?: number;
  backgroundImage?: string;
  thumbnail?: string;
  videoUrl?: string;
  lessons?: LessonSummary[];
}

export interface CourseSummary {
  _id: string;
  id?: string;
  title: string;
  description?: string;
  thumbnail?: string;
  category?: string;
  level?: string | number;
  grade?: string | number;
  price?: number;
  isPublished?: boolean;
  totalLessons?: number;
  completedLessons?: number;
  progress?: number;
  stats?: SmartStats;
  theme?: SmartTheme;
  rewards?: SmartRecord;
  giftItems?: string[];
  units?: CourseUnit[];
}

export interface LessonActivityItem {
  _id?: string;
  id?: string | number;
  name?: string;
  title?: string;
  type: string;
  content?: string;
  data?: SmartRecord;
  config?: SmartRecord;
}

export interface LessonDetail extends LessonSummary {
  backgroundImage?: string;
  liveConfig?: SmartRecord;
  examConfig?: SmartRecord;
  rewards?: SmartRecord;
  giftItems?: string[];
  materials?: string[];
  activities?: LessonActivityItem[];
}

export const courseService = {
  getAllCourses: async () => {
    return api.get<CourseSummary[], CourseSummary[]>("/courses");
  },
  createCourse: async (title: string) => {
    return api.post<CourseSummary>("/courses", { title });
  },
  updateCourse: async (id: string, data: ApiPayload) => {
    return api.patch<CourseSummary>(`/courses/${id}`, data);
  },
  deleteCourse: async (id: string) => {
    return api.delete<SmartRecord>(`/courses/${id}`);
  },
  getTree: async (id: string) => {
    return api.get<CourseSummary, CourseSummary>(`/courses/${id}/tree`);
  },
  addUnit: async (
    courseId: string,
    data: { title: string; videoUrl?: string },
  ) => {
    return api.post<CourseUnit>(`/courses/${courseId}/units`, data);
  },
  updateUnit: async (unitId: string, data: ApiPayload) => {
    return api.patch<CourseUnit>(`/courses/units/${unitId}`, data);
  },
  updateUnitVideo: async (unitId: string, videoUrl: string) => {
    return api.patch<CourseUnit>(`/courses/units/${unitId}`, { videoUrl });
  },
  deleteUnit: async (unitId: string) => {
    return api.delete<SmartRecord>(`/courses/units/${unitId}`);
  },
  addLesson: async (
    unitId: string,
    data: { title: string; videoUrl?: string },
  ) => {
    return api.post<LessonDetail>(`/courses/units/${unitId}/lessons`, data);
  },
  updateLesson: async (lessonId: string, data: ApiPayload) => {
    return api.patch<LessonDetail>(`/courses/lessons/${lessonId}`, data);
  },
  updateLessonVideo: async (lessonId: string, videoUrl: string) => {
    return api.patch<LessonDetail>(`/courses/lessons/${lessonId}`, { videoUrl });
  },
  getLesson: async (lessonId: string) => {
    return api.get<LessonDetail, LessonDetail>(`/courses/lessons/${lessonId}`);
  },
  updateLessonContent: async (lessonId: string, activities: LessonActivityItem[]) => {
    return api.put<LessonDetail>(`/courses/lessons/${lessonId}/content`, { activities });
  },
  completeLesson: async (lessonId: string) => {
    return api.post<SmartRecord>(`/courses/lessons/${lessonId}/complete`);
  },
  deleteLesson: async (lessonId: string) => {
    return api.delete<SmartRecord>(`/courses/lessons/${lessonId}`);
  },
  uploadFile: async (file: File): Promise<UploadResult> => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await api.post<UploadResult | string>(
      "http://localhost:4000/files/upload",
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      },
    );
    return typeof res === "string" ? { url: res } : res;
  },
  syncContent: (id: string) => api.put<SmartRecord>(`/classes/${id}/sync`),
};
