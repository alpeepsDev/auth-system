import { useState } from 'react';
import { Mail, Lock, AlertCircle, Loader } from 'lucide-react';
import { authApi } from '../api/auth';

export default function AuthForm({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (isLogin) {
        const data = await authApi.login(email, password);
        onLogin(data.user);
      } else {
        await authApi.register(email, password);
        // Auto login after registration
        const data = await authApi.login(email, password);
        onLogin(data.user);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <h1>{isLogin ? 'Welcome Back' : 'Create Account'}</h1>
      <p className="subtitle">
        {isLogin ? 'Enter your credentials to access your account.' : 'Sign up to get started with our platform.'}
      </p>

      {error && (
        <div className="error-message">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="input-group">
          <label htmlFor="email">Email Address</label>
          <div className="input-wrapper">
            <Mail />
            <input
              id="email"
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              required
            />
          </div>
        </div>

        <div className="input-group">
          <label htmlFor="password">Password</label>
          <div className="input-wrapper">
            <Lock />
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>
        </div>

        <button type="submit" className="primary" disabled={isLoading}>
          {isLoading ? <Loader className="animate-spin" size={20} /> : (isLogin ? 'Sign In' : 'Sign Up')}
        </button>
      </form>

      <div className="toggle-mode">
        {isLogin ? "Don't have an account?" : "Already have an account?"}
        <span onClick={() => { setIsLogin(!isLogin); setError(''); }}>
          {isLogin ? 'Sign up' : 'Log in'}
        </span>
      </div>
    </div>
  );
}
