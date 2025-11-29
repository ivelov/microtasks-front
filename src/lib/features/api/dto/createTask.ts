export type CreateTaskDto = {
  title: string;
  description: string;
  reward: number;
  latitude: number;
  longitude: number;
  estimatedDurationMinutes: number;
  requiredSkills: string[];
};
