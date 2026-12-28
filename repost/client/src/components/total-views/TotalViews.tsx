import { useI18n } from "../../i18n";
import { formatViewCount } from "../../shared/lib/format-view-count";
import "./total-views.css";

type TotalViewsProps = {
  /** Hələ yüklənməyibsə və ya API cavab vermirsə blok göstərilmir. */
  count: number | undefined;
};

/** Bütün xəbərlərin ümumi oxunuşu (admin paneldəki "Ümumi baxış" ilə eyni say). */
export function TotalViews({ count }: TotalViewsProps) {
  const { t } = useI18n();
  const label = formatViewCount(count);
  if (!label) return null;

  return (
    <p className="total-views">
      <svg
        className="total-views__icon"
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
      <span>{t("footer.totalViews")}:</span>
      <strong className="total-views__count">{label}</strong>
    </p>
  );
}
