import React, { useMemo, useState } from 'react';
import axios from 'axios';
import './AuthModal.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function AuthModal({ isOpen, onClose, onAuthSuccess }) {
  const [isRegister, setIsRegister] = useState(false);
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rol, setRol] = useState('gymUser');
  const [aceptaPrivacidad, setAceptaPrivacidad] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const emailIsValid = useMemo(() => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), [email]);
  const passwordIsValid = password.length >= 8;

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (isRegister && !emailIsValid) return setError('Ingresa un correo válido.');
    if (!passwordIsValid) return setError('La contraseña debe tener al menos 8 caracteres.');
    if (isRegister && !aceptaPrivacidad) return setError('Debes aceptar la política de privacidad.');
    setLoading(true);

    try {
      const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
      const payload = isRegister
        ? { nombre: nombre.trim(), email: email.trim(), password, rol, aceptaPrivacidad }
        : { email: email.trim(), password };
      const res = await axios.post(`${API_URL}${endpoint}`, payload);
      localStorage.setItem('gymflow_token', res.data.token);
      localStorage.setItem('gymflow_user', JSON.stringify(res.data.user));
      onAuthSuccess(res.data.user);
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'No pudimos conectar con el servidor. Inténtalo nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setIsRegister(!isRegister);
    setError('');
  };
  const closeModal = () => {
    setPrivacyOpen(false);
    onClose();
  };

  return (
    <div className="auth-overlay" onClick={closeModal}>
      <div className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="auth-close-btn" onClick={closeModal} aria-label="Cerrar">✕</button>
        
        <div className="auth-header">
          <div className="auth-icon">{isRegister ? '✦' : '↗'}</div>
          <h2 id="auth-title">{isRegister ? 'Crear cuenta GymFlow' : 'Iniciar sesión'}</h2>
          <p>{isRegister ? 'Únete y organiza tus rutinas y progresos' : 'Accede a tus rutinas y asesoría de GymBro'}</p>
        </div>

        {error && <div className="auth-error-banner" role="alert">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          {isRegister && (
            <div className="auth-group">
              <label htmlFor="auth-name">Nombre completo</label>
              <input
                id="auth-name"
                type="text"
                placeholder="Ej. Juan Pérez"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                maxLength={50}
                minLength={2}
                required
              />
              <label htmlFor="auth-role">Perfil solicitado</label>
              <select id="auth-role" value={rol} onChange={(e) => setRol(e.target.value)}>
                <option value="gymUser">Usuario de Gimnasio</option>
                <option value="entrenador">Entrenador Personal</option>
                <option value="gymEspacio">Representante GymEspacio</option>
              </select>
              <small className="field-hint">Los perfiles profesionales requieren verificación antes de habilitar herramientas de gestión.</small>
            </div>
          )}

          <div className="auth-group">
            <label htmlFor="auth-email">Correo electrónico</label>
            <input
              id="auth-email"
              type="email"
              placeholder="tu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              maxLength={254}
              required
            />
            {isRegister && email.length > 0 && !emailIsValid && <small className="field-hint">Revisa el formato del correo.</small>}
          </div>

          <div className="auth-group">
            <label htmlFor="auth-password">Contraseña (mínimo 8 caracteres)</label>
            <input
              id="auth-password"
              type="password"
              placeholder="8 caracteres o más"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              minLength={8}
              required
            />
            {password.length > 0 && !passwordIsValid && <small className="field-hint">Usa al menos 8 caracteres.</small>}
          </div>

          {isRegister && (
            <label className="privacy-consent">
              <input type="checkbox" required checked={aceptaPrivacidad} onChange={(e) => setAceptaPrivacidad(e.target.checked)} />
              <span>Acepto la Política de Privacidad y Uso Responsable de Datos.{' '}
                <button type="button" className="auth-link-btn" onClick={() => setPrivacyOpen(true)}>Leer política</button>
              </span>
            </label>
          )}
          <button type="submit" className="auth-submit-btn" disabled={loading}>
            {loading ? 'Procesando...' : isRegister ? 'Registrarme' : 'Entrar'}
          </button>
        </form>

        <div className="auth-footer">
          {isRegister ? (
            <p>
              ¿Ya tienes cuenta?{' '}
              <button type="button" className="auth-link-btn" onClick={switchMode}>
                Inicia sesión aquí
              </button>
            </p>
          ) : (
            <p>
              ¿Aún no tienes cuenta?{' '}
              <button type="button" className="auth-link-btn" onClick={switchMode}>
                Regístrate gratis
              </button>
            </p>
          )}
        </div>
      </div>
      {privacyOpen && (
        <div className="privacy-overlay" role="presentation" onClick={(event) => { event.stopPropagation(); setPrivacyOpen(false); }}>
          <section className="privacy-dialog" role="dialog" aria-modal="true" aria-labelledby="privacy-title" onClick={(e) => e.stopPropagation()}>
            <h3 id="privacy-title">Privacidad y uso responsable</h3>
            <p>GymFlow protege las contraseñas mediante hash criptográfico bcrypt; no se guardan en texto legible. Tus datos de cuenta y entrenamiento se usan para ofrecer las funciones que solicitas y no se venden ni se comparten con terceros para publicidad.</p>
            <p>Las consultas que envías a GymBro pueden procesarse mediante proveedores de IA (DeepSeek, OpenAI y Google Gemini) para generar respuestas. No incluyas información sensible o datos de salud identificables. La orientación de IA es general y no sustituye una evaluación profesional.</p>
            <p>El diseño de GymFlow considera como referencia las leyes chilenas N.º 21.459 y N.º 19.628. Este aviso no constituye asesoría jurídica ni certificación de cumplimiento. Puedes cerrar sesión cuando quieras; para solicitudes sobre tus datos, contacta al administrador del servicio.</p>
            <button type="button" className="auth-submit-btn" onClick={() => setPrivacyOpen(false)}>Entendido</button>
          </section>
        </div>
      )}
    </div>
  );
}

export default AuthModal;

