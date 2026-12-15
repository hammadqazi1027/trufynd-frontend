/**
 * FILE: web/src/components/DataTable.tsx
 * WHAT: Generic data table used by the My reports page.
 */
import type { ReactNode } from 'react';
import { cn } from '../lib/format';

export interface Column<T> {
  key: string;
  label: string;
  className?: string;
  render: (row: T) => ReactNode;
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  empty = 'No rows found.',
  footer,
}: {
  columns: Array<Column<T>>;
  rows: T[];
  rowKey: (row: T) => string | number;
  empty?: string;
  footer?: ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-[1.25rem] border border-line bg-cream">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] border-collapse text-left">
          <thead>
            <tr className="border-b border-line bg-paper/70">
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={cn('px-4 py-3 text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted', column.className)}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={rowKey(row)} className="border-b border-line/70 last:border-0 hover:bg-paper/50">
                {columns.map((column) => (
                  <td key={column.key} className={cn('px-4 py-3 align-top text-[11px] text-ink/75', column.className)}>
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-4 py-10 text-center text-[11px] font-semibold text-muted">
                  {empty}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {footer && <div className="border-t border-line bg-paper/40 px-4 py-3">{footer}</div>}
    </div>
  );
}
