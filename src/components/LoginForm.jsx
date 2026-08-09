import { useState } from 'react';
import { Eye, EyeOff, LockKeyhole, UserRound } from "lucide-react";
import { Link } from 'react-router-dom';

export default function LoginForm({ onLogin }) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <section className="login-panel">
      <div className="orb orb-top" aria-hidden="true" />
      <div className="orb orb-bottom" aria-hidden="true" />

      <div className="login-form-wrap">
        <Link className="back-link" to="/">← Back to home</Link>
        <h2>Welcome Back <span aria-hidden="true">👋</span></h2>
        <p className="login-subtitle">Log in to your account</p>

        <form onSubmit={(event) => { event.preventDefault(); onLogin('Demo login submitted.'); }}>
          <label htmlFor="username">Username</label>
          <div className="login-input">
            <UserRound size={25} strokeWidth={1.5} />
            <input id="username" type="email" placeholder="you@miit.edu.mm" autoComplete="email" required />
          </div>

          <label htmlFor="password">Password</label>
          <div className="login-input">
            <LockKeyhole size={25} strokeWidth={1.5} />
            <input id="password" type={showPassword ? 'text' : 'password'} placeholder="Enter your password" autoComplete="current-password" required />
            <button type="button" className="password-toggle" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
              {showPassword ? <EyeOff size={22} /> : <Eye size={22} />}
            </button>
          </div>

          <button className="login-submit" type="submit">Log In</button>
          <button className="guest-login" type="button" onClick={() => onLogin('You are browsing as a guest.', true)}>Login as a guest!</button>
        </form>
      </div>
    </section>
  );
}

