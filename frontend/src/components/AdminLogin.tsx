import { useState } from 'react';
import { verifyAdmin } from '../api/client';

interface Props {
  onLogin: (username: string, password: string) => void;
  onLogout: () => void;
  isAdmin: boolean;
}

export default function AdminLogin({ onLogin, onLogout, isAdmin }: Props) {
  const [open, setOpen] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const ok = await verifyAdmin(username, password);
      if (ok) {
        onLogin(username, password);
        setOpen(false);
        setUsername('');
        setPassword('');
      } else {
        setError('Invalid credentials');
      }
    } catch {
      setError('Connection error');
    } finally {
      setLoading(false);
    }
  };

  if (isAdmin) {
    return (
      <button
        onClick={onLogout}
        style={{
          padding: '7px 16px',
          borderRadius: 6,
          border: '1px solid #fca5a5',
          background: '#fef2f2',
          color: '#b91c1c',
          cursor: 'pointer',
          fontSize: 14,
          fontWeight: 500,
        }}
      >
        Logout (admin)
      </button>
    );
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        style={{
          padding: '7px 16px',
          borderRadius: 6,
          border: '1px solid #a5b4fc',
          background: '#eef2ff',
          color: '#4338ca',
          cursor: 'pointer',
          fontSize: 14,
          fontWeight: 500,
        }}
      >
        Admin Login
      </button>

      {open && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
          }}
          onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <div
            style={{
              background: '#fff',
              borderRadius: 12,
              padding: 32,
              width: 340,
              boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
            }}
          >
            <h2 style={{ marginBottom: 20, fontSize: 18 }}>Admin Login</h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <label style={{ fontSize: 13, fontWeight: 500, color: '#475569' }}>Username</label>
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoFocus
                  style={inputStyle}
                  required
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <label style={{ fontSize: 13, fontWeight: 500, color: '#475569' }}>Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={inputStyle}
                  required
                />
              </div>
              {error && (
                <p style={{ color: '#dc2626', fontSize: 13 }}>{error}</p>
              )}
              <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                <button type="submit" disabled={loading} style={primaryBtn}>
                  {loading ? 'Checking…' : 'Login'}
                </button>
                <button
                  type="button"
                  onClick={() => { setOpen(false); setError(''); }}
                  style={secondaryBtn}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

const inputStyle: React.CSSProperties = {
  padding: '8px 10px',
  borderRadius: 6,
  border: '1px solid #cbd5e1',
  fontSize: 14,
  outline: 'none',
};

const primaryBtn: React.CSSProperties = {
  flex: 1,
  padding: '9px 0',
  borderRadius: 6,
  border: 'none',
  background: '#4f46e5',
  color: '#fff',
  fontWeight: 600,
  fontSize: 14,
  cursor: 'pointer',
};

const secondaryBtn: React.CSSProperties = {
  flex: 1,
  padding: '9px 0',
  borderRadius: 6,
  border: '1px solid #cbd5e1',
  background: '#f8fafc',
  color: '#334155',
  fontWeight: 500,
  fontSize: 14,
  cursor: 'pointer',
};
