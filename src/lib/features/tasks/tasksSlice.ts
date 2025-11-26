import { createAppSlice } from "@/lib/createAppSlice";
import { GetNearbyTasksDto, Task } from "../api/dto/tasks";
import api from "../api/api";

export interface TasksSliceState {
  tasks: Task[];
  isLoading: boolean;
  error: string | null;
}

const initialState: TasksSliceState = {
  tasks: [],
  isLoading: false,
  error: null,
};

export const tasksSlice = createAppSlice({
  name: "tasks",
  initialState,
  reducers: (create) => ({
    fetchNearbyTasks: create.asyncThunk(
      async (params: GetNearbyTasksDto) => {
        const response = await api.fetchNearbyTasks(params);
        return response;
      },
      {
        pending: (state) => {
          state.isLoading = true;
        },
        fulfilled: (state, action) => {
          state.isLoading = false;
          state.tasks = action.payload ?? [];
        },
        rejected: (state) => {
          state.error = "failed";
          state.isLoading = false;
        },
      },
    ),
  }),
  selectors: {
    selectTasks: (tasks) => tasks.tasks,
    selectIsLoading: (tasks) => tasks.isLoading,
    selectError: (tasks) => tasks.error,
  },
});

export const { fetchNearbyTasks } =
  tasksSlice.actions;

export const { selectTasks, selectIsLoading, selectError } = tasksSlice.selectors;
