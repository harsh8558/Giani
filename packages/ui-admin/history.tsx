'use client';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CirclePlus, SquarePen, X } from 'lucide-react';
import type { HistoryEvent } from '@gianis/validators/users';

const dateFormat = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});
const timeFormat = new Intl.DateTimeFormat('en-IN', {
  hour: '2-digit',
  minute: '2-digit',
});
function ago(iso: string) {
  const seconds = Math.max(0, (Date.now() - Date.parse(iso)) / 1000);
  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return Math.floor(seconds / 60) + 'm ago';
  if (seconds < 86400) return Math.floor(seconds / 3600) + 'h ago';
  return Math.floor(seconds / 86400) + 'd ago';
}
function Avatar({ name }: { name: string }) {
  return (
    <span className="log-avatar" title={name}>
      {name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
        .toUpperCase()}
    </span>
  );
}
function Entry({ event, entity }: { event: HistoryEvent; entity: string }) {
  const [more, setMore] = useState(false);
  const created = event.action === 'create';
  const changes = event.changes;
  return (
    <article className="log-entry">
      <span className={created ? 'log-icon created' : 'log-icon'}>
        {created ? <CirclePlus /> : <SquarePen />}
      </span>
      <div className="log-person">
        <Avatar name={event.actor} />
        <div>
          <b>{event.actor}</b> {created ? 'created' : 'updated'} the{' '}
          {entity.toLowerCase()}.
          <time dateTime={event.createdAt}>
            {timeFormat.format(new Date(event.createdAt))} ·{' '}
            {ago(event.createdAt)}
          </time>
        </div>
      </div>
      <div className="log-values">
        {!changes.length && <span>No visible field changes recorded.</span>}
        {changes.slice(0, more ? undefined : 4).map((c) => (
          <div key={c.field}>
            <small>{c.field}</small>
            <div className="log-diff">
              {c.before !== undefined && (
                <>
                  <del>{c.before}</del>
                  <ArrowRight aria-label="changed to" />
                </>
              )}
              <span>{c.after}</span>
            </div>
          </div>
        ))}
        {changes.length > 4 && (
          <button aria-expanded={more} onClick={() => setMore(!more)}>
            {more ? 'Show less' : 'Show ' + (changes.length - 4) + ' more'}
          </button>
        )}
      </div>
    </article>
  );
}
const tabs = [
  ['all', 'All'],
  ['update', 'Updates'],
  ['create', 'Created'],
] as const;
function Timeline({
  events,
  entity,
}: {
  events: HistoryEvent[];
  entity: string;
}) {
  const [tab, setTab] = useState<string>('all');
  const contributors = new Map(events.map((e) => [e.actorId, e.actor]));
  const byDate = new Map<string, HistoryEvent[]>();
  for (const e of events) {
    if (tab !== 'all' && e.action !== tab) continue;
    const day = dateFormat.format(new Date(e.createdAt));
    if (!byDate.has(day)) byDate.set(day, []);
    byDate.get(day)!.push(e);
  }
  const today = new Date(),
    yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  return (
    <>
      <div className="log-stats">
        <div>
          <small>Changes</small>
          <strong>{events.length}</strong>
        </div>
        <div>
          <small>Contributors</small>
          <strong>
            {Array.from(contributors)
              .slice(0, 2)
              .map(([id, name]) => (
                <Avatar key={id} name={name} />
              ))}
            {contributors.size}
          </strong>
        </div>
        <div>
          <small>Last Change</small>
          <strong>{events.length ? ago(events[0].createdAt) : '—'}</strong>
        </div>
      </div>
      <div className="team-tabs">
        {tabs.map(([key, label]) => (
          <button
            key={key}
            aria-pressed={key === tab}
            onClick={() => setTab(key)}
          >
            {label}
            <span>
              {key === 'all'
                ? events.length
                : events.filter((e) => e.action === key).length}
            </span>
          </button>
        ))}
      </div>
      {!byDate.size && <div className="team-empty">No changes recorded.</div>}
      {Array.from(byDate).map(([day, items]) => (
        <section key={day}>
          <h3>
            {day === dateFormat.format(today)
              ? 'Today · '
              : day === dateFormat.format(yesterday)
                ? 'Yesterday · '
                : ''}
            {day}
          </h3>
          {items.map((e) => (
            <Entry key={e.id} event={e} entity={entity} />
          ))}
        </section>
      ))}
    </>
  );
}
type Props = {
  entity: string;
  record: { id: string; name: string };
  load: (id: string) => Promise<HistoryEvent[]>;
  close: () => void;
};
export function HistoryDrawer({ entity, record, load, close }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [events, setEvents] = useState<HistoryEvent[]>();
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  useEffect(() => {
    let active = true;
    setError('');
    load(record.id)
      .then((result) => {
        if (active) setEvents(result);
      })
      .catch((e) => {
        if (active)
          setError(e instanceof Error ? e.message : 'History unavailable.');
      });
    return () => {
      active = false;
    };
  }, [record.id, load, retry]);
  return (
    <dialog
      ref={ref}
      className="history-drawer"
      aria-label="History"
      onCancel={close}
      onClick={(e) => {
        if (
          e.target === e.currentTarget &&
          e.clientX < e.currentTarget.getBoundingClientRect().left
        )
          close();
      }}
    >
      <section className="log-title">
        <div>
          <h2>History</h2>
          {entity} <span>{record.name}</span>
        </div>
        <button onClick={close} aria-label="Close history">
          <X />
        </button>
      </section>
      <div className="log-body">
        {error ? (
          <p role="alert">
            {error}{' '}
            <button onClick={() => setRetry((v) => v + 1)}>Retry</button>
          </p>
        ) : events ? (
          <Timeline events={events} entity={entity} />
        ) : (
          <div role="status" className="team-empty">
            Loading history…
          </div>
        )}
      </div>
      <footer>
        <button onClick={close}>Close</button>
      </footer>
    </dialog>
  );
}
