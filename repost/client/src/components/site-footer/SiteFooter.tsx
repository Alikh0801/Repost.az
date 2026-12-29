import { useI18n } from "../../i18n";
import type { SocialLinks } from "../../shared/api/settings";
import type { SiteViews } from "../../shared/api/stats";
import { PageContainer } from "../page-container/PageContainer";
import { ViewStats } from "../view-stats/ViewStats";
import "./site-footer.css";

type SiteFooterProps = {
  views: SiteViews | undefined;
  socialLinks: SocialLinks;
};

/** Mobil footer: masaüstündə eyni məlumat sol paneldədir. */
export function SiteFooter({ views, socialLinks }: SiteFooterProps) {
  const { t } = useI18n();
  const social = [
    { label: t("sidebar.socialInstagram"), url: socialLinks.instagramUrl },
    { label: t("sidebar.socialFacebook"), url: socialLinks.facebookUrl },
    { label: t("sidebar.socialTelegram"), url: socialLinks.telegramUrl },
  ].filter((item): item is { label: string; url: string } => Boolean(item.url));

  return (
    <footer className="site-footer" aria-label={t("footer.ariaFooter")}>
      <PageContainer>
        {social.length > 0 ? (
          <nav className="site-footer__social" aria-label={t("sidebar.social")}>
            {social.map(({ label, url }) => (
              <a key={label} href={url} target="_blank" rel="noopener noreferrer">
                {label}
              </a>
            ))}
          </nav>
        ) : null}
        <ViewStats views={views} />
        <p className="site-footer__copy">© {new Date().getFullYear()} Repost.az</p>
        <p className="site-footer__line">{t("footer.rightsLine")}</p>
        <p className="site-footer__line">{t("footer.citationLine")}</p>
      </PageContainer>
    </footer>
  );
}
