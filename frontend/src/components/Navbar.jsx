import React from 'react';

function Navbar({ user, onLogout }) {
  return (
    <nav className="navbar">
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <img 
          src="https://www.scholastic.com/content/dam/enterprise/asset.jpg/scholastic-logo-red-bar-white-outline.svg" 
          alt="Scholastic Logo" 
          style={{ height: '28px', objectFit: 'contain' }} 
        />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '0.875rem', fontWeight: '600' }}>{user.name}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user.role}</div>
        </div>
        <button 
          onClick={onLogout} 
          style={{ 
            background: 'rgba(255, 255, 255, 0.2)', 
            color: 'white', 
            border: '1px solid rgba(255, 255, 255, 0.3)',
            padding: '0.5rem 1rem',
            borderRadius: '0.5rem',
            cursor: 'pointer',
            fontSize: '0.875rem',
            fontWeight: '600'
          }}
        >
          Sign Out
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
