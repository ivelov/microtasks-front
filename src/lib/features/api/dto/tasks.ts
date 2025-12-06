import { Skill } from "./skills";
import { User } from "./user";

export enum TaskStatus {
  OPEN = 'open',
  ASSIGNED = 'assigned',
  COMPLETED = 'completed',
}

export type Task = {
  id: string;

  title: string;

  description: string;

  reward: number;

  latitude: number;

  longitude: number;

  estimatedDurationMinutes: number;

  status: TaskStatus;

  createdBy: User;

  assignedTo: User;

  requiredSkills: Skill[];
}

export type GetNearbyTasksDto = {
  lat: number;
  lng: number;
  radius: number;
  ignoreUserSkills?: boolean;
}