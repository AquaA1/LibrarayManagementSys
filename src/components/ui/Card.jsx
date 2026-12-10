export default function Card({ title, subtitle, action, children, className = '' }) {
  return (
    <section className={['card', className].filter(Boolean).join(' ')}>
      {(title || subtitle || action) && (
        <header className="card__header">
          <div>
            {title && <h3 className="card__title">{title}</h3>}
            {subtitle && <p className="card__subtitle">{subtitle}</p>}
          </div>
          {action && <div>{action}</div>}
        </header>
      )}
      <div>{children}</div>
    </section>
  );
}
