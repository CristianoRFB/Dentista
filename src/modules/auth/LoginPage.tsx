import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthProvider';
import { demoModeEnabled } from './AuthRoutes';
import { clinicLoginTarget, friendlyAuthError, safeLoginTarget } from './loginPresentation';
import { workflowLabEnabled } from '../lab/labAvailability';
import './login.css';

export function LoginPage() {
  const { user, loading, signIn, signOutUser } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const errorRef = useRef<HTMLParagraphElement>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [error, setError] = useState('');
  const [clinic, setClinic] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const from = safeLoginTarget((location.state as { from?: { pathname?: unknown } } | null)?.from?.pathname);

  useEffect(() => { if (error) errorRef.current?.focus(); }, [error]);
  if (!loading && user && from) return <Navigate to={from} replace />;
  if (!loading && demoModeEnabled()) return <Navigate to="/demo-clinica/app" replace />;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (submitting || loading) return;
    setError('');
    setSubmitting(true);
    try {
      await signIn(email, password);
      if (from) navigate(from, { replace: true });
      setPassword('');
      setPasswordVisible(false);
    } catch (cause) {
      setError(friendlyAuthError(cause));
    } finally {
      setSubmitting(false);
    }
  }

  function openClinic(event: FormEvent) {
    event.preventDefault();
    const target = clinicLoginTarget(clinic);
    if (target) navigate(target);
    else setError('Use o código da clínica com letras, números e hífens, sem colar o endereço inteiro.');
  }

  return <main className="of-auth">
    <header className="of-auth-nav">
      <Link className="of-auth-brand" to="/"><span aria-hidden="true">O</span> OdontoFlow</Link>
      <Link to="/">Voltar ao site</Link>
    </header>
    <div className="of-auth-layout">
      <section className="of-auth-guide" aria-label="Área da equipe">
        <span>01 / ÁREA DA EQUIPE</span>
        <h2>Da agenda ao<br/><em>atendimento.</em></h2>
        <p>Abra a agenda do dia e encontre os pacientes e prontuários da sua clínica em um só lugar.</p>
        <ul><li>Agenda de hoje</li><li>Diretório de pacientes</li><li>Prontuário e histórico</li></ul>
      </section>
      <section className="of-auth-card" aria-labelledby="login-title">
        <span>ACESSO À CLÍNICA</span>
        <h1 id="login-title">{user ? 'Qual é a sua clínica?' : 'Entre na sua conta'}</h1>
        <p>{user ? 'Sua sessão está ativa. Informe o código da clínica para validar seu acesso.' : 'Use o e-mail cadastrado pela administração da sua clínica.'}</p>
        {loading ? <p role="status">Verificando sua sessão…</p> : user ?
          <>
            <form onSubmit={openClinic}>
              <label htmlFor="of-auth-clinic">Código da clínica</label>
              <input id="of-auth-clinic" required maxLength={80} autoCapitalize="none" autoComplete="off" aria-describedby="of-auth-clinic-help" value={clinic} onChange={event => { setClinic(event.target.value); setError(''); }} />
              <small id="of-auth-clinic-help">Ex.: no endereço /clinica-azul, o código é clinica-azul.</small>
              {error && <p className="of-auth-error" ref={errorRef} tabIndex={-1} role="alert">{error}</p>}
              <button className="of-auth-submit" type="submit">Abrir minha clínica</button>
            </form>
            <div className="of-auth-session-links"><Link to="/platform">Painel da plataforma</Link><button type="button" onClick={async () => { try { await signOutUser(); setClinic(''); setError(''); } catch { setError('Não foi possível encerrar sua sessão. Tente novamente.'); } }}>Sair da conta</button></div>
          </> :
        <form onSubmit={onSubmit} aria-busy={submitting}>
          <label htmlFor="of-auth-email">E-mail</label>
          <input id="of-auth-email" required autoComplete="username" type="email" value={email} onChange={event => setEmail(event.target.value)} />
          <label htmlFor="of-auth-password">Senha</label>
          <div className="of-auth-password">
            <input id="of-auth-password" required autoComplete="current-password" type={passwordVisible ? 'text' : 'password'} value={password} onChange={event => setPassword(event.target.value)} />
            <button type="button" aria-controls="of-auth-password" aria-pressed={passwordVisible} onClick={() => setPasswordVisible(value => !value)}>Mostrar senha</button>
          </div>
          {error && <p className="of-auth-error" ref={errorRef} tabIndex={-1} role="alert">{error}</p>}
          <button className="of-auth-submit" disabled={submitting} type="submit">{submitting ? 'Entrando…' : 'Entrar'}</button>
        </form>}
        <p className="of-auth-support">Sem acesso? Peça à administração da clínica para conferir seu cadastro.</p>
        {workflowLabEnabled && <Link className="of-auth-lab" to="/laboratorio">Experimentar com dados fictícios →</Link>}
      </section>
    </div>
  </main>;
}
