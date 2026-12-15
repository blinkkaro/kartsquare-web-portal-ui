export const API_ENDPOINTS = {
  GET_WORKING_HOURS: "/sp_schedule/providers/working-hours",
  UPDATE_WORKING_HOURS: "/sp_schedule/providers/working-hours/bulk",
  ADD_WORKING_HOURS: "/sp_schedule/providers/working-hours",
  DELETE_ALL_WORKING_HOURS: "/sp_schedule/working-hours",
  HOLIDAYS: "/sp_schedule/providers/holidays",
  DELETE_HOLIDAY: (id: string) => `/sp_schedule/holidays/${encodeURIComponent(id)}`,
};
