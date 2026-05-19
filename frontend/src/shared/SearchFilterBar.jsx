import React from 'react';
import './shared.css';

export default function SearchFilterBar({
  search,
  onSearchChange,
  searchPlaceholder = 'Search...',
  filters = [],
  onReset,
  compact = false
}) {
  const showSearch = typeof onSearchChange === 'function';

  return (
    <div className={`ui-toolbar ${compact ? 'compact' : ''}`}>
      {showSearch ? (
        <div className="ui-searchbox">
          <span>🔎</span>
          <input
            value={search}
            placeholder={searchPlaceholder}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
      ) : null}

      <div className="ui-filter-grid">
        {filters.map((filter) => (
          <label className="ui-filter-field" key={filter.key}>
            <span>{filter.label}</span>
            {filter.type === 'select' ? (
              <select value={filter.value} onChange={(e) => filter.onChange(e.target.value)}>
                {filter.options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            ) : (
              <input
                value={filter.value}
                placeholder={filter.placeholder || ''}
                onChange={(e) => filter.onChange(e.target.value)}
              />
            )}
          </label>
        ))}
      </div>

      {onReset ? (
        <button type="button" className="ui-reset-btn" onClick={onReset}>
          Reset
        </button>
      ) : null}
    </div>
  );
}