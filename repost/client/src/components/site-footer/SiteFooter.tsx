import { useI18n } from "../../i18n";
import type { SiteViews } from "../../shared/api/stats";
import { PageContainer } from "../page-container/PageContainer";
import { ViewStats } from "../view-stats/ViewStats";
import "./site-footer.css";

type SiteFooterProps = {
  views: SiteViews | undefined;
};

/** Mobil footer: masaüstündə eyni məlumat sol paneldədir. */
export function SiteFooter({ views }: SiteFooterProps) {
  const { t } = useI18n();

  return (
    <footer className="site-footer" aria-label={t("footer.ariaFooter")}>
      <PageContainer>
        <ViewStats views={views} />
        <p className="site-footer__copy">© {new Date().getFullYear()} Repost.az</p>
        <p className="site-footer__line">{t("footer.rightsLine")}</p>
        <p className="site-footer__line">{t("footer.citationLine")}</p>
      </PageContainer>
    </footer>
  );
}
