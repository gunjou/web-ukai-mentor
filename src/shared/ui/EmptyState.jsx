export default function EmptyState({ title, description, action }) {
  return (
    <div className="px-5 py-12 text-center">
      <p className="text-base font-bold">{title}</p>
      <p className="mx-auto mt-1 max-w-sm text-balance text-sm text-fg-muted">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
