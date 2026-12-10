export default function Tabs({ tabs = [], activeTab, onChange, ariaLabel = 'Sections' }) {
  return (
    <div className="tabs" role="tablist" aria-label={ariaLabel}>
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={['tabs__tab', isActive ? 'tabs__tab--active' : ''].filter(Boolean).join(' ')}
            onClick={() => onChange(tab.id)}
          >
            {tab.icon && <tab.icon size={15} aria-hidden="true" />}
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
