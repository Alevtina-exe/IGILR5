import { useReducer, useState, useRef } from 'react';
import { aiApi } from '../api';

/**
 * EmotionAnalyzer — функциональный компонент с useReducer.
 * «Анализ эмоциональной реакции зрителей» (вариант 16, Кинотеатр).
 * При загруженном фото и наличии ключа Google Vision выполняется реальный
 * Face Detection, иначе — детерминированный демо-режим.
 */

const SCENES = [
  { label: 'Экшен-сцена', value: 'Экшен-сцена' },
  { label: 'Комедия', value: 'Комедия' },
  { label: 'Драма', value: 'Драма' },
  { label: 'Хоррор', value: 'Хоррор' },
];

const initialState = {
  status: 'idle', // idle | loading | success | error
  scene: SCENES[0].value,
  emotions: [],
  dominant: '',
  source: '',
  note: '',
  error: null,
};

function emotionReducer(state, action) {
  switch (action.type) {
    case 'SET_SCENE':
      return { ...state, scene: action.payload, status: 'idle', error: null };
    case 'LOADING':
      return { ...state, status: 'loading', error: null };
    case 'SUCCESS':
      return {
        ...state,
        status: 'success',
        emotions: action.payload.emotions,
        dominant: action.payload.dominant,
        source: action.payload.source,
        note: action.payload.note,
      };
    case 'ERROR':
      return { ...state, status: 'error', error: action.payload };
    default:
      return state;
  }
}

function EmotionAnalyzer({ onEmotionDetect }) {
  const [state, dispatch] = useReducer(emotionReducer, initialState);
  const [imageData, setImageData] = useState('');
  const [imageName, setImageName] = useState('');
  const fileInputRef = useRef(null);

  // Чтение файла в base64 (для передачи в Google Vision)
  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImageData(typeof reader.result === 'string' ? reader.result : '');
      setImageName(file.name);
    };
    reader.readAsDataURL(file);
  };

  // Обработчик onEmotionDetect — запуск анализа эмоций
  const handleAnalyze = async () => {
    if (state.status === 'loading') return;

    dispatch({ type: 'LOADING' });
    try {
      const result = await aiApi.analyzeEmotion({
        sceneLabel: state.scene,
        seedValue: state.scene,
        imageData,
      });
      dispatch({ type: 'SUCCESS', payload: result });
      if (onEmotionDetect) onEmotionDetect(result);
    } catch (err) {
      dispatch({ type: 'ERROR', payload: err?.response?.data?.message || 'Не удалось выполнить анализ' });
    }
  };

  const maxValue = Math.max(...state.emotions.map((e) => e.value), 1);

  return (
    <section className="panel">
      <h3 className="panel__title">😊 Анализ эмоций зрителей</h3>
      <p className="panel__hint">
        Чтобы задействовать Google Vision — загрузите фото зала (лица). Без фото будет демо-анализ.
      </p>

      <div className="chips" role="radiogroup" aria-label="Выбор сцены">
        {SCENES.map((scene) => (
          <button
            key={scene.value}
            type="button"
            role="radio"
            aria-checked={state.scene === scene.value}
            className={`chip${state.scene === scene.value ? ' chip--active' : ''}`}
            onClick={() => dispatch({ type: 'SET_SCENE', payload: scene.value })}
          >
            {scene.label}
          </button>
        ))}
      </div>

      <div className="field">
        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} style={{ display: 'none' }} id="emotion-photo" />
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => fileInputRef.current?.click()}>
          {imageName ? 'Заменить фото' : 'Загрузить фото зрителей'}
        </button>
        {imageName && (
          <span className="muted" style={{ marginLeft: '0.75rem', fontSize: '0.85rem' }}>
            📷 {imageName}
          </span>
        )}
      </div>

      <button type="button" className="btn btn--primary btn--block" onClick={handleAnalyze} disabled={state.status === 'loading'}>
        {state.status === 'loading' ? 'Анализируем…' : 'Проанализировать реакцию'}
      </button>

      {state.status === 'error' && <div className="alert alert--error" style={{ marginTop: '1rem' }}>{state.error}</div>}

      {state.status === 'success' && (
        <div className="emotion__bars" style={{ marginTop: '1.25rem', animation: 'fadeUp 0.5s ease' }}>
          {state.emotions.map((emotion) => (
            <div className="emotion__bar-row" key={emotion.label}>
              <span className="emotion__label">{emotion.label}</span>
              <div className="progress">
                <div className="progress__bar" style={{ width: `${(emotion.value / maxValue) * 100}%` }} />
              </div>
              <span className="emotion__value">{emotion.value}%</span>
            </div>
          ))}
          <p className="muted" style={{ fontSize: '0.82rem', marginTop: '0.5rem' }}>
            Доминирующая эмоция: <strong className="text-accent">{state.dominant}</strong>
            {state.source === 'google-vision' ? ' · Google Vision AI' : ' · демо-режим AI'}
          </p>
          {state.note && (
            <p className="muted" style={{ fontSize: '0.78rem', marginTop: '0.25rem', color: 'var(--text-muted)' }}>
              {state.note}
            </p>
          )}
        </div>
      )}
    </section>
  );
}

export default EmotionAnalyzer;