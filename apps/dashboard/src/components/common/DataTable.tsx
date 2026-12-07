import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { EmptyState } from "./EmptyState";
import { ListSkeleton } from "./Skeleton";

export interface Column<T> {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  /** Card rendering used below lg, where a table would be squeezed. */
  card: (row: T) => ReactNode;
  loading?: boolean;
  emptyMessage?: string;
}

/**
 * One shell for every list screen: a table from lg up and cards below it, with
 * the same loading and empty states in both shapes.
 */
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  card,
  loading = false,
  emptyMessage = "لا توجد بيانات.",
}: DataTableProps<T>) {
  if (loading) {
    return (
      <>
        <div className="lg:hidden">
          <ListSkeleton />
        </div>
        <div className="hidden rounded-2xl border border-border bg-card p-4 lg:block">
          <ListSkeleton rows={4} className="rounded-lg" />
        </div>
      </>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-card">
        <EmptyState message={emptyMessage} />
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3 lg:hidden">
        {rows.map((row) => (
          <div key={rowKey(row)} className="rounded-2xl border border-border bg-card p-4">
            {card(row)}
          </div>
        ))}
      </div>

      <div className="hidden overflow-x-auto rounded-2xl border border-border bg-card lg:block">
        <table className="w-full text-right text-sm">
          <thead className="border-b border-border text-xs text-muted-foreground">
            <tr>
              {columns.map((column) => (
                <th key={column.key} className={cn("px-4 py-3 font-medium", column.className)}>
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={rowKey(row)} className="border-b border-border/60 last:border-0">
                {columns.map((column) => (
                  <td key={column.key} className={cn("px-4 py-3", column.className)}>
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
