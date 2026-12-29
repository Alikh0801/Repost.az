import { useI18n } from "../../i18n";
import "./ad-banner.css";

/** Boş reklam yeri: bir yığcam zolaq. */
export function AdBanner() {
  const { t } = useI18n();

  return (
    <aside className="ad-banner" aria-label={t("ad.ariaLabel")}>
      {t("ad.placeholder")}
    </aside>
  );
}
