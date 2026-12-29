import { Outlet } from "react-router-dom";
import { CatalogProvider } from "../../app/context/catalog-context";
import { fetchSiteViews } from "../../shared/api/stats";
import { useApiResource } from "../../shared/hooks/use-api-resource";
import { SiteFooter } from "../site-footer/SiteFooter";
import { SiteSidebar } from "../site-sidebar/SiteSidebar";
import "./app-shell.css";

export function AppShell() {
  // Sol panel (masaüstü) və footer (mobil) eyni sayları göstərir — bir sorğu kifayətdir
  const { data: views } = useApiResource("site-views", fetchSiteViews);

  return (
    <CatalogProvider>
      <div className="app-shell">
        <SiteSidebar views={views} />
        <div className="app-shell__content">
          <Outlet />
          <SiteFooter views={views} />
        </div>
      </div>
    </CatalogProvider>
  );
}
