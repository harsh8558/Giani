type Props = { columns: string[]; count?: number; history?: boolean };

export function SkeletonRows({ columns, count, history }: Props) {
  return Array.from({ length: count || 7 }, (_, row) => (
    <tr key={row} className="skeleton-row" aria-hidden="true">
      {columns.map((column) => (
        <td key={column}>
          {column === 'Actions' ? (
            <div className="team-actions">
              <i className="skeleton-action" />
              {history && <i className="skeleton-action" />}
            </div>
          ) : (
            <i
              data-column={column}
              className={column === 'Photo' ? 'team-avatar' : undefined}
            />
          )}
        </td>
      ))}
    </tr>
  ));
}
