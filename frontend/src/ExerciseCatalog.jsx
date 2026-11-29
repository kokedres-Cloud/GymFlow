import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import './ExerciseCatalog.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const GROUPS = ['todos', 'pecho', 'espalda', 'hombros', 'biceps', 'triceps', 'piernas', 'gluteos', 'abdominales', 'cardio', 'cuerpo completo'];
const API_ERROR = 'No pudimos cargar el catálogo. Comprueba la conexión e inténtalo nuevamente.';
const blankExercise = {
  nombre: '', grupoMuscular: 'pecho', dificultad: 'principiante', equipamiento: '',
  descripcion: '', instruccionesPasoAPaso: '', erroresComunes: '', videoUrl: '', imageUrl: '',
};

function escapeSvgText(value) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' };
  return String(value || '').replace(/[&<>"']/g, (character) => entities[character]);
}

function getExerciseFallbackImage(exercise) {
  const name = escapeSvgText(exercise.nombre);
  const group = escapeSvgText(exercise.grupoMuscular);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#0a0e1a"/><stop offset="1" stop-color="#1e243d"/></linearGradient></defs><rect width="800" height="450" fill="url(#bg)"/><circle cx="400" cy="145" r="52" fill="#13182b" stroke="#00b4d8" stroke-opacity=".45" stroke-width="2"/><g fill="none" stroke="#00b4d8" stroke-linecap="round" stroke-width="11"><path d="M360 145h80M370 128v34M430 128v34"/></g><text x="400" y="275" fill="#f8fafc" font-family="Inter,Arial,sans-serif" font-size="30" font-weight="700" text-anchor="middle" textLength="700" lengthAdjust="spacingAndGlyphs">${name}</text><text x="400" y="325" fill="#00b4d8" font-family="Inter,Arial,sans-serif" font-size="22" text-anchor="middle">${group}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function handleExerciseImageError(event, exercise) {
  const image = event.currentTarget;
  if (image.dataset.fallbackApplied) {
    image.style.display = 'none';
    return;
  }
  image.dataset.fallbackApplied = 'true';
  image.src = getExerciseFallbackImage(exercise);
}

function getEmbedUrl(url) {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.endsWith('youtube.com')) {
      if (parsed.pathname.startsWith('/embed/')) return url;
      const videoId = parsed.searchParams.get('v');
      return videoId ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}` : '';
    }
    if (parsed.hostname === 'youtu.be') return `https://www.youtube-nocookie.com/embed/${parsed.pathname.slice(1)}`;
  } catch {
    return '';
  }
  return '';
}

function ExerciseCatalog({ user, onAskGymbro, onNotify }) {
  const [exercises, setExercises] = useState([]);
  const [selectedMuscle, setSelectedMuscle] = useState('todos');
  const [selectedDifficulty, setSelectedDifficulty] = useState('todos');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState(blankExercise);
  const canManage = ['entrenador', 'gymEspacio'].includes(user?.rol);
  const token = localStorage.getItem('gymflow_token');

  useEffect(() => {
    let active = true;
    const fetchExercises = async () => {
      try {
        setLoading(true);
        const params = {};
        if (selectedMuscle !== 'todos') params.grupoMuscular = selectedMuscle;
        if (selectedDifficulty !== 'todos') params.dificultad = selectedDifficulty;
        const res = await axios.get(`${API_URL}/api/exercises`, { params });
        if (active) {
          setExercises(res.data.exercises || []);
          setError('');
        }
      } catch {
        if (active) setError(API_ERROR);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchExercises();
    return () => { active = false; };
  }, [selectedMuscle, selectedDifficulty]);

  const filteredExercises = useMemo(() => exercises.filter((exercise) => (
    `${exercise.nombre} ${exercise.descripcion} ${exercise.equipamiento}`.toLowerCase().includes(search.toLowerCase())
  )), [exercises, search]);

  const submitExercise = async (event) => {
    event.preventDefault();
    const payload = {
      ...form,
      instruccionesPasoAPaso: form.instruccionesPasoAPaso.split('\n').map((step) => step.trim()).filter(Boolean),
      erroresComunes: form.erroresComunes.split('\n').map((item) => item.trim()).filter(Boolean),
    };
    try {
      const { data } = await axios.post(`${API_URL}/api/exercises`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setExercises((current) => [...current, data.exercise]);
      setCreating(false);
      setForm(blankExercise);
      onNotify('Ejercicio agregado al catálogo.');
    } catch (submitError) {
      onNotify(submitError.response?.data?.error || 'No se pudo guardar el ejercicio.');
    }
  };

  return (
    <div className="catalog-container">
      <div className="catalog-header">
        <div>
          <p className="eyebrow">BIBLIOTECA DE MOVIMIENTO</p>
          <h2>Catálogo de ejercicios</h2>
          <p>Consulta guías técnicas y adapta cada movimiento a tu nivel.</p>
        </div>
        <div className="catalog-search">
          <span className="search-icon">⌕</span>
          <input
            type="search"
            placeholder="Buscar ejercicio o equipamiento..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Buscar ejercicios"
          />
          {canManage && <button className="primary-button" onClick={() => setCreating(true)}>+ Agregar ejercicio</button>}
        </div>
      </div>

      <div className="filter-chips">
        {GROUPS.map((group) => (
          <button
            key={group}
            className={`chip-btn ${selectedMuscle === group ? 'active' : ''}`}
            onClick={() => setSelectedMuscle(group)}
          >
            {group === 'todos' ? 'Todos' : group}
          </button>
        ))}
      </div>

      <div className="difficulty-filters">
        <span className="diff-label">Nivel</span>
        {['todos', 'principiante', 'intermedio', 'avanzado'].map((diff) => (
          <button
            key={diff}
            className={`diff-btn ${selectedDifficulty === diff ? 'active' : ''}`}
            onClick={() => setSelectedDifficulty(diff)}
          >
            {diff.charAt(0).toUpperCase() + diff.slice(1)}
          </button>
        ))}
      </div>

      {error && <div className="inline-error" role="alert">{error}</div>}
      {loading ? (
        <div className="catalog-loading">
          <div className="spinner"></div>
          <p>Cargando ejercicios...</p>
        </div>
      ) : filteredExercises.length === 0 ? (
        <div className="catalog-empty">
          <span className="empty-icon">◇</span>
          <h3>No se encontraron ejercicios</h3>
          <p>Intenta con otro filtro de búsqueda o grupo muscular.</p>
        </div>
      ) : (
        <div className="exercises-grid">
          {filteredExercises.map((ex) => (
            <div key={ex._id} className="exercise-card">
              <div className="exercise-image-wrapper">
                <img
                  src={ex.imageUrl || ex.imagenUrl || getExerciseFallbackImage(ex)}
                  alt={`${ex.nombre} — ${ex.grupoMuscular}`}
                  loading="lazy"
                  decoding="async"
                  onError={(event) => handleExerciseImageError(event, ex)}
                />
              </div>
              <div className="exercise-content">
                <div className="exercise-tags">
                  <span className="badge-muscle">{ex.grupoMuscular}</span>
                  <span className={`badge-difficulty badge-${ex.dificultad}`}>{ex.dificultad}</span>
                </div>
                <h3>{ex.nombre}</h3>
                <p className="exercise-desc">{ex.descripcion}</p>
                <small>Equipamiento · {ex.equipamiento || 'Peso corporal'}</small>
                <div className="exercise-actions">
                  <button className="secondary-button" onClick={() => setSelectedExercise(ex)}>Ver técnica</button>
                  <button className="ask-bro-btn" onClick={() => onAskGymbro(`¿Cuál es la técnica correcta y errores comunes al hacer ${ex.nombre}?`)}>
                    Preguntar a GymBro
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {creating && (
        <div className="dialog-backdrop" onClick={() => setCreating(false)}>
          <form className="feature-dialog exercise-form" onSubmit={submitExercise} onClick={(event) => event.stopPropagation()}>
            <button type="button" className="dialog-close" onClick={() => setCreating(false)} aria-label="Cerrar">×</button>
            <p className="eyebrow">CONTRIBUYE AL CATÁLOGO</p><h3>Agregar ejercicio</h3>
            <label>Nombre<input required maxLength={100} value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} /></label>
            <div className="form-grid">
              <label>Grupo muscular<select value={form.grupoMuscular} onChange={(e) => setForm({ ...form, grupoMuscular: e.target.value })}>{GROUPS.slice(1).map((group) => <option key={group}>{group}</option>)}</select></label>
              <label>Dificultad<select value={form.dificultad} onChange={(e) => setForm({ ...form, dificultad: e.target.value })}>{['principiante', 'intermedio', 'avanzado'].map((level) => <option key={level}>{level}</option>)}</select></label>
            </div>
            <label>Equipamiento<input maxLength={150} value={form.equipamiento} onChange={(e) => setForm({ ...form, equipamiento: e.target.value })} /></label>
            <label>Descripción<textarea required maxLength={500} value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} /></label>
            <label>URL HTTPS de imagen (opcional)<input type="url" pattern="https://.*" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} /></label>
            <label>Pasos (uno por línea)<textarea required value={form.instruccionesPasoAPaso} onChange={(e) => setForm({ ...form, instruccionesPasoAPaso: e.target.value })} /></label>
            <label>Errores comunes (uno por línea)<textarea value={form.erroresComunes} onChange={(e) => setForm({ ...form, erroresComunes: e.target.value })} /></label>
            <label>URL HTTPS de guía o video<input type="url" required pattern="https://.*" value={form.videoUrl} onChange={(e) => setForm({ ...form, videoUrl: e.target.value })} /></label>
            <button className="primary-button" type="submit">Guardar ejercicio</button>
          </form>
        </div>
      )}
      {selectedExercise && (
        <div className="dialog-backdrop" onClick={() => setSelectedExercise(null)}>
          <section className="feature-dialog exercise-detail" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
            <button type="button" className="dialog-close" onClick={() => setSelectedExercise(null)} aria-label="Cerrar">×</button>
            <div className="exercise-image-wrapper exercise-detail-image">
              <img
                src={selectedExercise.imageUrl || selectedExercise.imagenUrl || getExerciseFallbackImage(selectedExercise)}
                alt={`${selectedExercise.nombre} — ${selectedExercise.grupoMuscular}`}
                loading="lazy"
                decoding="async"
                onError={(event) => handleExerciseImageError(event, selectedExercise)}
              />
            </div>
            <p className="eyebrow">{selectedExercise.grupoMuscular} · {selectedExercise.dificultad}</p>
            <h3>{selectedExercise.nombre}</h3>
            <p>{selectedExercise.descripcion}</p>
            <p><strong>Equipamiento:</strong> {selectedExercise.equipamiento}</p>
            {getEmbedUrl(selectedExercise.videoUrl) ? (
              <div className="video-frame"><iframe src={getEmbedUrl(selectedExercise.videoUrl)} title={`Video demostrativo de ${selectedExercise.nombre}`} allowFullScreen loading="lazy" /></div>
            ) : selectedExercise.videoUrl ? (
              <a className="secondary-button video-link" href={selectedExercise.videoUrl} target="_blank" rel="noreferrer">▶ Abrir guía visual / video</a>
            ) : <p className="muted-copy">No hay video disponible; sigue los pasos técnicos de la guía.</p>}
            <h4>Pasos de ejecución</h4>
            <ol>{(selectedExercise.instruccionesPasoAPaso || []).map((step, index) => <li key={`${index}-${step}`}>{step}</li>)}</ol>
            <h4>Errores comunes</h4>
            {(selectedExercise.erroresComunes || []).length ? <ul>{selectedExercise.erroresComunes.map((item) => <li key={item}>{item}</li>)}</ul> : <p>Prioriza un rango cómodo y una ejecución controlada.</p>}
            <button className="primary-button" onClick={() => { onAskGymbro(`¿Cómo puedo mejorar la técnica de ${selectedExercise.nombre}?`); setSelectedExercise(null); }}>Preguntar técnica a GymBro</button>
          </section>
        </div>
      )}
    </div>
  );
}

export default ExerciseCatalog;
