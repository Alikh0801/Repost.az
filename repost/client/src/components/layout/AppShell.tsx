import { Outlet } from "react-router-dom";
import { CatalogProvider } from "../../app/context/catalog-context";
import { fetchTotalViews } from "../../shared/api/stats";
import { useApiResource } from "../../shared/hooks/use-api-resource";
import { SiteFooter } from "../site-footer/SiteFooter";
import { SiteSidebar } from "../site-sidebar/SiteSidebar";
import "./app-shell.css";

export function AppShell() {
  // Sol panel (masaüstü) və footer (mobil) eyni sayı göstərir — bir sorğu kifayətdir
  const { data } = useApiResource("total-views", fetchTotalViews);
  const totalViews = data?.totalViews;

  return (
    <CatalogProvider>
      <div className="app-shell">
        <SiteSidebar totalViews={totalViews} />
        <div className="app-shell__content">
          <Outlet />
          <SiteFooter totalViews={totalViews} />
        </div>
      </div>
    </CatalogProvider>
  );
}
