import React from 'react';
import './Navbar.css';

function Navbar({ activeTab, setActiveTab, user, apiOnline, onOpenAuth, onLogout }) {
  const tabs = [
    { id: 'chat', icon: '✦', label: 'GymBro IA' },
    { id: 'exercises', icon: '▤', label: 'Catálogo de Ejercicios' },
    { id: 'routines', icon: '◷', label: 'Mis Rutinas' },
    { id: 'progress', icon: '↗', label: 'Mi Progreso' },
  ];
  return (
    <header className="gymflow-navbar">
      <div className="navbar-container">
        <button className="navbar-brand" onClick={() => setActiveTab('chat')}>
          <span className="brand-icon">⚡</span>
          <span className="brand-title">Gym<span className="brand-accent">Flow</span></span>
        </button>
        <nav className="navbar-nav" aria-label="Navegación principal">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`nav-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
              aria-current={activeTab === tab.id ? 'page' : undefined}
            >
              <span className="nav-icon">{tab.icon}</span><span>{tab.label}</span>
            </button>
          ))}
        </nav>
        <div className="navbar-user">
          {user ? (
            <div className="user-profile">
              <div className="user-avatar" title={user.email}>
                {user.nombre ? user.nombre.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="user-info">
                <span className="user-name">{user.nombre}</span>
                <span className="user-role">{user.rolSolicitado ? 'Perfil pendiente' : (user.rol || 'GymUser')}</span>
              </div>
              <button className="logout-btn" onClick={onLogout} title="Cerrar sesión">
                Salir
              </button>
            </div>
          ) : (
            <button className="login-btn" onClick={onOpenAuth}>Iniciar sesión</button>
          )}
        </div>
        <span className={`connection-status navbar-status ${apiOnline ? 'online' : ''}`}>
          <i /> {apiOnline ? 'API Online' : 'Conectando...'}
        </span>
      </div>
    </header>
  );
}

export default Navbar;

