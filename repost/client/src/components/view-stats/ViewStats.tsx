import { useI18n } from "../../i18n";
import type { SiteViews } from "../../shared/api/stats";
import { formatViewCount } from "../../shared/lib/format-view-count";
import "./view-stats.css";

type ViewStatsProps = {
  /** Hələ yüklənməyibsə və ya API cavab vermirsə blok göstərilmir. */
  views: SiteViews | undefined;
};

function EyeIcon() {
  return (
    <svg
      className="view-stats__icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

/** Saytın baxış sayları — admin paneldəki "Ümumi baxış" və "Bu gün baxış" ilə eyni rəqəmlər. */
export function ViewStats({ views }: ViewStatsProps) {
  const { t } = useI18n();
  const total = formatViewCount(views?.totalViews);
  const today = formatViewCount(views?.todayViews);
  if (!total) return null;

  return (
    <div className="view-stats">
      <p className="view-stats__row">
        <EyeIcon />
        <span>
          {t("footer.totalViews")}: <strong>{total}</strong>
        </span>
      </p>
      {today ? (
        <p className="view-stats__row">
          <EyeIcon />
          <span>
            {t("footer.todayViews")}: <strong>{today}</strong>
          </span>
        </p>
      ) : null}
    </div>
  );
}
