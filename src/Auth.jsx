
import React, { useEffect, useState } from 'react';
import { supabase } from '../utils/supabase';
import App from './App';

export function AuthGate() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data, error }) => {
      if (error) console.error(error);
      setSession(data?.session ?? null);
      setLoading(false);
    });

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return <div style={{ padding: 40 }}>Ładowanie...</div>;
  }

  if (!session) {
    return <AuthPage />;
  }

  return (
    <>
      <div style={{
        padding: '10px 24px',
        display: 'flex',
        justifyContent: 'flex-end',
        gap: 15,
        background: '#171725',
        color: 'white'
      }}>
        <span>{session.user.email}</span>
        <button onClick={() => supabase.auth.signOut()}>
          Wyloguj się
        </button>
      </div>
      <App />
    </>
  );
}

function AuthPage() {
  const [register, setRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage('');
    setBusy(true);

    try {
      if (register) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin
          }
        });

        if (error) throw error;

        if (data.session) {
          setMessage('Konto utworzone! Możesz rozpocząć naukę.');
        } else {
          setMessage('Konto utworzone! Sprawdź pocztę i potwierdź adres e-mail.');
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (error) throw error;
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'grid',
      placeItems: 'center',
      background: '#10101c',
      color: 'white',
      fontFamily: 'Arial, sans-serif',
      padding: 20
    }}>
      <form onSubmit={handleSubmit} style={{
        width: '100%',
        maxWidth: 400,
        boxSizing: 'border-box',
        padding: 35,
        borderRadius: 20,
        background: '#1d1d2d',
        display: 'flex',
        flexDirection: 'column',
        gap: 18
      }}>
        <h1 style={{ margin: 0, textAlign: 'center' }}>
          omni<span style={{ color: '#a78bfa' }}>edu</span>
        </h1>

        <h2 style={{ textAlign: 'center' }}>
          {register ? 'Utwórz konto' : 'Witaj ponownie!'}
        </h2>

        <p style={{ textAlign: 'center', color: '#aaa' }}>
          {register
            ? 'Zarejestruj się i rozpocznij naukę.'
            : 'Zaloguj się, aby kontynuować naukę.'}
        </p>

        <input
          type="email"
          placeholder="Adres e-mail"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
          style={inputStyle}
        />

        <input
          type="password"
          placeholder="Hasło (minimum 6 znaków)"
          value={password}
          onChange={e => setPassword(e.target.value)}
          minLength={6}
          required
          style={inputStyle}
        />

        {message && (
          <p style={{ color: '#c4b5fd', fontSize: 14 }}>
            {message}
          </p>
        )}

        <button disabled={busy} type="submit" style={buttonStyle}>
          {busy
            ? 'Proszę czekać...'
            : register ? 'Zarejestruj się' : 'Zaloguj się'}
        </button>

        <button
          type="button"
          onClick={() => {
            setRegister(!register);
            setMessage('');
          }}
          style={{
            background: 'transparent',
            color: '#c4b5fd',
            border: 'none',
            cursor: 'pointer',
            padding: 10
          }}
        >
          {register
            ? 'Masz już konto? Zaloguj się'
            : 'Nie masz konta? Zarejestruj się za darmo'}
        </button>
      </form>
    </div>
  );
}

const inputStyle = {
  padding: 14,
  borderRadius: 9,
  border: '1px solid #44445a',
  background: '#29293b',
  color: 'white',
  fontSize: 15,
  boxSizing: 'border-box',
  width: '100%'
};

const buttonStyle = {
  padding: 15,
  borderRadius: 9,
  border: 'none',
  background: '#8b5cf6',
  color: 'white',
  fontWeight: 'bold',
  fontSize: 15,
  cursor: 'pointer'
};
