import { useI18n } from "../../i18n";
import { PageContainer } from "../page-container/PageContainer";
import "./site-footer.css";

/** Mobil footer: masaüstündə eyni məlumat sol paneldədir. */
export function SiteFooter() {
  const { t } = useI18n();

  return (
    <footer className="site-footer" aria-label={t("footer.ariaFooter")}>
      <PageContainer>
        <p className="site-footer__copy">© {new Date().getFullYear()} Repost.az</p>
        <p className="site-footer__line">{t("footer.rightsLine")}</p>
        <p className="site-footer__line">{t("footer.citationLine")}</p>
      </PageContainer>
    </footer>
  );
}
