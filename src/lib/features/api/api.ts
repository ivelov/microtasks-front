import { GetNearbyTasksDto } from "./dto/tasks";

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

const API_BASE_URL = process.env.API_BASE_URL || "http://localhost:4000";


const api = {
  fetchNearbyTasks: async ({ lat, lng, radius }: GetNearbyTasksDto) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/tasks/nearby?lat=${lat}&lng=${lng}&radius=${radius}`
      );
      if (!response.ok) throw new Error("Failed to fetch");
      return response.json();
    } catch (e) {
      console.warn("API Error (Using Mock Data):", e);
      return [];
    }
  },

  fetchOptimalPath: async ({
    taskIds,
    startLatitude,
    startLongitude,
    userId,
  }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/pathfinding/optimize`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskIds,
          startLatitude,
          startLongitude,
          userId,
        }),
      });
      if (!response.ok) throw new Error("Failed to optimize");
      return response.json();
    } catch (e) {
      console.warn("API Error (Returning unoptimized):", e);
      return [];
    }
  },
};
export default api;
