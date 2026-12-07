import { useState, useRef } from 'react';
import { trailerUrl } from '../api';

/**
 * TrailerPlayer — загрузка трейлера через XMLHttpRequest
 * с отображением реального прогресса буферизации.
 * Демонстрирует: useRef, XMLHttpRequest, обработчик onTrailerPlay.
 */
function TrailerPlayer({ movieId, movieTitle, onTrailerPlay = () => {} }) {
  const [status, setStatus] = useState('idle'); // idle | loading | ready | playing | error
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const xhrRef = useRef(null);

  // Загрузка трейлера через XMLHttpRequest с прогрессом буферизации
  const handleLoadTrailer = () => {
    if (status === 'loading') return;
    setError(null);
    setProgress(0);
    setStatus('loading');

    const xhr = new XMLHttpRequest();
    xhrRef.current = xhr;

    xhr.open('GET', trailerUrl(movieId), true);
    xhr.responseType = 'arraybuffer';

    // Отслеживание прогресса загрузки (буферизации)
    xhr.onprogress = (event) => {
      if (event.lengthComputable) {
        const percent = Math.round((event.loaded / event.total) * 100);
        setProgress(percent);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        setStatus('ready');
        setProgress(100);
      } else {
        setStatus('error');
        setError(`Ошибка загрузки: ${xhr.status}`);
      }
    };

    xhr.onerror = () => {
      setStatus('error');
      setError('Не удалось загрузить трейлер');
    };

    xhr.send();
  };

  // Запуск воспроизведения (демонстрационная анимация)
  const handlePlay = () => {
    setStatus('playing');
    onTrailerPlay({ movieId, movieTitle });
  };

  return (
    <div className="trailer__player">
      <div className="trailer__poster">
        <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', color: 'var(--text)', position: 'absolute', top: '1rem', left: '1.2rem' }}>
          {movieTitle}
        </span>
        {status === 'idle' && (
          <button type="button" className="trailer__play" onClick={handleLoadTrailer} aria-label="Загрузить трейлер">
            ⏬
          </button>
        )}
        {status === 'loading' && (
          <div className="trailer__buffer">
            <div className="progress">
              <div className="progress__bar" style={{ width: `${progress}%` }} />
            </div>
            <span className="muted">Буферизация трейлера… {progress}%</span>
          </div>
        )}
        {status === 'ready' && (
          <button type="button" className="trailer__play" onClick={handlePlay} aria-label="Воспроизвести трейлер">
            ▶
          </button>
        )}
        {status === 'playing' && (
          <div className="trailer__playing">
            <span className="trailer__playing-text">🎬 Демонстрация трейлера…</span>
          </div>
        )}
        {status === 'error' && (
          <div className="alert alert--error" style={{ position: 'absolute', inset: 'auto 1rem 1rem', margin: 0 }}>
            {error}
          </div>
        )}
      </div>
    </div>
  );
}

export default TrailerPlayer;