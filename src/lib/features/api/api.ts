import { GetNearbyTasksDto } from "./dto/tasks";
import { GetOptimalPathDto } from "./dto/path";
import { CreateTaskDto } from "./dto/createTask";
import axios from "axios";
import { getToken, clearToken } from "@/lib/auth";

// export const apiSlice = createApi({
//   baseQuery: fetchBaseQuery({ baseUrl: process.env.API_BASE_URL }),
//   reducerPath: "api",
//   tagTypes: ["User", "Tasks", "Routes"],
//   endpoints: (build) => ({
//     getNearbyTasks: build.query<Task[], { lat: number; lng: number; radius: number }>({
//       query: ({ lat, lng, radius }) => `/tasks/nearby?lat=${lat}&lng=${lng}&radius=${radius}`,
//       // providesTags: (result, error, id) => [{ type: "Tasks", id }],
//     }),
//     getOptimalPath: build.query<Task[], { taskIds: string[]; startLatitude: number; startLongitude: number; userId: string }>({
//       query: ({ taskIds, startLatitude, startLongitude, userId }) => ({
//         url: `/routes/optimal`,
//         method: 'POST',
//         body: { taskIds, startLatitude, startLongitude, userId },
//       }),
//       // providesTags: (result, error, id) => [{ type: "Tasks", id }],
//     }),
//   }),
// });

// export const { useGetNearbyTasksQuery, useGetOptimalPathQuery } = apiSlice;

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || process.env.API_BASE_URL || "http://localhost:4000";

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to requests automatically
axiosInstance.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Clear token on 401 responses
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearToken();
      // Optionally redirect to login
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);


const api = {
  fetchNearbyTasks: async ({ lat, lng, radius, ignoreUserSkills }: GetNearbyTasksDto) => {
    try {
      const response = await axiosInstance.get(
        `/tasks/nearby?lat=${lat}&lng=${lng}&radius=${radius}&ignoreUserSkills=${ignoreUserSkills}`
      );
      return response.data;
    } catch (e) {
      console.warn("API Error (Using Mock Data):", e);
      return [];
    }
  },

  fetchOptimalPath: async ({
    taskIds,
    startLatitude,
    startLongitude,
    maxTimeMinutes,
    movementSpeed,
  }: GetOptimalPathDto) => {
    try {
      const response = await axiosInstance.post(`/pathfinding/optimize`, {
        taskIds,
        startLatitude,
        startLongitude,
        maxTimeMinutes,
        movementSpeed,
      });
      return response.data;
    } catch (e) {
      console.warn("API Error (Returning unoptimized):", e);
      return [];
    }
  },

  createTask: async (taskData: CreateTaskDto) => {
    try {
      const response = await axiosInstance.post(`/tasks`, taskData);
      return response.data;
    } catch (e) {
      console.error("API Error (Task creation failed):", e);
      throw e;
    }
  },
};
export default api;
