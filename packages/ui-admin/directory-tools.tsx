'use client';
import { useEffect, useRef, useState } from 'react';
import { Funnel, ChevronLeft, ChevronRight } from 'lucide-react';
import { pageSizes } from '@gianis/validators/users';

type Field = {
  label: string;
  value: string;
  options: readonly (readonly [string, string])[];
};
export function Filters({
  fields,
  apply,
}: {
  fields: Field[];
  apply: (values: string[]) => void;
}) {
  const [draft, setDraft] = useState<string[]>();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const count = fields.filter((f) => f.value !== f.options[0][0]).length;
  useEffect(() => {
    if (!draft) return;
    function outside(e: Event) {
      if (!root.current?.contains(e.target as Node)) setDraft(undefined);
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, [draft]);
  function close() {
    setDraft(undefined);
    trigger.current?.focus();
  }
  return (
    <div
      className="team-options directory-filter"
      ref={root}
      onKeyDown={(e) => {
        if (e.key === 'Escape') close();
      }}
    >
      <button
        ref={trigger}
        aria-label="Filters"
        aria-expanded={!!draft}
        title="Filters"
        onClick={() => setDraft(draft ? undefined : fields.map((f) => f.value))}
      >
        <Funnel />
        <span>{count}</span>
      </button>
      {draft && (
        <div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              apply(draft);
              close();
            }}
          >
            <div>
              <strong>Filters</strong>
              <button
                type="button"
                onClick={() => {
                  apply(fields.map((f) => f.options[0][0]));
                  close();
                }}
              >
                Reset
              </button>
            </div>
            {fields.map((field, i) => (
              <label key={field.label}>
                {field.label}
                <select
                  aria-label={field.label}
                  value={draft[i]}
                  onChange={(e) =>
                    setDraft(
                      draft.map((v, index) =>
                        index === i ? e.target.value : v,
                      ),
                    )
                  }
                >
                  {field.options.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            ))}
            <button className="team-primary">Apply filters</button>
          </form>
        </div>
      )}
    </div>
  );
}

type Page = { perPage: (typeof pageSizes)[number]; page: number };
export function Pagination({
  query,
  total,
  update,
}: {
  query: Page;
  total: number;
  update: (values: Partial<Page>) => void;
}) {
  const size = Number(query.perPage),
    start = (query.page - 1) * size;
  return (
    <footer className="directory-pages">
      <span>
        Showing {total ? start + 1 : 0} to {Math.min(start + size, total)} of{' '}
        {total} results
      </span>
      <label>
        Per page
        <select
          value={query.perPage}
          onChange={(e) =>
            update({ perPage: e.target.value as Page['perPage'] })
          }
        >
          {pageSizes.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>
      <div>
        {total > size && (
          <>
            <button
              aria-label="Previous page"
              disabled={query.page === 1}
              onClick={() => update({ page: query.page - 1 })}
            >
              <ChevronLeft />
            </button>
            {query.page} / {Math.ceil(total / size)}
            <button
              aria-label="Next page"
              disabled={start + size >= total}
              onClick={() => update({ page: query.page + 1 })}
            >
              <ChevronRight />
            </button>
          </>
        )}
      </div>
    </footer>
  );
}
