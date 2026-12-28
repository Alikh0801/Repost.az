import { useI18n } from "../../i18n";
import { PageContainer } from "../page-container/PageContainer";
import { TotalViews } from "../total-views/TotalViews";
import "./site-footer.css";

type SiteFooterProps = {
  totalViews: number | undefined;
};

/** Mobil footer: masaüstündə eyni məlumat sol paneldədir. */
export function SiteFooter({ totalViews }: SiteFooterProps) {
  const { t } = useI18n();

  return (
    <footer className="site-footer" aria-label={t("footer.ariaFooter")}>
      <PageContainer>
        <TotalViews count={totalViews} />
        <p className="site-footer__copy">© {new Date().getFullYear()} Repost.az</p>
        <p className="site-footer__line">{t("footer.rightsLine")}</p>
        <p className="site-footer__line">{t("footer.citationLine")}</p>
      </PageContainer>
    </footer>
  );
}
