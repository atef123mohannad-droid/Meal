export default function EmptyState({ icon = '🍽️', title = 'Nothing here yet', desc = '' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
      <span className="text-6xl">{icon}</span>
      <h3 className="text-2xl font-bold text-gray-400 font-display">{title}</h3>
      {desc && <p className="text-gray-500 max-w-sm">{desc}</p>}
    </div>
  );
}
