import { useState, type FormEvent } from 'react';
import { demoAccounts, type DemoAccount, type OfficeAccount } from './demoAccounts';
// Rollenavnene på demoknappene hentes fra den felles tilgangsmodulen
import { ROLE_LABELS } from '../../../shared/roles';
import './login.css';
// Logoen «Dagen i felt», vist over «OneDev Kontor» på innloggingen
import logo from '../../assets/logo-svart-bakgrunn.svg';

export function LoginPage({ onLogin, onFailedLogin }: {
  onLogin: (account: OfficeAccount) => void;
  onFailedLogin: () => void;
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [invalid, setInvalid] = useState(false);

  // Sikkerhetssak 4: bare e-posten sjekkes mot demokontoene. Passordet sjekkes ikke i
  // prototypen, fordi det ellers måtte stå i klartekst i koden. Ekte innlogging krever en server.
  function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const account = demoAccounts.find(candidate => candidate.email === email.trim().toLowerCase());
    if (account) {
      onLogin({ name: account.name, role: account.role });
      return;
    }
    setInvalid(true);
    onFailedLogin(); // mislykket innlogging logges fortsatt i sikkerhetsloggen
  }

  // Demoknappene logger inn direkte som valgt demokonto (før fylte de inn passordet)
  function signInDemo(account: DemoAccount) {
    onLogin({ name: account.name, role: account.role });
  }

  return (
    <main className="login">
      <div className="login-content">
        <header className="login-copy">
          {/* Logoen «Dagen i felt» over navnet på innloggingssiden */}
          <img src={logo} alt="Dagen i felt" width={48} height={48} />
          <p className="login-brand">OneDev Kontor</p>
          <h1>Logg inn</h1>
        </header>
        <form className="login-form" onSubmit={signIn}>
          <div className="login-field">
            <label htmlFor="login-email">E-post</label>
            <input id="login-email" name="email" type="email" autoComplete="username"
              placeholder="navn@bedrift.no" value={email} required
              aria-invalid={invalid || undefined} aria-describedby={invalid ? 'login-error' : undefined}
              onChange={event => { setEmail(event.target.value); setInvalid(false); }} />
          </div>
          <div className="login-field">
            <label htmlFor="login-password">Passord</label>
            <div className="password-field">
              <input id="login-password" name="password" type={visible ? 'text' : 'password'}
                autoComplete="current-password" value={password}
                aria-invalid={invalid || undefined} aria-describedby={invalid ? 'login-error' : undefined}
                onChange={event => { setPassword(event.target.value); setInvalid(false); }} />
              <button type="button" className="password-toggle" onClick={() => setVisible(!visible)}
                aria-label={visible ? 'Skjul passord' : 'Vis passord'}>
                {visible ? 'Skjul' : 'Vis'}
              </button>
            </div>
          </div>
          {invalid && <p id="login-error" className="login-error" role="alert">Ukjent bruker. Bruk en av demokontoene.</p>}
          <button type="submit" className="button primary">Logg inn</button>
        </form>
        <footer className="login-demo">
          <small>Logg inn med demokonto</small>
          <div className="demo-account-buttons" role="group" aria-label="Demokontoer">
            {demoAccounts.map(account => (
              <button key={account.role} type="button" className="button" onClick={() => signInDemo(account)}>
                {ROLE_LABELS[account.role]}
              </button>
            ))}
          </div>
          {/* Tydelig for den som tester: passordet sjekkes ikke i demoen */}
          <small>Demo: passordet sjekkes ikke. Ekte innlogging krever en server.</small>
        </footer>
      </div>
    </main>
  );
}
