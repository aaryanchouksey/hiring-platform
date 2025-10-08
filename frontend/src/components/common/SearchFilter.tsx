import React, { useState } from 'react';

interface SearchFilterProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  filterOptions?: {
    label: string;
    value: string;
    options: { label: string; value: string }[];
  }[];
  onFilterChange?: (filters: Record<string, string>) => void;
  placeholder?: string;
}

const SearchFilter: React.FC<SearchFilterProps> = ({
  searchValue,
  onSearchChange,
  filterOptions = [],
  onFilterChange,
  placeholder = 'Search...'
}) => {
  const [filters, setFilters] = useState<Record<string, string>>({});

  const handleFilterChange = (key: string, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilterChange?.(newFilters);
  };

  const clearFilters = () => {
    setFilters({});
    onSearchChange('');
    onFilterChange?.({});
  };

  const hasActiveFilters = searchValue || Object.values(filters).some(value => value !== '');

  return (
    <div className="search-filter">
      <div className="search-section">
        <div className="search-input-wrapper">
          <input
            type="text"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={placeholder}
            className="search-input"
          />
          <div className="search-icon">🔍</div>
        </div>
      </div>

      {filterOptions.length > 0 && (
        <div className="filter-section">
          {filterOptions.map((option) => (
            <div key={option.value} className="filter-group">
              <label className="filter-label">{option.label}:</label>
              <select
                value={filters[option.value] || ''}
                onChange={(e) => handleFilterChange(option.value, e.target.value)}
                className="filter-select"
              >
                <option value="">All {option.label}</option>
                {option.options.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      )}

      {hasActiveFilters && (
        <div className="filter-actions">
          <button onClick={clearFilters} className="clear-filters-btn">
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
};

export default SearchFilter;