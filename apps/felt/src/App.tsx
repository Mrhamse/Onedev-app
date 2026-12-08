import { AppProvider, useApp } from './state/AppContext';
import { LanguageScreen, LoginScreen, PasskeyScreen, PrivacyScreen, ReloginScreen, SmsScreen } from './screens/Onboarding';
import { HomeScreen, JobScreen } from './screens/Home';
import { ArrivedScreen, CallScreen, MapScreen, NavigateScreen } from './screens/MapScreens';
import { CameraScreen, CommandScreen, ReviewScreen, VoiceScreen } from './screens/Voice';
import { ShiftEndedScreen, ShiftScreen } from './screens/ShiftProfile';
import { ProfileScreen } from './screens/ProfileScreen';
import { MyDataScreen } from './screens/MyDataScreen';
import { FieldJobAlerts } from './components/JobAlerts';
import { PreferencesProvider } from './state/Preferences';

function Router() {
  const { screen: s } = useApp();
  // `key` gjør at skjermen starter på nytt (timere, tale osv.) når man navigerer
  const key = JSON.stringify(s);
  switch (s.name) {
    case 'language': return <LanguageScreen key={key} fromProfile={s.fromProfile} />;
    case 'login': return <LoginScreen key={key} />;
    case 'sms': return <SmsScreen key={key} />;
    case 'passkey': return <PasskeyScreen key={key} />;
    case 'privacy': return <PrivacyScreen key={key} fromProfile={s.fromProfile} />;
    case 'relogin': return <ReloginScreen key={key} />;
    case 'home': return <HomeScreen key={key} />;
    case 'job': return <JobScreen key={key} jobId={s.jobId} />;
    case 'map': return <MapScreen key={key} />;
    case 'navigate': return <NavigateScreen key={key} jobId={s.jobId} />;
    case 'arrived': return <ArrivedScreen key={key} jobId={s.jobId} />;
    case 'call': return <CallScreen key={key} jobId={s.jobId} />;
    case 'voice': return <VoiceScreen key={key} jobId={s.jobId} />;
    case 'review': return <ReviewScreen key={key} jobId={s.jobId} result={s.result} nextStep={s.nextStep} startedAt={s.startedAt} />;
    case 'command': return <CommandScreen key={key} jobId={s.jobId} />;
    case 'camera': return <CameraScreen key={key} jobId={s.jobId} />;
    case 'shift': return <ShiftScreen key={key} />;
    case 'shiftEnded': return <ShiftEndedScreen key={key} />;
    case 'profile': return <ProfileScreen key={key} />;
    case 'myData': return <MyDataScreen key={key} />;
  }
}

export default function App() {
  return (
    <AppProvider>
      <PreferencesProvider>
        <div className="device">
          <FieldJobAlerts />
          <Router />
        </div>
      </PreferencesProvider>
    </AppProvider>
  );
}
