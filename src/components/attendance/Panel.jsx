export default function Panel({ title, icon, action, children, className = '' }) {
  return <section className={`panel ${className}`}><div className="panelhead"><div className="headtitle"><span>{icon}</span><h2>{title}</h2></div>{action}</div>{children}</section>;
}
