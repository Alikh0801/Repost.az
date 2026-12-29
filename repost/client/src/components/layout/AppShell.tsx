import { Outlet } from "react-router-dom";
import { CatalogProvider } from "../../app/context/catalog-context";
import { fetchSiteViews } from "../../shared/api/stats";
import { useApiResource } from "../../shared/hooks/use-api-resource";
import { useSocialLinks } from "../../shared/hooks/use-social-links";
import { SiteFooter } from "../site-footer/SiteFooter";
import { SiteSidebar } from "../site-sidebar/SiteSidebar";
import "./app-shell.css";

export function AppShell() {
  // Sol panel (masaüstü) və footer (mobil) eyni sayları və linkləri göstərir — hərəsinə bir sorğu kifayətdir
  const { data: views } = useApiResource("site-views", fetchSiteViews);
  const { links: socialLinks } = useSocialLinks();

  return (
    <CatalogProvider>
      <div className="app-shell">
        <SiteSidebar views={views} socialLinks={socialLinks} />
        <div className="app-shell__content">
          <Outlet />
          <SiteFooter views={views} socialLinks={socialLinks} />
        </div>
      </div>
    </CatalogProvider>
  );
}
