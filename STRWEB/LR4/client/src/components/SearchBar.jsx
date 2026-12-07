/**
 * Строка поиска (стрелочный компонент).
 * Обработчики: onChange (ввод), onSubmit (форма), onKeyDown (Escape — сброс).
 */
const SearchBar = ({ value, onChange, onSubmit, placeholder = 'Поиск…' }) => {
  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      onChange('');
    }
  };

  return (
    <form className="search-bar" onSubmit={onSubmit} role="search">
      <span className="search-bar__icon" aria-hidden="true">
        🔍
      </span>
      <input
        type="search"
        className="input"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        aria-label={placeholder}
      />
    </form>
  );
};

export default SearchBar;