import { apiGet } from "./client";

export function fetchTotalViews() {
  return apiGet<{ totalViews: number }>("/stats/views");
}
