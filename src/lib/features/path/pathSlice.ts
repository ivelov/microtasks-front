import { createAppSlice } from "@/lib/createAppSlice";
import { PayloadAction } from "@reduxjs/toolkit";
import api from "../api/api";
import { GetOptimalPathDto } from "../api/dto/path";
import { Task } from "../api/dto/tasks";

export interface PathSliceState {
  selectedTaskIds: string[];
  optimizedPath: Task[];
  status: 'idle' | 'loading' | 'failed';
}

const initialState: PathSliceState = {
  selectedTaskIds: [],
  optimizedPath: [],
  status: 'idle',
};

export const pathSlice = createAppSlice({
  name: "path",
  initialState,
  reducers: (create) => ({
    toggleTaskSelection: create.reducer((state, action: PayloadAction<string>) => {
      const taskId = action.payload;
      const index = state.selectedTaskIds.indexOf(taskId);
      if (index >= 0) state.selectedTaskIds.splice(index, 1);
      else state.selectedTaskIds.push(taskId);
    }),
    selectAllTasks: create.reducer((state, action: PayloadAction<string[]>) => {
      state.selectedTaskIds = action.payload;
    }),
    clearPath: create.reducer((state) => {
      state.selectedTaskIds = [];
      state.optimizedPath = [];
      state.status = 'idle';
    }),
    fetchOptimalPath: create.asyncThunk(
      async (params: GetOptimalPathDto) => {
        const response = await api.fetchOptimalPath(params);
        return response;
      },
      {
        pending: (state) => {
          state.status = 'loading';
        },
        fulfilled: (state, action) => {
          state.status = 'idle';
          state.optimizedPath = action.payload;
        },
        rejected: (state) => {
          state.status = 'failed';
        },
      },
    ),
  }),
  selectors: {
    selectOptimizedPath: (path) => path.optimizedPath,
    selectStatus: (path) => path.status,
  },
});

export const { fetchOptimalPath, toggleTaskSelection, clearPath, selectAllTasks } =
  pathSlice.actions;

export const { selectOptimizedPath, selectStatus } = pathSlice.selectors;