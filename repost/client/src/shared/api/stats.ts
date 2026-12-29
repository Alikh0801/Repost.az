import { apiGet } from "./client";

export type SiteViews = {
  totalViews: number;
  todayViews?: number;
};

export function fetchSiteViews() {
  return apiGet<SiteViews>("/stats/views");
}
