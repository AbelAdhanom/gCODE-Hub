import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { register } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await register(formData);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="wave-bg" style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', paddingBottom: 40 }}>
      <div className="card" style={{ maxWidth: 420, padding: '48px 32px' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--purple-300)', marginBottom: 6, textAlign: 'center' }}>
          Admin Registration
        </h1>
        <p style={{ color: '#94a3b8', textAlign: 'center', marginBottom: 32, fontSize: '0.9rem' }}>
          Create a new admin account
        </p>

        {error && <div className="alert alert-error mb-20">{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="form-group">
            <label>Full Name</label>
            <input
              className="input"
              type="text"
              placeholder="Your name"
              value={formData.name}
              onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))}
              required
            />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              className="input"
              type="email"
              placeholder="admin@example.com"
              value={formData.email}
              onChange={(e) => setFormData(p => ({ ...p, email: e.target.value }))}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              className="input"
              type="password"
              placeholder="Enter password"
              value={formData.password}
              onChange={(e) => setFormData(p => ({ ...p, password: e.target.value }))}
              required
            />
          </div>

          <div className="form-group">
            <label>Confirm Password</label>
            <input
              className="input"
              type="password"
              placeholder="Confirm password"
              value={formData.confirmPassword}
              onChange={(e) => setFormData(p => ({ ...p, confirmPassword: e.target.value }))}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: 8 }}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 24, fontSize: '0.85rem', color: '#64748b' }}>
          <Link to="/login" style={{ color: '#8b5cf6', textDecoration: 'none' }}>Back to login</Link>
        </p>
      </div>
    </div>
  );
}
