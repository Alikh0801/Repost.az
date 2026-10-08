import { useState, type FormEvent } from "react";
import { setArticleBonusViews } from "../../api/articles";
import { ApiError } from "../../api/client";
import type { AdminArticle } from "../../types/article";

type ViewsCellProps = {
  article: AdminArticle;
  onUpdated: (article: AdminArticle) => void;
};

const fmt = (n: number) => n.toLocaleString("az-AZ");

export function ViewsCell({ article, onUpdated }: ViewsCellProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const bonus = article.bonusViews;

  // Köhnə server bonusViews qaytarmırsa yalnız real sayı göstər
  if (bonus === undefined) {
    return <span>{fmt(article.viewCount)}</span>;
  }

  function startEdit() {
    setDraft(String(bonus));
    setError(null);
    setEditing(true);
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    const value = Number(draft);
    if (!Number.isInteger(value) || value < 0) {
      setError("Tam, mənfi olmayan ədəd yazın");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      onUpdated(await setArticleBonusViews(article.id, value));
      setEditing(false);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Yadda saxlanılmadı");
    } finally {
      setSaving(false);
    }
  }

  if (editing) {
    return (
      <form className="views-cell__form" onSubmit={save}>
        <label className="views-cell__label">
          Əlavə oxunuş
          <input
            className="views-cell__input"
            type="number"
            min={0}
            step={1}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            autoFocus
            disabled={saving}
          />
        </label>
        <div className="views-cell__actions">
          <button type="submit" className="btn btn--primary btn--sm" disabled={saving}>
            {saving ? "..." : "Saxla"}
          </button>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => setEditing(false)}
            disabled={saving}
          >
            Ləğv
          </button>
        </div>
        {error ? <span className="views-cell__error">{error}</span> : null}
      </form>
    );
  }

  return (
    <div className="views-cell">
      <span className="views-cell__total" title="Saytda göstərilən say">
        {fmt(article.viewCount + bonus)}
      </span>
      <span className="views-cell__split">
        Real: {fmt(article.viewCount)} · Əlavə: {fmt(bonus)}
      </span>
      <button type="button" className="views-cell__edit" onClick={startEdit}>
        Əlavə oxunuşu dəyiş
      </button>
    </div>
  );
}
