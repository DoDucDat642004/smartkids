import axios, { AxiosInstance, AxiosRequestConfig } from "axios";
import { SmartRecord } from "@/types/domain";

export interface UnwrappedApiClient
  extends Omit<AxiosInstance, "get" | "post" | "put" | "patch" | "delete"> {
  get<T = SmartRecord, R = T>(
    url: string,
    config?: AxiosRequestConfig,
  ): Promise<R>;
  post<T = SmartRecord, R = T>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig,
  ): Promise<R>;
  put<T = SmartRecord, R = T>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig,
  ): Promise<R>;
  patch<T = SmartRecord, R = T>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig,
  ): Promise<R>;
  delete<T = SmartRecord, R = T>(
    url: string,
    config?: AxiosRequestConfig,
  ): Promise<R>;
}

const rawApi = axios.create({
  baseURL: "http://localhost:4000",
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

rawApi.interceptors.request.use(
  (config) => {
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("access_token")
        : null;
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

rawApi.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response && error.response.status === 401) {
      if (typeof window !== "undefined") {
        console.error("Lỗi 401: Bạn chưa đăng nhập hoặc Token hết hạn");
      }
    }
    return Promise.reject(error);
  },
);

const api = rawApi as unknown as UnwrappedApiClient;
export default api;
