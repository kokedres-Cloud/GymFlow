import { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import './ProgressTracker.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const EMPTY_FORM = { fecha: new Date().toISOString().slice(0, 10), rutina: '', ejercicioNombre: '', pesoMaximoKg: '', repeticiones: '', rpe: '', notas: '' };

function ProgressTracker({ user, onOpenAuth, onNotify }) {
  const [calendar] = useState(() => {
    const today = new Date();
    const dateKeys = Array.from({ length: 366 }, (_, offset) => {
      const date = new Date(today);
      date.setUTCDate(date.getUTCDate() - offset);
      return date.toISOString().slice(0, 10);
    });
    return { month: today.toISOString().slice(0, 7), dateKeys };
  });
  const [logs, setLogs] = useState([]);
  const [routines, setRoutines] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('gymflow_token');

  const loadProgress = useCallback(async () => {
    if (!token) return;
    try {
      const [progressResponse, routinesResponse] = await Promise.all([
        axios.get(`${API_URL}/api/progress`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${API_URL}/api/routines`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      setLogs(progressResponse.data.logs || []);
      setRoutines(routinesResponse.data.routines || []);
    } catch (error) {
      onNotify(error.response?.data?.error || 'No se pudo cargar tu progreso.');
    } finally {
      setLoading(false);
    }
  }, [token, onNotify]);

  useEffect(() => {
    if (!token) return undefined;
    let active = true;
    Promise.all([
      axios.get(`${API_URL}/api/progress`, { headers: { Authorization: `Bearer ${token}` } }),
      axios.get(`${API_URL}/api/routines`, { headers: { Authorization: `Bearer ${token}` } }),
    ])
      .then(([progressResponse, routinesResponse]) => {
        if (!active) return;
        setLogs(progressResponse.data.logs || []);
        setRoutines(routinesResponse.data.routines || []);
      })
      .catch((error) => {
        if (active) onNotify(error.response?.data?.error || 'No se pudo cargar tu progreso.');
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token, onNotify]);

  const monthLogs = useMemo(() => {
    return logs.filter((log) => String(log.fecha).slice(0, 7) === calendar.month);
  }, [calendar.month, logs]);

  const activeStreak = useMemo(() => {
    const trainingDays = new Set(logs.map((log) => String(log.fecha).slice(0, 10)));
    let start = calendar.dateKeys.findIndex((date, index) => index < 2 && trainingDays.has(date));
    if (start < 0) return 0;
    let days = 0;
    while (start < calendar.dateKeys.length && trainingDays.has(calendar.dateKeys[start])) {
      days += 1;
      start += 1;
    }
    return days;
  }, [calendar.dateKeys, logs]);

  const strongestLog = useMemo(
    () => logs.reduce((best, log) => (Number(log.pesoMaximoKg) > Number(best?.pesoMaximoKg || 0) ? log : best), null),
    [logs]
  );

  const chartLogs = useMemo(() => [...logs]
    .filter((log) => Number(log.pesoMaximoKg) > 0)
    .slice(0, 8)
    .reverse(), [logs]);
  const maxWeight = Math.max(1, ...chartLogs.map((log) => Number(log.pesoMaximoKg)));

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.rutina && !form.ejercicioNombre.trim()) {
      onNotify('Selecciona una rutina o escribe el ejercicio realizado.');
      return;
    }
    try {
      await axios.post(`${API_URL}/api/progress`, {
        ...form,
        fecha: new Date(`${form.fecha}T12:00:00`).toISOString(),
        rutina: form.rutina || undefined,
        pesoMaximoKg: form.pesoMaximoKg === '' ? undefined : Number(form.pesoMaximoKg),
        repeticiones: form.repeticiones === '' ? undefined : Number(form.repeticiones),
        rpe: form.rpe === '' ? undefined : Number(form.rpe),
      }, { headers: { Authorization: `Bearer ${token}` } });
      setForm({ ...EMPTY_FORM, fecha: new Date().toISOString().slice(0, 10) });
      onNotify('Progreso registrado.');
      await loadProgress();
    } catch (error) {
      onNotify(error.response?.data?.error || 'No se pudo guardar el registro.');
    }
  };

  const deleteLog = async (id) => {
    try {
      await axios.delete(`${API_URL}/api/progress/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setLogs((current) => current.filter((log) => log._id !== id));
      onNotify('Registro eliminado.');
    } catch (error) {
      onNotify(error.response?.data?.error || 'No se pudo eliminar el registro.');
    }
  };

  if (!user || !token) {
    return (
      <section className="progress-container access-prompt">
        <p className="eyebrow">SEGUIMIENTO PERSONAL</p>
        <h2>Tu progreso, a tu ritmo</h2>
        <p>Inicia sesión para registrar sesiones y revisar tus métricas personales.</p>
        <button className="primary-button" onClick={onOpenAuth}>Iniciar sesión</button>
      </section>
    );
  }

  return (
    <section className="progress-container">
      <header className="section-heading">
        <div><p className="eyebrow">CONSTANCIA SOBRE PERFECCIÓN</p><h2>Mi progreso</h2><p>Un registro simple de tu entrenamiento y evolución.</p></div>
      </header>
      <div className="metric-grid">
        <article className="metric-card"><span>Entrenamientos este mes</span><strong>{monthLogs.length}</strong><small>sesiones registradas</small></article>
        <article className="metric-card"><span>Racha activa</span><strong>{activeStreak} <small>días</small></strong><small>con actividad reciente</small></article>
        <article className="metric-card"><span>Mayor carga registrada</span><strong>{strongestLog?.pesoMaximoKg || '—'}{strongestLog?.pesoMaximoKg ? ' kg' : ''}</strong><small>{strongestLog?.ejercicio?.nombre || strongestLog?.ejercicioNombre || 'aún sin registros'}</small></article>
      </div>
      <div className="progress-layout">
        <form className="progress-form panel-card" onSubmit={handleSubmit}>
          <h3>Registrar entrenamiento</h3>
          <label>Rutina<select value={form.rutina} onChange={(e) => setForm({ ...form, rutina: e.target.value })}><option value="">Sin rutina / ejercicio libre</option>{routines.map((routine) => <option key={routine._id} value={routine._id}>{routine.nombre}</option>)}</select></label>
          <label>Ejercicio realizado<input value={form.ejercicioNombre} onChange={(e) => setForm({ ...form, ejercicioNombre: e.target.value })} maxLength={100} placeholder="Ej. Press de banca" /></label>
          <div className="form-grid">
            <label>Fecha<input type="date" required value={form.fecha} onChange={(e) => setForm({ ...form, fecha: e.target.value })} /></label>
            <label>Peso máximo (kg)<input type="number" min="0" max="1000" step="0.5" value={form.pesoMaximoKg} onChange={(e) => setForm({ ...form, pesoMaximoKg: e.target.value })} /></label>
            <label>Repeticiones<input type="number" min="0" max="1000" value={form.repeticiones} onChange={(e) => setForm({ ...form, repeticiones: e.target.value })} /></label>
            <label>Esfuerzo (RPE 1-10)<input type="number" min="1" max="10" value={form.rpe} onChange={(e) => setForm({ ...form, rpe: e.target.value })} /></label>
          </div>
          <label>Notas<textarea maxLength={1000} value={form.notas} onChange={(e) => setForm({ ...form, notas: e.target.value })} placeholder="¿Cómo te sentiste?" /></label>
          <button type="submit" className="primary-button">Guardar sesión</button>
        </form>
        <section className="panel-card chart-panel">
          <h3>Evolución de carga</h3>
          {chartLogs.length ? (
            <div className="weight-chart" aria-label="Comparativa de peso registrado">
              {chartLogs.map((log) => (
                <div className="chart-column" key={log._id}>
                  <strong>{log.pesoMaximoKg} kg</strong>
                  <div className="chart-bar" style={{ height: `${Math.max(8, (Number(log.pesoMaximoKg) / maxWeight) * 100)}%` }} />
                  <small>{new Date(log.fecha).toLocaleDateString('es-CL', { day: '2-digit', month: 'short' })}</small>
                  <span>{log.ejercicio?.nombre || log.ejercicioNombre || log.rutina?.nombre || 'Sesión'}</span>
                </div>
              ))}
            </div>
          ) : <p className="empty-copy">Registra cargas para visualizar tu evolución.</p>}
        </section>
      </div>
      <section className="panel-card history-panel">
        <h3>Historial de sesiones</h3>
        {loading ? <p>Cargando registros…</p> : logs.length === 0 ? <p className="empty-copy">Aún no tienes sesiones registradas.</p> : (
          <div className="log-list">
            {logs.map((log) => (
              <article className="log-row" key={log._id}>
                <div><strong>{log.ejercicio?.nombre || log.ejercicioNombre || log.rutina?.nombre || 'Entrenamiento'}</strong><span>{new Date(log.fecha).toLocaleDateString('es-CL')} {log.repeticiones ? `· ${log.repeticiones} reps` : ''} {log.rpe ? `· RPE ${log.rpe}` : ''}</span>{log.notas && <small>{log.notas}</small>}</div>
                <strong>{log.pesoMaximoKg ? `${log.pesoMaximoKg} kg` : '—'}</strong>
                <button className="delete-log" onClick={() => deleteLog(log._id)} aria-label="Eliminar registro">×</button>
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}

export default ProgressTracker;
