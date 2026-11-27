import type { TaskFilter } from '../types';

interface TaskFiltersProps {
  search: string;
  filter: TaskFilter;
  counts: Record<TaskFilter, number>;
  onSearch: (value: string) => void;
  onFilter: (value: TaskFilter) => void;
}

const FILTERS: { value: TaskFilter; label: string }[] = [
  { value: 'all', label: 'Все' },
  { value: 'active', label: 'Невыполненные' },
  { value: 'completed', label: 'Выполненные' },
];

// Поиск по ключевому слову и переключатель фильтра «все / невыполненные / выполненные»
export default function TaskFilters({ search, filter, counts, onSearch, onFilter }: TaskFiltersProps) {
  return (
    <div className="filters">
      <input
        type="search"
        className="search"
        placeholder="Поиск по задачам"
        aria-label="Поиск по задачам"
        value={search}
        onChange={(e) => onSearch(e.target.value)}
      />
      <div className="segmented" role="group" aria-label="Фильтр задач">
        {FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            className={filter === item.value ? 'active' : ''}
            aria-pressed={filter === item.value}
            onClick={() => onFilter(item.value)}
          >
            {`${item.label} (${counts[item.value]})`}
          </button>
        ))}
      </div>
    </div>
  );
}
