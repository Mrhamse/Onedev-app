import type { ReactNode } from 'react';
import { version } from '../../package.json';
import { Icon, Page } from '../components/ui';
import type { IconName } from '../components/ui';
import { USER } from '../data/jobs';
import { LANGS } from '../i18n/translations';
import { useApp } from '../state/AppContext';
import { usePreferences } from '../state/Preferences';

const officeEmail = 'kontor@onedev.example';

type RowTextProps = { icon: IconName; label: string; sub?: string; danger?: boolean };

function RowText({ icon, label, sub, danger }: RowTextProps) {
  return (
    <>
      <Icon name={icon} size={20} color={danger ? 'var(--er)' : 'var(--pr)'} />
      <span className="grow">
        <b className={danger ? 'danger' : undefined}>{label}</b>
        {sub && <small>{sub}</small>}
      </span>
    </>
  );
}

function Row({ onClick, done, ...text }: RowTextProps & { onClick?: () => void; done?: boolean }) {
  if (onClick) return (
    <button type="button" className="set-row" onClick={onClick}>
      <RowText {...text} />
      <Icon name="chev" size={18} color="var(--sub)" />
    </button>
  );
  return (
    <div className="set-row">
      <RowText {...text} />
      {done && <Icon name="check" size={18} color="var(--ok)" stroke={2.4} />}
    </div>
  );
}

function SwitchRow({ checked, onChange, ...text }: RowTextProps & { checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="set-row set-control">
      <RowText {...text} />
      <span className="setting-switch">
        <input type="checkbox" role="switch" aria-label={text.label} checked={checked} onChange={event => onChange(event.currentTarget.checked)} />
        <span className="switch-track" aria-hidden="true" />
      </span>
    </label>
  );
}

function SelectRow<Value extends string>({ icon, label, value, onChange, children }: {
  icon: IconName;
  label: string;
  value: Value;
  onChange: (value: Value) => void;
  children: ReactNode;
}) {
  return (
    <label className="set-row set-control set-select-row">
      <RowText icon={icon} label={label} />
      <span className="setting-select">
        <select value={value} onChange={event => onChange(event.currentTarget.value as Value)}>
          {children}
        </select>
        <Icon name="chev" size={16} />
      </span>
    </label>
  );
}

export function ProfileScreen() {
  const { t, lang, go, hasPasskey, logout, resetDemo, positionEnabled, setPositionEnabled } = useApp();
  const { preferences, update } = usePreferences();
  return (
    <Page nav="profile" className="grey">
      <div className="profile-head">
        <div className="avatar">{USER.initials}</div>
        <div><h2>{USER.fullName}</h2><small className="muted">{t('role')}</small></div>
      </div>

      <div className="section-head"><span>{t('settings')}</span></div>
      <div className="set-group">
        <Row icon="globe" label={t('language')} sub={LANGS.find(l => l.code === lang)?.name} onClick={() => go({ name: 'language', fromProfile: true })} />
        <SwitchRow icon="bell" label={t('settingsAlerts')} sub={t('settingsAlertsSub')} checked={preferences.jobAlerts} onChange={jobAlerts => update({ jobAlerts })} />
        <SelectRow icon="text" label={t('settingsTextSize')} value={preferences.textSize} onChange={textSize => update({ textSize })}>
          <option value="normal">{t('settingsTextNormal')}</option>
          <option value="large">{t('settingsTextLarge')}</option>
        </SelectRow>
        <SelectRow icon="moon" label={t('settingsDarkMode')} value={preferences.theme} onChange={theme => update({ theme })}>
          <option value="light">{t('settingsThemeOff')}</option>
          <option value="dark">{t('settingsThemeOn')}</option>
          <option value="system">{t('settingsThemeSystem')}</option>
        </SelectRow>
        <details className="set-install">
          <summary className="set-row">
            <RowText icon="install" label={t('settingsInstall')} />
            <Icon name="chev" size={18} color="var(--sub)" />
          </summary>
          <div className="install-help">
            <p><strong>iPhone (Safari)</strong><br />{t('settingsInstallIOS')}</p>
            <p><strong>Android (Chrome)</strong><br />{t('settingsInstallAndroid')}</p>
          </div>
        </details>
      </div>

      
      <div className="section-head"><span>{t('privacy')}</span></div>
      <div className="set-group">
        <SwitchRow icon="pin" label={t('positionFollows')} sub={t(positionEnabled ? 'positionFollowsSub' : 'settingsPositionOff')} checked={positionEnabled} onChange={setPositionEnabled} />
        <Row icon="eye" label={t('officeSees')} sub={t('officeSeesSub')} onClick={() => go({ name: 'privacy', fromProfile: true })} />
        <Row
          icon="info"
          label="Mine data"
          sub="Se og slett opplysninger som er lagret om deg"
          onClick={() => go({ name: 'myData' })}
        />
      </div>

      <div className="section-head"><span>{t('security')}</span></div>
      <div className="set-group">
        <Row icon="face" label={t('passkey')} sub={t(hasPasskey ? 'passkeyActive' : 'passkeyNone')} done={hasPasskey} />
        <Row icon="logout" label={t('logout')} onClick={logout} danger />
      </div>
      <button type="button" className="link center" onClick={resetDemo}><Icon name="refresh" size={16} />{t('resetDemo')}</button>


      <div className="section-head"><span>{t('settingsAbout')}</span></div>
      <div className="set-group">
        <Row icon="info" label={t('settingsVersion')} sub={version} />
        <a className="set-row" href={`mailto:${officeEmail}`}>
          <RowText icon="msg" label={t('settingsContact')} sub={officeEmail} />
        </a>
      </div>
    </Page>
  );
}
