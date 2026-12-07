/**
 * Постер фильма (стрелочный презентационный компонент).
 * Если нет URL — рисует стилизованный градиентный постер (без внешних файлов).
 * Демонстрирует props со значениями по умолчанию (defaultProps).
 */
const GRADIENT_COUNT = 6;

function hashTitle(title) {
  let hash = 0;
  for (let i = 0; i < title.length; i += 1) {
    hash = (hash << 5) - hash + title.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

const MoviePoster = ({ title, subtitle, posterUrl, gradientIndex }) => {
  const idx = gradientIndex ?? (hashTitle(title) % GRADIENT_COUNT) + 1;

  return (
    <div className={`poster poster--grad${idx}`} aria-label={`Постер: ${title}`}>
      {posterUrl && (
        <img
          src={posterUrl}
          alt={`Постер фильма «${title}»`}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
      )}
      <div>
        <div className="poster__title">{title}</div>
        {subtitle && <div className="poster__sub">{subtitle}</div>}
      </div>
    </div>
  );
};

MoviePoster.defaultProps = {
  title: 'Без названия',
  subtitle: '',
  posterUrl: '',
  gradientIndex: null,
};

export default MoviePoster;