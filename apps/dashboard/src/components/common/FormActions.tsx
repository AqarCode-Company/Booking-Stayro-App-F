interface FormActionsProps {
  pending: boolean;
  submitLabel: string;
  pendingLabel?: string;
  onCancel: () => void;
}

/** Submit plus cancel, disabled while the request is in flight. */
export function FormActions({ pending, submitLabel, pendingLabel, onCancel }: FormActionsProps) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={onCancel}
        className="rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary"
      >
        إلغاء
      </button>
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity disabled:opacity-50"
      >
        {pending ? (pendingLabel ?? "جارٍ الحفظ...") : submitLabel}
      </button>
    </div>
  );
}
