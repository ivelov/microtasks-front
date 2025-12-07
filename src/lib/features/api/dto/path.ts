export type GetOptimalPathDto = {
  taskIds: string[];
  startLatitude: number;
  startLongitude: number;
  maxTimeMinutes: number;
  movementSpeed: number;
};
