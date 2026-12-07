/**
 * Экранирование спецсимволов регулярного выражения для безопасного поиска.
 */
function escapeRegex(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Универсальный помощник поиска, фильтрации, сортировки и пагинации.
 * Накопительно собирает условия, чтобы поиск и фильтры не перезаписывали друг друга.
 */
class ApiFeatures {
  constructor(query, queryString) {
    this.query = query; // базовый Mongoose-запрос (Query)
    this.queryString = queryString;
    this._filter = {};
    this._hasFilter = false;
  }

  // Поиск по нескольким текстовым полям (регистронезависимый)
  search(...fields) {
    const term = this.queryString.search;
    if (term && term.trim()) {
      const regex = new RegExp(escapeRegex(term.trim()), 'i');
      const clauses = fields.map((f) => ({ [f]: regex }));
      this._filter.$or = this._filter.$or ? [...this._filter.$or, ...clauses] : clauses;
      this._hasFilter = true;
    }
    return this;
  }

  // Точное равенство поля значению query-параметра
  where(field, queryParam) {
    const value = this.queryString[queryParam || field];
    if (value !== undefined && value !== '') {
      this._filter[field] = value;
      this._hasFilter = true;
    }
    return this;
  }

  // Точная фильтрация по разрешённым полям (массив query-параметров)
  filter(allowed = []) {
    for (const key of allowed) {
      this.where(key, key);
    }
    return this;
  }

  // Сортировка по белому списку полей
  sort(allowedSortFields = {}, defaultSort = '-createdAt') {
    const { sort, order } = this.queryString;
    if (sort && allowedSortFields[sort]) {
      const direction = order === 'asc' ? 1 : -1;
      this.query = this.query.sort({ [allowedSortFields[sort]]: direction });
    } else {
      const defaultField = defaultSort.replace(/^-/, '');
      const defaultDirection = defaultSort.startsWith('-') ? -1 : 1;
      this.query = this.query.sort({ [defaultField]: defaultDirection });
    }
    return this;
  }

  // Пагинация
  paginate(defaultLimit = 12) {
    const page = Math.max(1, parseInt(this.queryString.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(this.queryString.limit, 10) || defaultLimit));
    this._pagination = { page, limit, skip: (page - 1) * limit };
    this.query = this.query.skip(this._pagination.skip).limit(this._pagination.limit);
    return this;
  }

  // Возвращает итоговый запрос с применённым фильтром
  build() {
    if (this._hasFilter) {
      this.query = this.query.find(this._filter);
    }
    return this.query;
  }

  get page() {
    return this._pagination ? this._pagination.page : 1;
  }
}

module.exports = { escapeRegex, ApiFeatures };