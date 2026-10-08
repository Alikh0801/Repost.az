import { useState } from "react";
import { useI18n } from "../../i18n";
import "./share-bar.css";

type ShareBarProps = {
  url: string;
  title: string;
};

const ICONS = {
  facebook:
    "M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3z",
  whatsapp:
    "M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3zm0 16.4a7.4 7.4 0 0 1-3.8-1l-.3-.2-2.7.7.7-2.6-.2-.3A7.4 7.4 0 1 1 12 19.4zm4.1-5.5c-.2-.1-1.3-.7-1.5-.7-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1a6 6 0 0 1-3-2.6c-.2-.4.2-.4.6-1.2.1-.1 0-.3 0-.4l-.7-1.6c-.2-.4-.4-.4-.5-.4h-.4c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 1.9s.8 2.2.9 2.3c.1.2 1.6 2.4 3.9 3.4 1.5.6 2 .7 2.7.6.4-.1 1.3-.5 1.5-1.1.2-.5.2-1 .1-1.1l-.5-.3z",
  telegram:
    "M9.8 15.3l-.4 4.1c.5 0 .8-.2 1-.5l2.5-2.4 5.2 3.8c1 .5 1.6.3 1.9-.9l3.4-16c.3-1.4-.5-2-1.5-1.6L1.9 9.6c-1.4.5-1.4 1.3-.2 1.7l5.2 1.6L18.9 5.3c.6-.4 1.1-.2.7.2L9.8 15.3z",
  x: "M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.2-8.3L1.8 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z",
} as const;

function Icon({ path }: { path: string }) {
  return (
    <svg className="share-bar__icon" viewBox="0 0 24 24" aria-hidden>
      <path fill="currentColor" d={path} />
    </svg>
  );
}

function LinkIcon() {
  return (
    <svg
      className="share-bar__icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}

export function ShareBar({ url, title }: ShareBarProps) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const text = encodeURIComponent(title);

  const links = [
    { key: "facebook", label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { key: "whatsapp", label: "WhatsApp", href: `https://wa.me/?text=${text}%20${u}` },
    { key: "telegram", label: "Telegram", href: `https://t.me/share/url?url=${u}&text=${text}` },
    { key: "x", label: "X", href: `https://x.com/intent/post?url=${u}&text=${text}` },
  ] as const;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt(t("article.copyLink"), url);
    }
  }

  return (
    <div className="share-bar" role="group" aria-label={t("article.share")}>
      <span className="share-bar__label">{t("article.share")}</span>
      {links.map((link) => (
        <a
          key={link.key}
          className={`share-bar__btn share-bar__btn--${link.key}`}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={link.label}
          title={link.label}
        >
          <Icon path={ICONS[link.key]} />
        </a>
      ))}
      <button
        type="button"
        className="share-bar__btn"
        onClick={() => void copyLink()}
        aria-label={t("article.copyLink")}
        title={t("article.copyLink")}
      >
        <LinkIcon />
      </button>
      <span className="share-bar__status" role="status">
        {copied ? t("article.linkCopied") : ""}
      </span>
    </div>
  );
}
