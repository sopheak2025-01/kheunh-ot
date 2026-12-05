export default function StatCard({ icon, tone = "primary", value, label }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon-wrap ${tone}`}><i className={icon} /></div>
      <div className="stat-info">
        <div className="stat-value">{value ?? "–"}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}
