import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useCatalog } from "../../app/context/use-catalog";
import { useI18n } from "../../i18n";
import { useHeroNews } from "../../shared/hooks/use-hero-news";
import { articlePath } from "../../shared/lib/article-path";
import { formatNewsPublished } from "../../shared/lib/format-news-published";
import "./hero-slider.css";

const AUTOPLAY_MS = 6000;
const SWIPE_THRESHOLD_PX = 48;

function ChevronIcon({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      className="hero-slider__chevron"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {direction === "left" ? (
        <path d="M15 18l-6-6 6-6" />
      ) : (
        <path d="M9 18l6-6-6-6" />
      )}
    </svg>
  );
}

export function HeroSlider() {
  const { locale, t } = useI18n();
  const { activeView, categoryLabel } = useCatalog();
  const { items: slides, loading } = useHeroNews(activeView);
  // İndeks slayd siyahısına bağlıdır: dil/rubrika dəyişib yeni siyahı gələndə 0-dan başlayır
  const [indexState, setIndexState] = useState({ slides, index: 0 });
  const activeIndex = indexState.slides === slides ? indexState.index : 0;
  const [isPaused, setIsPaused] = useState(false);
  const [viewportWidth, setViewportWidth] = useState(0);
  const regionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const swipeRef = useRef<{ x: number; y: number; active: boolean } | null>(null);

  const slideCount = slides.length;

  const goTo = useCallback(
    (index: number) => {
      if (slideCount === 0) return;
      const next = ((index % slideCount) + slideCount) % slideCount;
      setIndexState({ slides, index: next });
    },
    [slideCount, slides],
  );

  const goPrev = useCallback(() => goTo(activeIndex - 1), [activeIndex, goTo]);
  const goNext = useCallback(() => goTo(activeIndex + 1), [activeIndex, goTo]);

  useEffect(() => {
    if (slideCount <= 1 || isPaused) return;
    const id = window.setInterval(() => {
      setIndexState((current) => ({
        slides,
        index:
          ((current.slides === slides ? current.index : 0) + 1) % slideCount,
      }));
    }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [isPaused, slideCount, slides]);

  useEffect(() => {
    const node = viewportRef.current;
    if (!node) return;

    const updateWidth = () => {
      setViewportWidth(node.clientWidth);
    };

    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(node);
    return () => observer.disconnect();
  }, [slides]);

  useEffect(() => {
    const node = viewportRef.current;
    if (!node || slideCount <= 1) return;

    const onTouchStart = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touch) return;
      swipeRef.current = { x: touch.clientX, y: touch.clientY, active: true };
      setIsPaused(true);
    };

    const onTouchMove = (event: TouchEvent) => {
      const start = swipeRef.current;
      if (!start?.active) return;
      const touch = event.touches[0];
      if (!touch) return;

      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 8) {
        event.preventDefault();
      }
    };

    const onTouchEnd = (event: TouchEvent) => {
      const start = swipeRef.current;
      swipeRef.current = null;
      if (!start?.active) return;

      const touch = event.changedTouches[0];
      if (!touch) return;

      const dx = touch.clientX - start.x;
      if (dx > SWIPE_THRESHOLD_PX) {
        goPrev();
      } else if (dx < -SWIPE_THRESHOLD_PX) {
        goNext();
      }

      window.setTimeout(() => setIsPaused(false), 400);
    };

    const onTouchCancel = () => {
      swipeRef.current = null;
      setIsPaused(false);
    };

    node.addEventListener("touchstart", onTouchStart, { passive: true });
    node.addEventListener("touchmove", onTouchMove, { passive: false });
    node.addEventListener("touchend", onTouchEnd, { passive: true });
    node.addEventListener("touchcancel", onTouchCancel, { passive: true });

    return () => {
      node.removeEventListener("touchstart", onTouchStart);
      node.removeEventListener("touchmove", onTouchMove);
      node.removeEventListener("touchend", onTouchEnd);
      node.removeEventListener("touchcancel", onTouchCancel);
    };
  }, [goNext, goPrev, slideCount]);

  useEffect(() => {
    const node = regionRef.current;
    if (!node) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrev();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
      }
    };

    node.addEventListener("keydown", onKeyDown);
    return () => node.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrev]);

  if (loading || slideCount === 0) return null;

  return (
    <section
      ref={regionRef}
      className="hero-slider"
      aria-roledescription="carousel"
      aria-label={t("hero.ariaRegion")}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsPaused(false);
        }
      }}
    >
      <div className="hero-slider__viewport" ref={viewportRef}>
        <div
          className="hero-slider__track"
          style={{
            transform:
              viewportWidth > 0
                ? `translate3d(-${activeIndex * viewportWidth}px, 0, 0)`
                : undefined,
          }}
        >
          {slides.map((slide, index) => (
            <article
              key={slide.id}
              className="hero-slider__slide"
              style={
                viewportWidth > 0
                  ? {
                      flex: `0 0 ${viewportWidth}px`,
                      width: viewportWidth,
                      minWidth: viewportWidth,
                    }
                  : undefined
              }
              aria-hidden={index !== activeIndex}
              aria-roledescription="slide"
              aria-label={`${index + 1} / ${slideCount}`}
            >
              <img
                className="hero-slider__image"
                src={slide.imageUrl}
                alt={slide.imageAlt}
                loading={index === 0 || Math.abs(index - activeIndex) <= 1 ? "eager" : "lazy"}
                decoding="async"
              />
              <div className="hero-slider__overlay" aria-hidden />
              <div className="hero-slider__content">
                <span className="hero-slider__category">
                  {categoryLabel(slide.category)}
                </span>
                <time
                  className="hero-slider__date"
                  dateTime={slide.publishedAt}
                >
                  {formatNewsPublished(slide.publishedAt, locale, t("news.today"))}
                </time>
                <h2 className="hero-slider__title">
                  <Link
                    className="hero-slider__title-link"
                    to={articlePath(slide)}
                  >
                    {slide.title}
                  </Link>
                </h2>
                <p className="hero-slider__summary">{slide.summary}</p>
                <Link
                  className="hero-slider__cta"
                  to={articlePath(slide)}
                >
                  {t("hero.readMore")}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>

      {slideCount > 1 && (
        // Oxlar və nöqtələr bir yerdə, aşağı küncdə: başlıq/mətnin üstünə düşmür
        <div className="hero-slider__nav">
          <button
            type="button"
            className="hero-slider__arrow"
            onClick={goPrev}
            aria-label={t("hero.prevSlide")}
          >
            <ChevronIcon direction="left" />
          </button>
          <div
            className="hero-slider__dots"
            role="tablist"
            aria-label={t("hero.slideList")}
          >
            {slides.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                role="tab"
                className="hero-slider__dot"
                aria-selected={index === activeIndex}
                aria-label={`${t("hero.goToSlide")} ${index + 1}`}
                onClick={() => goTo(index)}
              />
            ))}
          </div>
          <button
            type="button"
            className="hero-slider__arrow"
            onClick={goNext}
            aria-label={t("hero.nextSlide")}
          >
            <ChevronIcon direction="right" />
          </button>
        </div>
      )}
    </section>
  );
}
