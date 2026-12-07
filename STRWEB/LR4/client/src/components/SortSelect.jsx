import { SORT_OPTIONS } from '../utils/constants';

/**
 * Выбор сортировки (стрелочный компонент) с обработчиком onChange.
 */
const SortSelect = ({ value, onChange, order, onOrderChange }) => {
  return (
    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
      {onOrderChange && (
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={onOrderChange}
          title="Переключить направление сортировки"
        >
          {order === 'asc' ? '↑ По возрастанию' : '↓ По убыванию'}
        </button>
      )}
      <select className="select" value={value} onChange={(event) => onChange(event.target.value)} aria-label="Сортировка">
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
};

export default SortSelect;