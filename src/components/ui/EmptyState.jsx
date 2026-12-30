// Reusable "nothing here" box with an icon, message and optional action
export default function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
      {Icon && (
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-stone-100 text-stone-500">
          <Icon size={22} />
        </div>
      )}
      <h2 className="font-display text-lg font-semibold">{title}</h2>
      {message && <p className="max-w-sm text-sm text-stone-600">{message}</p>}
      {action}
    </div>
  );
}
