// FIX: Implemented the Login component which was previously a placeholder.
// This component provides a login form and handles user input, calling the authentication
// logic provided by the main App component.
import React, { useState } from 'react';
import type { User } from '../types';
import { NyumbaLogo } from './NyumbaLogo';
import { EyeIcon, EyeOffIcon } from './icons';

interface LoginProps {
  onLogin: (email: string, password: string) => User | null;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [view, setView] = useState<'login' | 'forgotPassword'>('login');
  const [resetEmail, setResetEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    const user = onLogin(email, password);
    if (!user) {
      setError('Invalid email or password. Please try again.');
    }
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage(`If an account exists for ${resetEmail}, a password reset link has been sent.`);
    setResetEmail('');
    setView('login');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="glass-effect rounded-xl shadow-2xl p-8 space-y-8">
          <div className="text-center">
            <div className="flex items-center justify-center mb-4">
                <NyumbaLogo className="h-12 w-12 text-accent" />
                <h1 className="text-4xl font-display font-bold text-text-primary ml-4 tracking-wider">Nyumba</h1>
            </div>
            <p className="text-text-secondary">
              {view === 'login' ? 'Property Management, Simplified.' : 'Reset Your Password'}
            </p>
          </div>

          {view === 'login' ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-text-secondary">Email</label>
                <input 
                  type="email" 
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full bg-secondary border-border-color text-text-primary rounded-md p-3 focus:ring-accent focus:border-accent" 
                  required 
                  placeholder="admin@nyumba.com or tenant email"
                  autoComplete="email"
                />
              </div>
              <div>
                <div className="flex justify-between items-baseline">
                  <label htmlFor="password" className="block text-sm font-medium text-text-secondary">Password</label>
                  <button type="button" onClick={() => { setError(''); setMessage(''); setView('forgotPassword'); }} className="text-sm text-accent hover:text-accent-hover font-medium">Forgot Password?</button>
                </div>
                <div className="relative mt-1">
                  <input 
                    type={showPassword ? 'text' : 'password'} 
                    id="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-secondary border-border-color text-text-primary rounded-md p-3 pr-10 focus:ring-accent focus:border-accent" 
                    required
                    placeholder="••••••••"
                    autoComplete="current-password"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 flex items-center pr-3 text-text-secondary hover:text-text-primary">
                    {showPassword ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              {error && <p className="text-sm text-status-red text-center">{error}</p>}
              {message && <p className="text-sm text-status-green text-center">{message}</p>}

              <div>
                <button type="submit" className="w-full bg-accent text-primary font-semibold py-3 px-4 rounded-lg hover:bg-accent-hover transition-colors shadow-lg shadow-accent/20">
                  Sign In
                </button>
              </div>
              <div className="text-xs text-center text-text-secondary pt-4">
                  <p><strong>Admin:</strong> admin@nyumba.com / admin123</p>
                  <p><strong>Tenant:</strong> alice@example.com / tenant123</p>
              </div>
            </form>
          ) : (
            <form onSubmit={handleResetSubmit} className="space-y-6">
              <p className="text-sm text-center text-text-secondary">Enter your email address and we will send you a link to reset your password.</p>
              <div>
                <label htmlFor="reset-email" className="block text-sm font-medium text-text-secondary">Email</label>
                <input 
                  type="email" 
                  id="reset-email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  className="mt-1 w-full bg-secondary border-border-color text-text-primary rounded-md p-3 focus:ring-accent focus:border-accent" 
                  required 
                  placeholder="your.email@example.com"
                  autoComplete="email"
                />
              </div>

              <div>
                <button type="submit" className="w-full bg-accent text-primary font-semibold py-3 px-4 rounded-lg hover:bg-accent-hover transition-colors shadow-lg shadow-accent/20">
                  Send Reset Link
                </button>
              </div>

              <div className="text-center">
                <button type="button" onClick={() => { setError(''); setMessage(''); setView('login'); }} className="text-sm text-accent hover:text-accent-hover font-medium">
                  Back to Login
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;