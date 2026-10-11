import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

type Role = 'resident' | 'staff' | 'family' | 'admin';
type View =
  | 'dashboard' | 'residents' | 'activities' | 'memory' | 'library' | 'music' | 'analytics'
  | 'careplans' | 'alerts' | 'family' | 'training' | 'devices' | 'staff' | 'settings' | 'care'
  | 'pattern' | 'word' | 'sequencing' | 'reminiscence' | 'memory-assistance' | 'users';

type Resident = {
  id: number;
  name: string;
  room: string;
  engagement: number;
  recent: string;
  trend: number;
  alert: string;
  lastActive: string;
};

const residents: Resident[] = [
  { id: 1, name: 'Eleanor Brooks', room: 'C-104', engagement: 92, recent: 'Picture Match', trend: 8, alert: 'None', lastActive: '8 min ago' },
  { id: 2, name: 'Robert Miles', room: 'B-203', engagement: 81, recent: 'Sing-Along', trend: 3, alert: 'Review', lastActive: '19 min ago' },
  { id: 3, name: 'Margaret Chen', room: 'A-118', engagement: 74, recent: 'Word Builder', trend: -6, alert: 'Attention', lastActive: '1 hr ago' },
  { id: 4, name: 'James Carter', room: 'D-212', engagement: 68, recent: 'Memory Pair', trend: -12, alert: 'Attention', lastActive: '2 hr ago' },
  { id: 5, name: 'Nora Patel', room: 'A-109', engagement: 88, recent: 'Family Photos', trend: 5, alert: 'None', lastActive: '12 min ago' },
  { id: 6, name: 'David Wilson', room: 'C-212', engagement: 79, recent: 'Sequencing', trend: 1, alert: 'None', lastActive: '31 min ago' },
];

const activityCatalog = [
  { name: 'Picture Matching', icon: '◫', detail: 'Match familiar images in pairs', color: 'from-teal-50 to-white' },
  { name: 'Pattern Match', icon: '◇', detail: 'Complete calming visual patterns', color: 'from-blue-50 to-white' },
  { name: 'Word Builder', icon: 'Aa', detail: 'Build simple, familiar words', color: 'from-amber-50 to-white' },
  { name: 'Sequencing', icon: '⇄', detail: 'Put daily-life steps in order', color: 'from-violet-50 to-white' },
  { name: 'Sing-Along', icon: '♫', detail: 'Play favorites with large controls', color: 'from-rose-50 to-white' },
  { name: 'Reminiscence', icon: '♡', detail: 'Explore personal photos and stories', color: 'from-sky-50 to-white' },
];

const activityRouteByName: Record<string, View> = {
  'Picture Matching': 'memory',
  'Pattern Match': 'pattern',
  'Word Builder': 'word',
  Sequencing: 'sequencing',
  'Sing-Along': 'music',
  Reminiscence: 'reminiscence',
};

const musicTracks = [
  { title: 'What a Wonderful World', mood: 'Warm & familiar', notes: [261.63, 329.63, 392.0, 523.25] },
  { title: 'Moon River', mood: 'Calm & gentle', notes: [220.0, 293.66, 349.23, 440.0] },
  { title: 'Here Comes the Sun', mood: 'Bright & uplifting', notes: [293.66, 369.99, 440.0, 554.37] },
  { title: 'Can’t Help Falling in Love', mood: 'Soft & sentimental', notes: [196.0, 246.94, 329.63, 392.0] },
];

type ReminderCategory = 'Medicine' | 'Appointment' | 'Daily task' | 'Water' | 'Meal' | 'Birthday / event';
type Reminder = {
  id: string;
  title: string;
  category: ReminderCategory;
  dueDate?: string;
  time: string;
  repeat: 'One time' | 'Daily' | 'Weekly' | 'Monthly' | 'Yearly';
  done: boolean;
  completedAt?: string;
};
type Medicine = {
  id: string;
  name: string;
  dosage: string;
  timing: string;
  purpose: string;
  foodInstructions: string;
  verifiedBy: string;
  photo: string;
  taken: number;
  missed: number;
};
type CareAppointment = { id: string; provider: string; date: string; time: string; attended: boolean };
type LocationShare = {
  residentConsented: boolean;
  caregiverConsented: boolean;
  lastLocation?: { latitude: number; longitude: number; recordedAt: string };
};
type FamilyPerson = { id: string; name: string; relationship: string; photo: string };
type PersonalMemoryCard = { name: string; emergencyContact: string; allergies: string; importantInformation: string };
type JournalEntry = { id: string; date: string; text: string };
type DailyMemoryExercise = { completedDate: string; prompt: string; response: string };

const reminderSeed: Reminder[] = [
  { id: 'r1', title: 'Morning medicine (follow verified instructions)', category: 'Medicine', time: '08:00', repeat: 'Daily', done: false },
  { id: 'r2', title: 'Drink a glass of water', category: 'Water', time: '10:00', repeat: 'Daily', done: false },
  { id: 'r3', title: 'Lunch', category: 'Meal', time: '12:00', repeat: 'Daily', done: false },
  { id: 'r4', title: 'Call family', category: 'Daily task', time: '16:00', repeat: 'Weekly', done: true, completedAt: new Date().toISOString() },
  { id: 'r5', title: 'Dr. Patel appointment', category: 'Appointment', time: '10:30', repeat: 'One time', done: false },
  { id: 'r6', title: 'Nora’s birthday', category: 'Birthday / event', time: '09:00', repeat: 'Yearly', done: false },
];

function isReminderDone(reminder: Reminder): boolean {
  if (!reminder.completedAt || reminder.repeat === 'One time') return reminder.done;
  const completedAt = new Date(reminder.completedAt);
  const now = new Date();

  if (reminder.repeat === 'Daily') {
    return completedAt.getFullYear() === now.getFullYear()
      && completedAt.getMonth() === now.getMonth()
      && completedAt.getDate() === now.getDate();
  }
  if (reminder.repeat === 'Weekly') {
    const elapsed = now.getTime() - completedAt.getTime();
    return elapsed >= 0 && elapsed < 7 * 24 * 60 * 60 * 1000;
  }
  if (reminder.repeat === 'Monthly') {
    return completedAt.getFullYear() === now.getFullYear()
      && completedAt.getMonth() === now.getMonth();
  }
  return completedAt.getMonth() === now.getMonth() && completedAt.getDate() === now.getDate();
}

function isReminderOverdue(reminder: Reminder): boolean {
  if (isReminderDone(reminder)) return false;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dueDate = reminder.dueDate ? new Date(`${reminder.dueDate}T00:00:00`) : today;
  if (Number.isNaN(dueDate.getTime())) return false;
  if (reminder.repeat === 'One time' && dueDate < today) return true;
  if (dueDate.getTime() !== today.getTime()) return false;
  const [hours, minutes] = reminder.time.split(':').map(Number);
  return now.getHours() > hours || (now.getHours() === hours && now.getMinutes() > minutes);
}

function useStoredState<T>(key: string, initialValue: T): [T, (value: T | ((current: T) => T)) => void, string | null] {
  const [initialState] = useState(() => {
    try {
      const stored = window.localStorage.getItem(key);
      return { value: stored ? JSON.parse(stored) as T : initialValue, error: null as string | null };
    } catch {
      return {
        value: initialValue,
        error: 'Saved information could not be read. This visit is using demo defaults; saving new changes will replace the unread data.',
      };
    }
  });
  const [value, setValue] = useState<T>(initialState.value);
  const [storageError, setStorageError] = useState<string | null>(initialState.error);
  const skipInitialWrite = useRef(initialState.error !== null);

  useEffect(() => {
    if (skipInitialWrite.current) {
      skipInitialWrite.current = false;
      return;
    }
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      setStorageError(null);
    } catch {
      setStorageError('Changes could not be saved on this device. Keep this page open to retain them for this visit.');
    }
  }, [key, value]);

  return [value, setValue, storageError];
}

const menuByRole: Record<Role, { id: View; label: string; icon: string }[]> = {
  resident: [
    { id: 'dashboard', label: 'Home', icon: '⌂' }, { id: 'activities', label: 'Activities', icon: '✦' },
    { id: 'memory', label: 'Memory Game', icon: '◫' }, { id: 'music', label: 'Music', icon: '♫' },
    { id: 'library', label: 'Memories', icon: '♡' }, { id: 'memory-assistance', label: 'Memory Assistance', icon: '🧠' }, { id: 'care', label: 'Care Hub', icon: '🔔' }, { id: 'settings', label: 'Settings', icon: '⚙' },
  ],
  staff: [
    { id: 'dashboard', label: 'Dashboard', icon: '⌂' }, { id: 'residents', label: 'Residents', icon: '♙' },
    { id: 'activities', label: 'Activities', icon: '✦' }, { id: 'library', label: 'Memory Library', icon: '♡' },
    { id: 'music', label: 'Music', icon: '♫' }, { id: 'analytics', label: 'Analytics', icon: '▥' },
    { id: 'careplans', label: 'Care Plans', icon: '▤' }, { id: 'alerts', label: 'Alerts', icon: '⚑' },
    { id: 'family', label: 'Family', icon: '⌁' }, { id: 'memory-assistance', label: 'Memory Assistance', icon: '🧠' }, { id: 'care', label: 'Care Hub', icon: '🔔' }, { id: 'training', label: 'Training', icon: '▣' },
    { id: 'devices', label: 'Devices', icon: '▱' }, { id: 'settings', label: 'Settings', icon: '⚙' },
  ],
  family: [
    { id: 'dashboard', label: 'Family Home', icon: '⌂' }, { id: 'library', label: 'Memory Library', icon: '♡' },
    { id: 'music', label: 'Music', icon: '♫' }, { id: 'family', label: 'Updates', icon: '⌁' }, { id: 'memory-assistance', label: 'Memory Assistance', icon: '🧠' }, { id: 'care', label: 'Care Hub', icon: '🔔' },
    { id: 'settings', label: 'Settings', icon: '⚙' },
  ],
  admin: [
    { id: 'dashboard', label: 'Dashboard', icon: '⌂' }, { id: 'users', label: 'Users & Profiles', icon: '♙' }, { id: 'analytics', label: 'Analytics', icon: '▥' },
    { id: 'staff', label: 'Staff', icon: '♙' }, { id: 'devices', label: 'Devices', icon: '▱' },
    { id: 'family', label: 'Family', icon: '⌁' }, { id: 'alerts', label: 'Alerts', icon: '⚑' },
    { id: 'settings', label: 'Settings', icon: '⚙' },
  ],
};

const roleMeta: Record<Role, { title: string; subtitle: string; avatar: string }> = {
  resident: { title: 'Resident', subtitle: 'Your activities & memories', avatar: 'EB' },
  staff: { title: 'Care Staff', subtitle: 'Engagement & care coordination', avatar: 'CS' },
  family: { title: 'Family', subtitle: 'Stay connected with your loved one', avatar: 'FM' },
  admin: { title: 'Administrator', subtitle: 'Platform & facility operations', avatar: 'AD' },
};

function Icon({ children }: { children: React.ReactNode }) {
  return <span aria-hidden="true" className="text-lg leading-none">{children}</span>;
}

function App() {
  const [role, setRole] = useState<Role | null>(null);
  const [loginRole, setLoginRole] = useState<Role | null>(null);
  const [view, setView] = useState<View>('dashboard');
  const [mobileNav, setMobileNav] = useState(false);
  const [reducedMotion, setReducedMotion] = useStoredState('mindbridge-reduced-motion-v1', false);

  const openLogin = (next: Role = 'staff') => {
    setLoginRole(next);
    setRole(null);
    setMobileNav(false);
  };

  const enterRole = (next: Role) => {
    setRole(next);
    setView('dashboard');
    setMobileNav(false);
  };

  useEffect(() => {
    document.documentElement.classList.toggle('reduced-motion', reducedMotion);
  }, [reducedMotion]);

  if (!role) {
    return loginRole ? <LoginPage initialRole={loginRole} onBack={() => setLoginRole(null)} onEnter={enterRole} /> : <Landing onEnter={openLogin} />;
  }

  return (
    <div className="min-h-screen bg-[#f7fbfb] text-navy">
      <Header role={role} onSwitch={() => setRole(null)} onMenu={() => setMobileNav((v) => !v)} mobileNavOpen={mobileNav} />
      <div className="flex">
        <Sidebar role={role} view={view} onNavigate={(nextView) => { setView(nextView); setMobileNav(false); }} mobileOpen={mobileNav} />
        {mobileNav && <button aria-label="Close navigation" className="fixed inset-0 z-20 bg-navy/30 lg:hidden" onClick={() => setMobileNav(false)} />}
        <main className="min-w-0 flex-1 lg:pl-64">
          <div className="mx-auto max-w-[1500px] px-4 pb-24 pt-5 sm:px-6 lg:px-8 lg:pb-10 animate-float-in">
            <Breadcrumb view={view} role={role} />
            <PageRenderer role={role} view={view} onNavigate={setView} reducedMotion={reducedMotion} setReducedMotion={setReducedMotion} />
          </div>
        </main>
      </div>
    </div>
  );
}

function LoginPage({ initialRole, onBack, onEnter }: { initialRole: Role; onBack: () => void; onEnter: (role: Role) => void }) {
  const [selectedRole, setSelectedRole] = useState<Role>(initialRole);
  const roles: { id: Role; icon: string; description: string }[] = [
    { id: 'resident', icon: '♡', description: 'Activities, music & memories' },
    { id: 'staff', icon: '♙', description: 'Care team tools & insights' },
    { id: 'family', icon: '⌁', description: 'Updates & family connection' },
    { id: 'admin', icon: '⚙', description: 'Platform & facility settings' },
  ];

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7fbfb] px-4 py-10 text-navy sm:px-6">
      <div className="w-full max-w-5xl overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-soft">
        <div className="grid lg:grid-cols-[.9fr_1.1fr]">
          <section className="flex flex-col justify-between bg-gradient-to-br from-mb-700 to-mb-500 p-7 text-white sm:p-10">
            <div>
              <div className="flex items-center gap-3"><LogoMark /><div><div className="font-bold">MindBridge Health</div><div className="text-xs text-white/75">Better Minds. Stronger Connections.</div></div></div>
              <p className="mt-12 text-xs font-bold uppercase tracking-[.18em] text-white/75">Welcome to MindBridge</p>
              <h1 className="mt-3 text-4xl font-black leading-tight">Care feels closer when we connect.</h1>
              <p className="mt-4 max-w-sm leading-7 text-white/80">Choose the workspace that best fits you to explore the MindBridge demo.</p>
            </div>
            <p className="mt-10 text-xs leading-5 text-white/70">Demo access only. This prototype does not create or authenticate user accounts.</p>
          </section>

          <section className="p-6 sm:p-10">
            <button onClick={onBack} className="rounded-lg px-2 py-1 text-sm font-bold text-slate-500 hover:bg-slate-50 hover:text-navy">← Back to home</button>
            <div className="mt-8">
              <p className="text-xs font-black uppercase tracking-[.18em] text-mb-600">Demo sign in</p>
              <h2 className="mt-2 text-3xl font-black tracking-tight">Choose your workspace</h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">Select your user type to continue. No password or personal information is needed.</p>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {roles.map((item) => {
                const selected = selectedRole === item.id;
                return <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setSelectedRole(item.id)}
                  className={`rounded-2xl border-2 p-4 text-left transition ${selected ? 'border-mb-500 bg-mb-50' : 'border-slate-200 bg-white hover:border-mb-200'}`}
                >
                  <span className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-xl text-mb-700 shadow-sm"><Icon>{item.icon}</Icon></span>
                    <span className={`flex h-5 w-5 items-center justify-center rounded-full border ${selected ? 'border-mb-600 bg-mb-600 text-xs text-white' : 'border-slate-300'}`}>{selected ? '✓' : ''}</span>
                  </span>
                  <span className="mt-3 block font-extrabold">{roleMeta[item.id].title}</span>
                  <span className="mt-1 block text-xs text-slate-500">{item.description}</span>
                </button>;
              })}
            </div>

            <button onClick={() => onEnter(selectedRole)} className="mt-6 w-full rounded-xl bg-mb-600 px-5 py-3.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-mb-700">
              Continue as {roleMeta[selectedRole].title}
            </button>
            <p className="mt-4 text-center text-xs leading-5 text-slate-400">Your selection only opens a local demo workspace; it does not sign in to an account.</p>
          </section>
        </div>
      </div>
    </main>
  );
}

function Landing({ onEnter }: { onEnter: (role: Role) => void }) {
  return (
    <div className="min-h-screen overflow-hidden bg-[#f7fbfb] text-navy">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
        <div className="flex items-center gap-3">
          <LogoMark />
          <div>
            <div className="text-lg font-bold tracking-tight">MindBridge Health</div>
            <div className="text-[11px] font-semibold uppercase tracking-[.18em] text-slate-500">Better Minds. Stronger Connections.</div>
          </div>
        </div>
        <div className="hidden items-center gap-3 sm:flex">
          <span className="rounded-full border border-mb-200 bg-white px-3 py-1.5 text-xs font-semibold text-mb-700">Accessible by design</span>
          <button className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold shadow-sm" onClick={() => document.getElementById('layers')?.scrollIntoView({ behavior: 'smooth' })}>Explore Platform</button>
          <button className="rounded-xl bg-mb-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-mb-700" onClick={() => onEnter('staff')}>Sign in</button>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl gap-10 px-5 pb-12 pt-10 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:items-center lg:pb-20 lg:pt-20">
        <div>
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-mb-200 bg-white px-3 py-2 text-xs font-semibold text-mb-700 shadow-sm"><span className="h-2 w-2 rounded-full bg-mb-500" />Human-centered senior care engagement</div>
          <h1 className="max-w-3xl text-5xl font-black leading-[1.05] tracking-tight sm:text-6xl">Better Minds. <span className="text-mb-600">Stronger Connections.</span></h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">An all-in-one engagement platform designed for residents, care teams and families in senior care communities.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button onClick={() => onEnter('staff')} className="rounded-2xl bg-mb-600 px-6 py-3.5 text-base font-bold text-white shadow-soft transition hover:bg-mb-700">Explore Platform</button>
            <button onClick={() => onEnter('resident')} className="rounded-2xl border border-slate-200 bg-white px-6 py-3.5 text-base font-bold text-navy shadow-sm transition hover:border-mb-300">View Demo</button>
          </div>
          <div className="mt-7 flex flex-wrap gap-3 text-sm text-slate-600"><span>✓ Large-touch controls</span><span>✓ High contrast</span><span>✓ Simple navigation</span></div>
        </div>
        <HeroVisual />
      </section>

      <section id="layers" className="border-y border-slate-200/70 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="max-w-2xl"><p className="text-sm font-bold uppercase tracking-[.16em] text-mb-600">One connected ecosystem</p><h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Four layers, one shared experience.</h2><p className="mt-3 text-slate-600">From daily resident activities to care-team insight, family connection and platform administration.</p></div>
          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <LayerCard icon="♡" title="Resident" text="Activities, music, memories and accessible engagement." onClick={() => onEnter('resident')} />
            <LayerCard icon="♙" title="Care Team" text="Resident trends, alerts, documentation and insight." onClick={() => onEnter('staff')} />
            <LayerCard icon="⌁" title="Family" text="Updates, photos, music and shared memories." onClick={() => onEnter('family')} />
            <LayerCard icon="⚙" title="Platform & Admin" text="Privacy, permissions, devices and enterprise analytics." onClick={() => onEnter('admin')} />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-18">
        <div className="rounded-[2rem] border border-mb-100 bg-gradient-to-br from-mb-50 via-white to-sky-50 p-7 shadow-soft sm:p-10">
          <p className="text-sm font-bold uppercase tracking-[.16em] text-mb-700">Product flow</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight">Resident → Engagement → Staff Insight → Care Coordination → Family Connection → Secure Platform</h2>
          <div className="mt-9 grid gap-4 md:grid-cols-5">
            {[
              ['01', 'Resident Activities', 'Games, music, puzzles, memories'], ['02', 'Engagement Data', 'Participation & activity patterns'],
              ['03', 'Care-Team Insight', 'Dashboards, trends & alerts'], ['04', 'Family Connection', 'Photos, music & understandable updates'],
              ['05', 'Administration', 'Security, roles, analytics & scale'],
            ].map(([n, t, d], i) => <FlowCard key={n} n={n} title={t} detail={d} last={i === 4} />)}
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-8"><div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 text-sm text-slate-500 sm:px-8 sm:flex-row sm:items-center sm:justify-between"><span>MindBridge Health • Better Minds. Stronger Connections.</span><span>Demo prototype • Designed with healthcare privacy and compliant data handling in mind.</span></div></footer>
    </div>
  );
}

function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-xl">
      <div className="absolute -right-4 -top-5 h-24 w-24 rounded-full bg-mb-200/60 blur-2xl" />
      <div className="absolute -bottom-8 -left-4 h-28 w-28 rounded-full bg-sky-200/60 blur-2xl" />
      <div className="relative overflow-hidden rounded-[2rem] border border-white bg-white p-4 shadow-soft">
        <div className="rounded-[1.5rem] bg-[#eaf6f3] p-5 sm:p-7">
          <div className="flex items-center justify-between"><div><div className="text-xs font-semibold text-mb-700">Today’s engagement</div><div className="mt-1 text-3xl font-black">82%</div></div><div className="rounded-2xl bg-white px-3 py-2 text-sm font-bold text-mb-700 shadow-sm">↗ 8%</div></div>
          <div className="mt-5 grid grid-cols-[.8fr_1.2fr] gap-4">
            <div className="rounded-3xl bg-white p-4 shadow-sm">
              <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full border-[12px] border-mb-200 bg-mb-50 text-center"><div><div className="text-2xl font-black">4</div><div className="text-[10px] font-bold uppercase tracking-widest text-slate-500">activities</div></div></div>
              <div className="mt-4 text-center text-sm font-bold">Keep going!</div>
            </div>
            <div className="rounded-3xl bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between"><span className="text-xs font-bold text-slate-500">Weekly activity</span><span className="text-xs font-semibold text-mb-700">steady</span></div>
              <div className="mt-5 flex h-24 items-end gap-2">{[35,52,48,64,72,56,84].map((h, i) => <div key={i} className="flex-1 rounded-t-xl bg-mb-200" style={{ height: `${h}%` }}><div className="h-full rounded-t-xl bg-mb-500" style={{ height: `${Math.max(24, h - 15)}%` }} /></div>)}</div>
              <div className="mt-3 flex justify-between text-[10px] font-semibold text-slate-400"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span></div>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {['Memory', 'Music', 'Photos'].map((x, i) => <div key={x} className="rounded-2xl bg-white p-3 shadow-sm"><div className="text-xl">{['◫','♫','♡'][i]}</div><div className="mt-2 text-xs font-bold">{x}</div></div>)}
          </div>
        </div>
      </div>
      <div className="absolute -bottom-5 -right-5 rounded-2xl border border-mb-100 bg-white px-4 py-3 shadow-soft"><div className="text-[10px] font-bold uppercase tracking-[.16em] text-slate-400">Human-centered</div><div className="mt-1 text-sm font-extrabold text-mb-700">Simple • Calm • Clear</div></div>
    </div>
  );
}

function LayerCard({ icon, title, text, onClick }: { icon: string; title: string; text: string; onClick: () => void }) {
  return <button onClick={onClick} className="card-hover rounded-3xl border border-slate-200 bg-[#fbfefe] p-6 text-left shadow-sm"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-mb-50 text-2xl text-mb-700"><Icon>{icon}</Icon></div><div className="mt-5 text-xl font-extrabold">{title}</div><div className="mt-2 text-sm leading-6 text-slate-500">{text}</div><div className="mt-5 text-sm font-bold text-mb-700">Open demo →</div></button>;
}

function FlowCard({ n, title, detail, last }: { n: string; title: string; detail: string; last?: boolean }) {
  return <div className="relative rounded-3xl border border-white/80 bg-white p-5 shadow-sm"><div className="text-xs font-black tracking-widest text-mb-600">{n}</div><div className="mt-3 text-base font-extrabold">{title}</div><div className="mt-2 text-sm leading-5 text-slate-500">{detail}</div>{!last && <div className="mt-4 text-center text-mb-500 md:absolute md:-right-5 md:top-1/2 md:-translate-y-1/2">→</div>}</div>;
}

function LogoMark() { return <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-mb-600 text-white shadow-sm"><div className="text-lg font-black">M</div></div>; }

function Header({ role, onSwitch, onMenu, mobileNavOpen }: { role: Role; onSwitch: () => void; onMenu: () => void; mobileNavOpen: boolean }) {
  const meta = roleMeta[role];
  const [online, setOnline] = useState(() => navigator.onLine);

  useEffect(() => {
    const updateOnlineStatus = () => setOnline(navigator.onLine);
    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);
    return () => {
      window.removeEventListener('online', updateOnlineStatus);
      window.removeEventListener('offline', updateOnlineStatus);
    };
  }, []);

  return <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur"><div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:pl-[calc(16rem+2rem)] lg:pr-8"><div className="flex items-center gap-3"><button className="rounded-xl p-2 hover:bg-slate-100 lg:hidden" aria-label={mobileNavOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileNavOpen} onClick={onMenu}>☰</button><LogoMark /><div className="hidden sm:block"><div className="font-bold leading-tight">MindBridge Health</div><div className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">{meta.title}</div></div></div><div className="flex items-center gap-2 sm:gap-3"><div role="status" aria-live="polite" title="Based on this device's browser network connection" className={`flex items-center gap-2 rounded-full border px-2.5 py-1.5 text-xs font-bold ${online ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-rose-200 bg-rose-50 text-rose-800'}`}><span aria-hidden="true" className={`h-2 w-2 rounded-full ${online ? 'bg-emerald-500' : 'bg-rose-500'}`} />{online ? 'Online' : 'Offline'}</div><button className="hidden rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 sm:block" onClick={onSwitch}>Switch demo role</button><div className="flex items-center gap-3"><div className="hidden text-right sm:block"><div className="text-sm font-bold">Demo User</div><div className="text-xs text-slate-400">{meta.subtitle}</div></div><div className="flex h-10 w-10 items-center justify-center rounded-full bg-mb-100 text-xs font-black text-mb-800">{meta.avatar}</div></div></div></div></header>;
}

function Sidebar({ role, view, onNavigate, mobileOpen }: { role: Role; view: View; onNavigate: (v: View) => void; mobileOpen: boolean }) {
  const items = menuByRole[role];
  return <aside className={`fixed left-0 top-16 z-30 h-[calc(100vh-4rem)] w-64 border-r border-slate-200 bg-white transition-transform lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} lg:block`}>
    <div className="flex h-full flex-col overflow-y-auto px-3 py-4">
      <div className="mb-3 px-3 text-[10px] font-black uppercase tracking-[.2em] text-slate-400">Workspace</div>
      <nav className="space-y-1">
        {items.map((item) => <button key={item.id} onClick={() => onNavigate(item.id)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition ${view === item.id ? 'bg-mb-50 text-mb-700' : 'text-slate-600 hover:bg-slate-50'}`}><span className={`flex h-8 w-8 items-center justify-center rounded-lg ${view === item.id ? 'bg-white text-mb-700' : 'bg-slate-50 text-slate-500'}`}><Icon>{item.icon}</Icon></span>{item.label}</button>)}
      </nav>
      <div className="mt-auto px-2 pt-5"><div className="rounded-2xl bg-slate-50 p-4"><div className="text-xs font-bold text-slate-700">Demo environment</div><div className="mt-1 text-[11px] leading-5 text-slate-500">Local demo data only. No real clinical decisions or payments are processed.</div></div></div>
    </div>
  </aside>;
}

function Breadcrumb({ view, role }: { view: View; role: Role }) {
  const label = view === 'dashboard' ? roleMeta[role].title : view.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/-/g, ' ');
  return <div className="mb-4 flex items-center gap-2 text-xs font-semibold text-slate-400"><span>MindBridge Health</span><span>›</span><span className="capitalize text-slate-600">{label}</span></div>;
}

function PageRenderer({ role, view, onNavigate, reducedMotion, setReducedMotion }: { role: Role; view: View; onNavigate: (v: View) => void; reducedMotion: boolean; setReducedMotion: (v: boolean) => void }) {
  if (role === 'resident') return <ResidentRouter view={view} onNavigate={onNavigate} reducedMotion={reducedMotion} setReducedMotion={setReducedMotion} />;
  if (role === 'family') return <FamilyRouter view={view} onNavigate={onNavigate} reducedMotion={reducedMotion} setReducedMotion={setReducedMotion} />;
  if (role === 'admin') return <AdminRouter view={view} onNavigate={onNavigate} reducedMotion={reducedMotion} setReducedMotion={setReducedMotion} />;
  return <StaffRouter view={view} onNavigate={onNavigate} reducedMotion={reducedMotion} setReducedMotion={setReducedMotion} />;
}

function PageTitle({ eyebrow, title, text, action }: { eyebrow?: string; title: string; text?: string; action?: React.ReactNode }) {
  return <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"><div><div className="text-xs font-black uppercase tracking-[.18em] text-mb-600">{eyebrow ?? 'MindBridge Health'}</div><h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">{title}</h1>{text && <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500 sm:text-base">{text}</p>}</div>{action}</div>;
}

function DashboardCard({ icon, title, value, delta, children }: { icon: string; title: string; value: string; delta?: string; children?: React.ReactNode }) {
  return <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-mb-50 text-xl text-mb-700"><Icon>{icon}</Icon></div>{delta && <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${delta.startsWith('-') ? 'bg-rose-50 text-rose-700' : 'bg-mb-50 text-mb-700'}`}>{delta}</span>}</div><div className="mt-5 text-xs font-bold uppercase tracking-widest text-slate-400">{title}</div><div className="mt-1 text-3xl font-black">{value}</div>{children}</div>;
}

function StaffRouter({ view, onNavigate, reducedMotion, setReducedMotion }: { view: View; onNavigate: (v: View) => void; reducedMotion: boolean; setReducedMotion: (v: boolean) => void }) {
  switch (view) {
    case 'residents': return <ResidentsPage onNavigate={onNavigate} />;
    case 'activities': return <ActivitiesPage onNavigate={onNavigate} />;
    case 'memory': return <MemoryGamePage onBack={() => onNavigate('activities')} />;
    case 'pattern': return <MiniActivityPage activity="Pattern Match" onBack={() => onNavigate('activities')} />;
    case 'word': return <MiniActivityPage activity="Word Builder" onBack={() => onNavigate('activities')} />;
    case 'sequencing': return <MiniActivityPage activity="Sequencing" onBack={() => onNavigate('activities')} />;
    case 'reminiscence': return <MiniActivityPage activity="Reminiscence" onBack={() => onNavigate('activities')} />;
    case 'memory-assistance': return <MemoryAssistancePage />;
    case 'music': return <MusicPage />;
    case 'library': return <MemoryLibraryPage />;
    case 'analytics': return <AnalyticsPage />;
    case 'careplans': return <CarePlansPage />;
    case 'alerts': return <AlertsPage />;
    case 'family': return <FamilyStaffPage />;
    case 'care': return <CareHubPage />;
    case 'training': return <TrainingPage />;
    case 'devices': return <DevicesPage />;
    case 'settings': return <SettingsPage reducedMotion={reducedMotion} setReducedMotion={setReducedMotion} />;
    default: return <StaffDashboard onNavigate={onNavigate} />;
  }
}

function StaffDashboard({ onNavigate }: { onNavigate: (v: View) => void }) {
  return <div className="space-y-6">
    <PageTitle eyebrow="Care Team Workspace" title="Good morning, Care Team." text="A clear view of resident engagement, participation patterns and attention items across the facility." action={<button onClick={() => onNavigate('alerts')} className="rounded-2xl bg-mb-600 px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-mb-700">Review alerts</button>} />
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <DashboardCard icon="♙" title="Total Active Residents" value="128" delta="+8%" />
      <DashboardCard icon="◉" title="Today's Engagement" value="82%" delta="+4.6%"><div className="mt-4 h-2 rounded-full bg-slate-100"><div className="h-2 w-[82%] rounded-full bg-mb-500" /></div></DashboardCard>
      <DashboardCard icon="✦" title="Activities Completed" value="346" delta="+12%" />
      <DashboardCard icon="⚑" title="Attention Needed" value="7" delta="-2"><div className="mt-3 text-xs text-slate-500">Based on configurable activity thresholds.</div></DashboardCard>
    </div>
    <div className="grid gap-5 xl:grid-cols-[1.35fr_.65fr]">
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><div><h2 className="text-lg font-extrabold">Daily engagement</h2><p className="text-sm text-slate-400">Participation across resident activities</p></div><button onClick={() => onNavigate('analytics')} className="text-sm font-bold text-mb-700">View analytics →</button></div><EngagementChart /></div>
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><div><h2 className="text-lg font-extrabold">Attention needed</h2><p className="text-sm text-slate-400">Recent trend signals</p></div><button onClick={() => onNavigate('alerts')} className="text-sm font-bold text-mb-700">All alerts</button></div><div className="mt-4 space-y-3">{residents.filter(r => r.alert !== 'None').slice(0,3).map(r => <AlertMini key={r.id} resident={r} onClick={() => onNavigate('residents')} />)}</div></div>
    </div>
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="text-lg font-extrabold">Resident pulse</h2><p className="text-sm text-slate-400">Engagement level, recent activity and direction</p></div><button onClick={() => onNavigate('residents')} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600">View residents</button></div><ResidentTable rows={residents.slice(0,5)} onSelect={() => onNavigate('residents')} /></div>
  </div>;
}

function ResidentRouter({ view, onNavigate, reducedMotion, setReducedMotion }: { view: View; onNavigate: (v: View) => void; reducedMotion: boolean; setReducedMotion: (v: boolean) => void }) {
  switch (view) {
    case 'activities': return <ActivitiesPage onNavigate={onNavigate} />;
    case 'memory': return <MemoryGamePage onBack={() => onNavigate('activities')} />;
    case 'pattern': return <MiniActivityPage activity="Pattern Match" onBack={() => onNavigate('activities')} />;
    case 'word': return <MiniActivityPage activity="Word Builder" onBack={() => onNavigate('activities')} />;
    case 'sequencing': return <MiniActivityPage activity="Sequencing" onBack={() => onNavigate('activities')} />;
    case 'reminiscence': return <MiniActivityPage activity="Reminiscence" onBack={() => onNavigate('activities')} />;
    case 'memory-assistance': return <MemoryAssistancePage />;
    case 'music': return <MusicPage />;
    case 'library': return <MemoryLibraryPage />;
    case 'care': return <CareHubPage />;
    case 'settings': return <SettingsPage reducedMotion={reducedMotion} setReducedMotion={setReducedMotion} />;
    default: return <ResidentDashboard onNavigate={onNavigate} />;
  }
}

function ResidentDashboard({ onNavigate }: { onNavigate: (v: View) => void }) {
  return <div className="space-y-6">
    <PageTitle eyebrow="Resident Home" title="Welcome back, Eleanor." text="Choose something you’d like to do today. Everything is designed to be easy, calm and clear." />
    <div className="grid gap-4 sm:grid-cols-3"><DashboardCard icon="◫" title="Current Level" value="Level 4" /><DashboardCard icon="◉" title="Accuracy" value="86%" delta="+4%" /><DashboardCard icon="✦" title="Today’s Progress" value="4 / 5"><div className="mt-4 h-2 rounded-full bg-slate-100"><div className="h-2 w-[80%] rounded-full bg-mb-500" /></div></DashboardCard></div>
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{activityCatalog.map(a => <button key={a.name} onClick={() => onNavigate(activityRouteByName[a.name])} className={`card-hover rounded-3xl border border-slate-200 bg-gradient-to-br ${a.color} p-6 text-left`}><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-xl text-mb-700 shadow-sm"><Icon>{a.icon}</Icon></div><div className="mt-5 text-xl font-extrabold">{a.name}</div><div className="mt-2 text-sm leading-6 text-slate-500">{a.detail}</div><div className="mt-4 inline-flex rounded-full bg-white px-3 py-1.5 text-xs font-bold text-mb-700 shadow-sm">Start →</div></button>)}</div>
    <div className="grid gap-5 lg:grid-cols-[.9fr_1.1fr]">
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="text-lg font-extrabold">Keep your mind moving</h2><p className="mt-2 text-sm leading-6 text-slate-500">Your activities adjust gently to your recent performance. There’s no pressure—just one small step at a time.</p><div className="mt-5 rounded-2xl bg-mb-50 p-4"><div className="text-xs font-bold uppercase tracking-widest text-mb-700">Today’s suggestion</div><div className="mt-1 text-base font-extrabold">Try a 5-minute picture match</div><button onClick={() => onNavigate('memory')} className="mt-3 rounded-xl bg-mb-600 px-4 py-2.5 text-sm font-bold text-white">Start activity</button></div></div>
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><div><h2 className="text-lg font-extrabold">Family memories</h2><p className="text-sm text-slate-400">A few favorites from your shared library</p></div><button onClick={() => onNavigate('library')} className="text-sm font-bold text-mb-700">See all →</button></div><div className="mt-4 grid grid-cols-3 gap-3">{['Summer picnic','Grandkids','Garden day'].map((x,i) => <div key={x} className="rounded-2xl border border-slate-200 bg-slate-50 p-3"><div className={`flex h-24 items-end justify-between rounded-xl p-3 ${['bg-mb-100','bg-sky-100','bg-amber-100'][i]}`}><span className="rounded-lg bg-white/80 px-2 py-1 text-[10px] font-bold">{i+1}</span><span className="text-xl">{['☀','♥','🌿'][i]}</span></div><div className="mt-2 text-xs font-bold">{x}</div></div>)}</div></div>
    </div>
  </div>;
}

function ActivitiesPage({ onNavigate }: { onNavigate: (v: View) => void }) {
  const [favorites, setFavorites, favoritesStorageError] = useStoredState<string[]>('mindbridge-activity-favorites-v1', []);
  return <div className="space-y-6"><PageTitle eyebrow="Resident Activities" title="Choose an activity" text="Simple, non-stressful activities with large controls and progress feedback." />
    {favoritesStorageError && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{favoritesStorageError}</p>}
    {favorites.length > 0 && <p className="rounded-2xl bg-mb-50 p-3 text-sm font-semibold text-mb-800">Saved favorites: {favorites.join(', ')}</p>}
    <div className="grid gap-4 lg:grid-cols-2">{activityCatalog.map(a => <div key={a.name} className={`rounded-3xl border border-slate-200 bg-gradient-to-br ${a.color} p-6`}><div className="flex items-start justify-between"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-xl text-mb-700 shadow-sm"><Icon>{a.icon}</Icon></div><span className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-slate-500">Adaptive</span></div><h2 className="mt-5 text-xl font-extrabold">{a.name}</h2><p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">{a.detail}. Difficulty can change according to recent performance.</p><div className="mt-5 flex gap-2"><button onClick={() => onNavigate(activityRouteByName[a.name])} className="rounded-xl bg-mb-600 px-4 py-2.5 text-sm font-bold text-white">Open activity</button><button aria-pressed={favorites.includes(a.name)} onClick={() => setFavorites((current) => current.includes(a.name) ? current.filter((name) => name !== a.name) : [...current, a.name])} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700">{favorites.includes(a.name) ? '★ Saved' : '☆ Save favorite'}</button></div></div>)}</div>
  </div>;
}

function MemoryGamePage({ onBack }: { onBack: () => void }) {
  const symbols = ['☀','☀','♥','♥','✦','✦','☕','☕','🌿','🌿','♫','♫'];
  const [cards, setCards] = useState(() => shuffle(symbols).map((symbol, id) => ({ id, symbol, matched: false })));
  const [open, setOpen] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);

  useEffect(() => {
    if (open.length !== 2) return;
    const [a, b] = open;
    setMoves((m) => m + 1);
    const same = cards[a].symbol === cards[b].symbol;
    const timeout = window.setTimeout(() => {
      if (same) {
        setCards((prev) => prev.map((c, i) => open.includes(i) ? { ...c, matched: true } : c));
        setMatches((m) => m + 1);
      }
      setOpen([]);
    }, 550);
    return () => window.clearTimeout(timeout);
  }, [open]);

  const complete = matches === 6;
  const reset = () => { setCards(shuffle(symbols).map((symbol, id) => ({ id, symbol, matched: false }))); setOpen([]); setMoves(0); setMatches(0); };
  return <div className="mx-auto max-w-4xl space-y-5"><div className="flex items-center justify-between"><button onClick={onBack} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold">← Activities</button><div className="text-right"><div className="text-xs font-bold uppercase tracking-widest text-slate-400">Memory Match • Level 4</div><div className="text-sm font-extrabold">{matches} / 6 pairs</div></div></div>
    <div className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-soft sm:p-7"><div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><h1 className="text-3xl font-black">Picture Matching</h1><p className="mt-2 text-sm text-slate-500">Find matching pairs. Take your time.</p></div><div className="flex gap-2"><StatPill label="Moves" value={String(moves)} /><StatPill label="Accuracy" value={moves ? `${Math.round((matches / moves) * 100)}%` : '—'} /></div></div>
      <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-4">{cards.map((card, i) => <button key={card.id} aria-label={`Card ${i + 1}: ${open.includes(i) || card.matched ? card.symbol : 'hidden'}`} disabled={card.matched || open.includes(i)} onClick={() => setOpen((prev) => prev.length < 2 && !prev.includes(i) ? [...prev, i] : prev)} className={`aspect-square rounded-3xl border-2 text-4xl font-black transition ${card.matched ? 'border-mb-200 bg-mb-50 text-mb-600' : open.includes(i) ? 'border-mb-400 bg-white text-mb-700' : 'border-slate-200 bg-slate-50 text-transparent hover:border-mb-300 hover:bg-mb-50'}`}>{open.includes(i) || card.matched ? card.symbol : '?'}</button>)}</div>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div className="rounded-2xl bg-mb-50 px-4 py-3 text-sm font-bold text-mb-800">{complete ? 'Great job! You found every pair.' : matches >= 3 ? 'Nice memory! Keep going.' : 'You’re doing great. Take your time.'}</div><button onClick={reset} className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700">Restart</button></div>
    </div>
  </div>;
}

function MiniActivityPage({ activity, onBack }: { activity: 'Pattern Match' | 'Word Builder' | 'Sequencing' | 'Reminiscence'; onBack: () => void }) {
  const [challenge, setChallenge] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [wordSelections, setWordSelections] = useState<number[]>([]);
  const [steps, setSteps] = useState(['Place the seed', 'Fill the watering can', 'Water the soil', 'Add soil to the pot']);
  const [reminiscenceIndex, setReminiscenceIndex] = useState<number | null>(null);

  const patternChallenges = [
    { sequence: ['●', '▲', '●', '▲', '●', '?'], answer: '▲', options: ['■', '▲', '●'] },
    { sequence: ['★', '★', '♥', '★', '★', '?'], answer: '♥', options: ['♥', '★', '●'] },
    { sequence: ['♫', '☀', '♫', '☀', '?'], answer: '♫', options: ['☀', '♫', '♥'] },
  ];
  const words = ['GARDEN', 'MUSIC', 'FAMILY'];
  const memoryCards = [
    { title: 'Summer picnic', icon: '☀', prompt: 'What was a favorite picnic treat?' },
    { title: 'Family lunch', icon: '♥', prompt: 'Who usually joined the family for lunch?' },
    { title: 'Garden day', icon: '🌿', prompt: 'Which flowers or plants did you enjoy?' },
    { title: 'Morning tea', icon: '☕', prompt: 'Where was a favorite place to enjoy tea?' },
  ];
  const pattern = patternChallenges[challenge % patternChallenges.length];
  const targetWord = words[challenge % words.length];
  const scrambledLetters = targetWord.split('').map((letter, index) => ({ letter, originalIndex: index }))
    .sort((left, right) => ((left.originalIndex * 7 + challenge * 3) % 11) - ((right.originalIndex * 7 + challenge * 3) % 11));
  const assembledWord = wordSelections.map((index) => scrambledLetters[index]?.letter ?? '').join('');

  const tryPattern = (answer: string) => {
    if (answer !== pattern.answer) {
      setFeedback('Not quite. Take another look at the repeating pattern and try again.');
      return;
    }
    setFeedback('That’s right! You found the missing shape.');
  };

  const selectWordLetter = (index: number) => {
    if (wordSelections.includes(index) || feedback.startsWith('Correct')) return;
    const next = [...wordSelections, index];
    setWordSelections(next);
    const candidate = next.map((letterIndex) => scrambledLetters[letterIndex]?.letter ?? '').join('');
    setFeedback(candidate === targetWord ? 'Correct! You built the word.' : '');
  };

  const moveStep = (index: number, direction: -1 | 1) => {
    const destination = index + direction;
    if (destination < 0 || destination >= steps.length) return;
    setSteps((current) => {
      const next = [...current];
      [next[index], next[destination]] = [next[destination], next[index]];
      return next;
    });
    setFeedback('');
  };

  const checkSequence = () => {
    const correctOrder = ['Fill the watering can', 'Add soil to the pot', 'Place the seed', 'Water the soil'];
    setFeedback(steps.every((step, index) => step === correctOrder[index]) ? 'Well done! The steps are in a sensible order.' : 'A few steps are out of order. Use the arrows to try again.');
  };

  const nextChallenge = () => {
    setChallenge((current) => current + 1);
    setFeedback('');
    setWordSelections([]);
  };

  return <div className="mx-auto max-w-4xl space-y-5">
    <button onClick={onBack} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold">← All activities</button>
    <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-soft sm:p-8">
      <PageTitle eyebrow="Resident Activity" title={activity} text="Take your time. You can retry or leave whenever you like." />
      {activity === 'Pattern Match' && <div className="mt-7">
        <h2 className="text-lg font-extrabold">Choose the shape that comes next</h2>
        <div aria-label="Pattern to complete" className="mt-4 flex flex-wrap gap-3 rounded-2xl bg-slate-50 p-5 text-4xl">{pattern.sequence.map((shape, index) => <span key={`${challenge}-${index}`} className="flex h-16 w-16 items-center justify-center rounded-xl bg-white text-mb-700">{shape}</span>)}</div>
        <div className="mt-5 grid grid-cols-3 gap-3">{pattern.options.map((option) => <button key={option} onClick={() => tryPattern(option)} className="min-h-20 rounded-2xl border-2 border-slate-200 bg-white text-4xl hover:border-mb-400 hover:bg-mb-50">{option}</button>)}</div>
        {feedback.startsWith('That’s right') && <button onClick={nextChallenge} className="mt-4 rounded-xl bg-mb-600 px-5 py-3 font-bold text-white">Next pattern</button>}
      </div>}

      {activity === 'Word Builder' && <div className="mt-7">
        <h2 className="text-lg font-extrabold">Build this familiar word</h2>
        <p className="mt-2 text-sm text-slate-500">Tap the letters in the right order to spell:</p>
        <div className="mt-2 text-2xl font-black tracking-[.25em] text-mb-700">{targetWord}</div>
        <div aria-live="polite" className="mt-4 flex min-h-16 items-center justify-center rounded-2xl bg-mb-50 text-2xl font-black tracking-[.25em]">{assembledWord || '—'}</div>
        <div className="mt-5 flex flex-wrap justify-center gap-3">{scrambledLetters.map((letter, index) => <button key={`${challenge}-${letter.originalIndex}`} disabled={wordSelections.includes(index) || feedback.startsWith('Correct')} onClick={() => selectWordLetter(index)} className="h-14 w-14 rounded-xl border-2 border-slate-200 bg-white text-xl font-black enabled:hover:border-mb-400 disabled:opacity-40">{letter.letter}</button>)}</div>
        <div className="mt-4 flex justify-center gap-2"><button onClick={() => { setWordSelections([]); setFeedback(''); }} className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold">Clear letters</button>{feedback.startsWith('Correct') && <button onClick={nextChallenge} className="rounded-xl bg-mb-600 px-5 py-3 font-bold text-white">Next word</button>}</div>
      </div>}

      {activity === 'Sequencing' && <div className="mt-7">
        <h2 className="text-lg font-extrabold">Put the gardening steps in order</h2>
        <p className="mt-1 text-sm text-slate-500">Use the arrows to move each step. Then check your order.</p>
        <ol className="mt-4 space-y-3">{steps.map((step, index) => <li key={step} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-mb-50 font-black text-mb-700">{index + 1}</span><span className="flex-1 font-bold">{step}</span><button aria-label={`Move ${step} up`} disabled={index === 0} onClick={() => moveStep(index, -1)} className="rounded-lg border border-slate-200 px-3 py-2 font-black disabled:opacity-30">↑</button><button aria-label={`Move ${step} down`} disabled={index === steps.length - 1} onClick={() => moveStep(index, 1)} className="rounded-lg border border-slate-200 px-3 py-2 font-black disabled:opacity-30">↓</button></li>)}</ol>
        <button onClick={checkSequence} className="mt-4 rounded-xl bg-mb-600 px-5 py-3 font-bold text-white">Check my order</button>
        {feedback.startsWith('Well done') && <button onClick={() => { setSteps(['Place the seed', 'Fill the watering can', 'Water the soil', 'Add soil to the pot']); setFeedback(''); }} className="ml-2 rounded-xl border border-slate-200 px-4 py-3 font-bold">Try again</button>}
      </div>}

      {activity === 'Reminiscence' && <div className="mt-7">
        <h2 className="text-lg font-extrabold">Choose a memory to explore</h2>
        <p className="mt-1 text-sm text-slate-500">These are sample prompts. There are no right or wrong answers.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">{memoryCards.map((memory, index) => <button key={memory.title} aria-pressed={reminiscenceIndex === index} onClick={() => setReminiscenceIndex(index)} className={`rounded-2xl border p-5 text-left ${reminiscenceIndex === index ? 'border-mb-400 bg-mb-50' : 'border-slate-200 bg-white'}`}><span className="text-3xl">{memory.icon}</span><span className="mt-3 block font-extrabold">{memory.title}</span><span className="mt-1 block text-xs text-slate-500">Tap to open a conversation prompt</span></button>)}</div>
        {reminiscenceIndex !== null && <div role="status" className="mt-4 rounded-2xl bg-mb-50 p-5"><div className="text-xs font-bold uppercase tracking-widest text-mb-700">A gentle prompt</div><p className="mt-2 text-lg font-extrabold">{memoryCards[reminiscenceIndex].prompt}</p><button onClick={() => setReminiscenceIndex(null)} className="mt-3 rounded-xl border border-mb-200 bg-white px-4 py-2.5 text-sm font-bold">Choose another memory</button></div>}
      </div>}
      {feedback && activity !== 'Reminiscence' && <p role="status" className={`mt-4 rounded-2xl p-4 text-sm font-bold ${feedback.startsWith('Correct') || feedback.startsWith('That’s') || feedback.startsWith('Well done') ? 'bg-mb-50 text-mb-800' : 'bg-amber-50 text-amber-900'}`}>{feedback}</p>}
    </div>
  </div>;
}

function StatPill({ label, value }: { label: string; value: string }) { return <div className="rounded-2xl bg-slate-50 px-3 py-2 text-center"><div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{label}</div><div className="mt-0.5 text-sm font-black">{value}</div></div>; }
function shuffle<T>(arr: T[]) { return [...arr].sort(() => Math.random() - 0.5); }

function MemoryAssistancePage() {
  const [people, setPeople, peopleStorageError] = useStoredState<FamilyPerson[]>('mindbridge-memory-people-v1', []);
  const [personalCard, setPersonalCard, personalCardStorageError] = useStoredState<PersonalMemoryCard>('mindbridge-memory-personal-card-v1', {
    name: '',
    emergencyContact: '',
    allergies: '',
    importantInformation: '',
  });
  const [journal, setJournal, journalStorageError] = useStoredState<JournalEntry[]>('mindbridge-memory-journal-v1', []);
  const [exercise, setExercise, exerciseStorageError] = useStoredState<DailyMemoryExercise>('mindbridge-daily-memory-exercise-v1', {
    completedDate: '',
    prompt: '',
    response: '',
  });
  const [reminders, setReminders, remindersStorageError] = useStoredState<Reminder[]>('mindbridge-care-reminders-v1', reminderSeed);
  const [personDraft, setPersonDraft] = useState({ name: '', relationship: '', photo: '' });
  const [journalDraft, setJournalDraft] = useState('');
  const [routineDraft, setRoutineDraft] = useState({ place: '', routine: '', time: '09:00', repeat: 'Daily' as Reminder['repeat'] });
  const [formMessage, setFormMessage] = useState('');
  const [activePersonId, setActivePersonId] = useState<string | null>(null);
  const [today, setToday] = useState(() => new Date().toLocaleDateString());
  const [exercisePromptIndex, setExercisePromptIndex] = useState(0);

  const storageErrors = [peopleStorageError, personalCardStorageError, journalStorageError, exerciseStorageError, remindersStorageError].filter(Boolean);
  const exercisePrompts = [
    'Name one person, place, or activity that is important to you.',
    'What is one familiar thing you would like to remember today?',
    'What is a favorite meal, song, or family tradition?',
  ];
  const exerciseDoneToday = exercise.completedDate === today;
  const routineReminders = reminders.filter((reminder) => reminder.title.startsWith('Familiar routine:'));
  const activePerson = people.find((person) => person.id === activePersonId) ?? null;

  useEffect(() => {
    const updateDay = () => setToday(new Date().toLocaleDateString());
    const timer = window.setInterval(updateDay, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const addPerson = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!personDraft.name.trim() || !personDraft.relationship.trim()) return;
    setPeople((current) => [...current, { id: crypto.randomUUID(), ...personDraft, name: personDraft.name.trim(), relationship: personDraft.relationship.trim() }]);
    setPersonDraft({ name: '', relationship: '', photo: '' });
    setFormMessage('Family profile saved on this device.');
  };

  const addJournalEntry = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = journalDraft.trim();
    if (!text) return;
    setJournal((current) => [{ id: crypto.randomUUID(), date: new Date().toISOString(), text }, ...current]);
    setJournalDraft('');
    setFormMessage('Journal entry saved on this device.');
  };

  const addRoutineReminder = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const place = routineDraft.place.trim();
    const routine = routineDraft.routine.trim();
    if (!place || !routine) return;
    setReminders((current) => [...current, {
      id: crypto.randomUUID(),
      title: `Familiar routine: ${routine} — ${place}`,
      category: 'Daily task',
      time: routineDraft.time,
      repeat: routineDraft.repeat,
      done: false,
    }]);
    setRoutineDraft({ place: '', routine: '', time: '09:00', repeat: 'Daily' });
    setFormMessage('Routine reminder added to Care Hub on this device.');
  };

  const completeExercise = () => {
    setExercise({ completedDate: today, prompt: exercisePrompts[exercisePromptIndex], response: exercise.response.trim() });
  };

  const deletePerson = (personId: string) => {
    setPeople((current) => current.filter((person) => person.id !== personId));
    if (activePersonId === personId) setActivePersonId(null);
  };

  const readPhoto = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFormMessage('Choose an image file for the family profile.');
      return;
    }
    if (file.size > 1024 * 1024) {
      setFormMessage('Choose an image smaller than 1 MB to save it on this device.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPersonDraft((current) => ({ ...current, photo: reader.result as string }));
      else setFormMessage('The image could not be read. Try another image.');
    };
    reader.onerror = () => setFormMessage('The image could not be read. Try another image.');
    reader.readAsDataURL(file);
  };

  return <div className="space-y-6">
    <PageTitle eyebrow="Memory Assistance" title="Familiar people, places & routines" text="A private, simple reference space for the person and their supporters. Information is entered by the person or someone they trust." />
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900"><strong>Privacy note:</strong> Details and photos are stored in this browser only. Do not enter information on a shared or public device. This card is user-entered and is not a medical record or emergency service.</div>
    {storageErrors.map((error) => <div key={error} role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{error}</div>)}
    {formMessage && <p role="status" className="rounded-xl bg-mb-50 p-3 text-sm text-mb-800">{formMessage}</p>}

    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div><h2 className="text-xl font-extrabold">Who is this?</h2><p className="mt-1 text-sm text-slate-500">Save names and relationships for familiar people.</p></div>
      {people.length === 0 ? <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">No family profiles saved yet. Add a photo and name below to create a personal reference.</p> : <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{people.map((person) => <article key={person.id} className={`rounded-2xl border p-4 ${activePersonId === person.id ? 'border-mb-400 bg-mb-50' : 'border-slate-200'}`}><button onClick={() => setActivePersonId(activePersonId === person.id ? null : person.id)} aria-pressed={activePersonId === person.id} className="w-full text-left">{person.photo ? <img src={person.photo} alt={person.name} className="h-40 w-full rounded-xl object-cover" /> : <div className="flex h-40 items-center justify-center rounded-xl bg-mb-50 text-5xl text-mb-700">{person.name.charAt(0).toUpperCase()}</div>}<div className="mt-3 text-lg font-extrabold">{person.name}</div><div className="text-sm text-slate-500">{person.relationship}</div></button>{activePersonId === person.id && <p role="status" className="mt-3 rounded-xl bg-white p-3 text-sm font-semibold text-mb-800">This is {person.name}, your {person.relationship.toLowerCase()}.</p>}<button onClick={() => deletePerson(person.id)} className="mt-3 text-xs font-bold text-rose-700">Remove profile</button></article>)}</div>}
      <form onSubmit={addPerson} className="mt-5 grid gap-3 rounded-2xl bg-slate-50 p-4 sm:grid-cols-2">
        <label className="text-xs font-bold text-slate-600">Name<input required maxLength={60} value={personDraft.name} onChange={(event) => setPersonDraft({ ...personDraft, name: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm" /></label>
        <label className="text-xs font-bold text-slate-600">Relationship<input required maxLength={60} placeholder="e.g. Daughter, friend" value={personDraft.relationship} onChange={(event) => setPersonDraft({ ...personDraft, relationship: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm" /></label>
        <label className="text-xs font-bold text-slate-600">Photo (optional, max 1 MB)<input type="file" accept="image/*" onChange={(event) => readPhoto(event.target.files?.[0])} className="mt-1 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm" /></label>
        {personDraft.photo && <img src={personDraft.photo} alt="Selected profile preview" className="h-20 w-20 rounded-xl object-cover" />}
        <button className="rounded-xl bg-mb-600 px-4 py-3 text-sm font-bold text-white sm:col-span-2 sm:justify-self-start">Save family profile</button>
      </form>
    </section>

    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-xl font-extrabold">Personal information card</h2>
      <p className="mt-1 text-sm text-slate-500">Enter only details the person or caregiver chooses to keep here.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="text-xs font-bold text-slate-600">Name<input value={personalCard.name} onChange={(event) => setPersonalCard({ ...personalCard, name: event.target.value })} placeholder="Preferred name" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm" /></label>
        <label className="text-xs font-bold text-slate-600">Emergency contact<input value={personalCard.emergencyContact} onChange={(event) => setPersonalCard({ ...personalCard, emergencyContact: event.target.value })} placeholder="Name and phone, entered by you" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm" /></label>
        <label className="text-xs font-bold text-slate-600">Allergies<textarea value={personalCard.allergies} onChange={(event) => setPersonalCard({ ...personalCard, allergies: event.target.value })} rows={3} placeholder="User/caregiver-entered information; verify with a clinician" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm" /></label>
        <label className="text-xs font-bold text-slate-600">Other important information<textarea value={personalCard.importantInformation} onChange={(event) => setPersonalCard({ ...personalCard, importantInformation: event.target.value })} rows={3} placeholder="Communication preferences or other useful details" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm" /></label>
      </div>
      <p className="mt-3 text-xs text-slate-500">These details are not transmitted to emergency services or clinicians. For urgent needs, contact local emergency services directly.</p>
    </section>

    <div className="grid gap-5 lg:grid-cols-2">
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-xl font-extrabold">Daily memory exercise</h2>
        <p className="mt-1 text-sm text-slate-500">A gentle personal reflection, not a test or assessment.</p>
        <div className="mt-4 rounded-2xl bg-mb-50 p-4"><div className="text-xs font-bold uppercase tracking-widest text-mb-700">Today’s prompt</div><p className="mt-2 text-lg font-extrabold">{exerciseDoneToday ? exercise.prompt : exercisePrompts[exercisePromptIndex]}</p></div>
        {exerciseDoneToday ? <div role="status" className="mt-4 rounded-xl bg-mb-50 p-4 text-sm font-bold text-mb-800">Completed today. Come back tomorrow for another reflection.</div> : <><textarea aria-label="Your reflection" maxLength={500} value={exercise.response} onChange={(event) => setExercise({ ...exercise, response: event.target.value })} rows={3} placeholder="Write a thought, or leave this blank and simply reflect…" className="mt-3 w-full rounded-xl border border-slate-200 p-3 text-sm" /><div className="mt-3 flex flex-wrap gap-2"><button onClick={completeExercise} className="rounded-xl bg-mb-600 px-4 py-3 text-sm font-bold text-white">Mark exercise complete</button><button onClick={() => { setExercisePromptIndex((index) => (index + 1) % exercisePrompts.length); setExercise({ ...exercise, response: '' }); }} className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold">Another prompt</button></div></>}
      </section>
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-xl font-extrabold">Diary / journal</h2>
        <form onSubmit={addJournalEntry} className="mt-3"><label htmlFor="memory-journal-entry" className="text-xs font-bold text-slate-600">A note for today</label><textarea id="memory-journal-entry" required maxLength={2000} value={journalDraft} onChange={(event) => setJournalDraft(event.target.value)} rows={4} placeholder="Write a thought, a memory, or something to remember…" className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-sm" /><button className="mt-2 rounded-xl bg-mb-600 px-4 py-3 text-sm font-bold text-white">Save journal entry</button></form>
        <div className="mt-4 max-h-72 space-y-2 overflow-y-auto">{journal.map((entry) => <article key={entry.id} className="rounded-2xl bg-slate-50 p-4"><div className="text-xs font-bold text-slate-500">{new Date(entry.date).toLocaleString()}</div><p className="mt-2 whitespace-pre-wrap text-sm">{entry.text}</p><button onClick={() => setJournal((current) => current.filter((item) => item.id !== entry.id))} className="mt-2 text-xs font-bold text-rose-700">Delete entry</button></article>)}{journal.length === 0 && <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-500">Your saved entries will appear here.</p>}</div>
      </section>
    </div>

    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-xl font-extrabold">Familiar places & routines</h2>
      <p className="mt-1 text-sm text-slate-500">Create a reminder to help remember a familiar destination or daily routine. These reminders also appear in Care Hub.</p>
      <form onSubmit={addRoutineReminder} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <label className="text-xs font-bold text-slate-600">Routine<input required maxLength={80} value={routineDraft.routine} onChange={(event) => setRoutineDraft({ ...routineDraft, routine: event.target.value })} placeholder="e.g. Morning walk" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm" /></label>
        <label className="text-xs font-bold text-slate-600">Place<input required maxLength={80} value={routineDraft.place} onChange={(event) => setRoutineDraft({ ...routineDraft, place: event.target.value })} placeholder="e.g. Community garden" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm" /></label>
        <label className="text-xs font-bold text-slate-600">Time<input required type="time" value={routineDraft.time} onChange={(event) => setRoutineDraft({ ...routineDraft, time: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm" /></label>
        <label className="text-xs font-bold text-slate-600">Repeat<select value={routineDraft.repeat} onChange={(event) => setRoutineDraft({ ...routineDraft, repeat: event.target.value as Reminder['repeat'] })} className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm">{['Daily','Weekly','Monthly'].map((value) => <option key={value}>{value}</option>)}</select></label>
        <button className="self-end rounded-xl bg-mb-600 px-4 py-3 text-sm font-bold text-white">Add routine reminder</button>
      </form>
      <div className="mt-4 space-y-2">{routineReminders.map((reminder) => <div key={reminder.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-50 p-4"><div><div className="font-bold">{reminder.title.replace('Familiar routine: ', '')}</div><div className="mt-1 text-xs text-slate-500">{reminder.time} · {reminder.repeat}</div></div><button onClick={() => setReminders((current) => current.filter((item) => item.id !== reminder.id))} className="text-xs font-bold text-rose-700">Remove</button></div>)}{routineReminders.length === 0 && <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-500">No familiar-place reminders yet.</p>}</div>
    </section>
  </div>;
}

function LocationConsentPanel({ locationShare, bothLocationConsented, locationMessage, onConsentChange, onShareLocation, caregiverMode = false }: {
  locationShare: LocationShare;
  bothLocationConsented: boolean;
  locationMessage: string;
  onConsentChange: (enabled: boolean) => void;
  onShareLocation: () => void;
  caregiverMode?: boolean;
}) {
  return <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
    <h2 className="text-lg font-extrabold">Optional location sharing</h2>
    <p className="mt-1 text-sm leading-6 text-slate-500">Location is off by default. Both people must agree. The resident must then explicitly request their current location; revoking either consent removes the locally saved coordinates.</p>
    <div className="mt-4 grid gap-3 sm:grid-cols-2">
      <label className="flex items-start gap-3 rounded-2xl border border-slate-200 p-4">
        <input type="checkbox" checked={locationShare.residentConsented} disabled={caregiverMode} onChange={(event) => !caregiverMode && onConsentChange(event.target.checked)} className="mt-1 h-5 w-5 accent-teal-700" />
        <span><span className="block text-sm font-bold">Resident consent</span><span className="mt-1 block text-xs text-slate-500">{locationShare.residentConsented ? 'Enabled in resident view' : 'Not enabled'}</span></span>
      </label>
      <label className="flex items-start gap-3 rounded-2xl border border-slate-200 p-4">
        <input type="checkbox" checked={locationShare.caregiverConsented} disabled={!caregiverMode} onChange={(event) => caregiverMode && onConsentChange(event.target.checked)} className="mt-1 h-5 w-5 accent-teal-700" />
        <span><span className="block text-sm font-bold">Caregiver consent</span><span className="mt-1 block text-xs text-slate-500">{locationShare.caregiverConsented ? 'Enabled in caregiver view' : 'Not enabled'}</span></span>
      </label>
    </div>
    {caregiverMode && locationShare.lastLocation && bothLocationConsented && <div className="mt-4 rounded-2xl bg-mb-50 p-4 text-sm"><div className="font-bold">Last resident-shared location</div><div className="mt-1 break-all text-slate-700">{locationShare.lastLocation.latitude.toFixed(5)}, {locationShare.lastLocation.longitude.toFixed(5)}</div><div className="mt-1 text-xs text-slate-500">Recorded {new Date(locationShare.lastLocation.recordedAt).toLocaleString()} · demo data on this device only</div></div>}
    {!caregiverMode && <button type="button" disabled={!bothLocationConsented} onClick={onShareLocation} className="mt-4 min-h-12 rounded-xl bg-mb-600 px-4 py-3 text-sm font-bold text-white enabled:hover:bg-mb-700 disabled:cursor-not-allowed disabled:bg-slate-300">Share current location</button>}
    {locationMessage && <p role="status" className="mt-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">{locationMessage}</p>}
    <p className="mt-3 text-xs leading-5 text-slate-500">Prototype limitation: location is saved only in this browser and is not transmitted to another device or server. Switching demo roles is not identity verification or production consent management.</p>
  </div>;
}

function CareHubPage({ caregiverMode = false }: { caregiverMode?: boolean }) {
  const [tab, setTab] = useState<'Reminders' | 'Medicine' | 'Progress' | 'Care team' | 'Caregiver Mode'>(caregiverMode ? 'Caregiver Mode' : 'Reminders');
  const [reminders, setReminders, reminderStorageError] = useStoredState<Reminder[]>('mindbridge-care-reminders-v1', reminderSeed);
  const [medicines, setMedicines, medicineStorageError] = useStoredState<Medicine[]>('mindbridge-care-medicines-v1', []);
  const [appointments, setAppointments, appointmentStorageError] = useStoredState<CareAppointment[]>('mindbridge-care-appointments-v1', [
    { id: 'a1', provider: 'Dr. Patel — demo appointment', date: '', time: '', attended: false },
  ]);
  const [reminderTitle, setReminderTitle] = useState('');
  const [reminderCategory, setReminderCategory] = useState<ReminderCategory>('Daily task');
  const [reminderDate, setReminderDate] = useState('');
  const [reminderTime, setReminderTime] = useState('09:00');
  const [reminderRepeat, setReminderRepeat] = useState<Reminder['repeat']>('Daily');
  const [medicineDraft, setMedicineDraft] = useState({ name: '', dosage: '', timing: '', purpose: '', foodInstructions: '', verifiedBy: '', photo: '' });
  const [appointmentDraft, setAppointmentDraft] = useState({ provider: '', date: '', time: '' });
  const [period, setPeriod] = useState<'This Week' | 'This Month'>('This Week');
  const [editingReminderId, setEditingReminderId] = useState<string | null>(null);
  const [locationShare, setLocationShare, locationStorageError] = useStoredState<LocationShare>('mindbridge-location-consent-v1', { residentConsented: false, caregiverConsented: false });
  const [locationMessage, setLocationMessage] = useState('');

  const doneCount = reminders.filter(isReminderDone).length;
  const doseCount = medicines.reduce((sum, medicine) => sum + medicine.taken + medicine.missed, 0);
  const takenCount = medicines.reduce((sum, medicine) => sum + medicine.taken, 0);
  const attendedAppointments = appointments.filter((appointment) => appointment.attended).length;
  const adherence = doseCount === 0 ? null : Math.round((takenCount / doseCount) * 100);
  const missedMedicines = medicines.filter((medicine) => medicine.missed >= 2);
  const overdueReminders = reminders.filter(isReminderOverdue);
  const today = new Date();
  const todayISO = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const upcomingAppointments = appointments.filter((appointment) => !appointment.attended && appointment.date && appointment.date >= todayISO).sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  const bothLocationConsented = locationShare.residentConsented && locationShare.caregiverConsented;
  const storageErrors = [reminderStorageError, medicineStorageError, appointmentStorageError, locationStorageError].filter(Boolean);

  const addReminder = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const title = reminderTitle.trim();
    if (!title) return;
    setReminders((current) => editingReminderId
      ? current.map((reminder) => reminder.id === editingReminderId ? { ...reminder, title, category: reminderCategory, dueDate: reminderDate, time: reminderTime, repeat: reminderRepeat } : reminder)
      : [...current, { id: crypto.randomUUID(), title, category: reminderCategory, dueDate: reminderDate, time: reminderTime, repeat: reminderRepeat, done: false }]);
    setEditingReminderId(null);
    setReminderTitle('');
    setReminderDate('');
    setReminderCategory('Daily task');
    setReminderTime('09:00');
    setReminderRepeat('Daily');
  };

  const startReminderEdit = (reminder: Reminder) => {
    setEditingReminderId(reminder.id);
    setReminderTitle(reminder.title);
    setReminderCategory(reminder.category);
    setReminderDate(reminder.dueDate ?? '');
    setReminderTime(reminder.time);
    setReminderRepeat(reminder.repeat);
    setTab('Reminders');
  };

  const updateLocationConsent = (key: 'residentConsented' | 'caregiverConsented', consented: boolean) => {
    setLocationShare((current) => {
      const next = { ...current, [key]: consented };
      if (!next.residentConsented || !next.caregiverConsented) delete next.lastLocation;
      return next;
    });
    setLocationMessage(consented ? 'Consent updated. Location is not accessed until both people agree and the resident selects Share current location.' : 'Consent withdrawn. Any locally saved location was removed.');
  };

  const shareCurrentLocation = () => {
    if (!bothLocationConsented) {
      setLocationMessage('Location sharing requires explicit consent from both the resident and caregiver.');
      return;
    }
    if (!navigator.geolocation) {
      setLocationMessage('This browser does not provide location access.');
      return;
    }
    setLocationMessage('Waiting for your device’s location permission…');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocationShare((current) => ({
          ...current,
          lastLocation: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            recordedAt: new Date().toISOString(),
          },
        }));
        setLocationMessage('Current location saved on this device for the consented demo. It has not been sent to a caregiver or server.');
      },
      (error) => {
        const reason = error.code === error.PERMISSION_DENIED ? 'Location permission was denied.' : error.code === error.POSITION_UNAVAILABLE ? 'Your device could not determine its location.' : 'The location request timed out.';
        setLocationMessage(`${reason} No location was saved.`);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
    );
  };

  const addMedicine = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMedicines((current) => [...current, { id: crypto.randomUUID(), ...medicineDraft, taken: 0, missed: 0 }]);
    setMedicineDraft({ name: '', dosage: '', timing: '', purpose: '', foodInstructions: '', verifiedBy: '', photo: '' });
  };

  const addAppointment = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const id = crypto.randomUUID();
    setAppointments((current) => [...current, { id, ...appointmentDraft, attended: false }]);
    setReminders((current) => [...current, {
      id: `appointment-${id}`,
      title: `${appointmentDraft.provider} appointment`,
      category: 'Appointment',
      dueDate: appointmentDraft.date,
      time: appointmentDraft.time,
      repeat: 'One time',
      done: false,
    }]);
    setAppointmentDraft({ provider: '', date: '', time: '' });
  };

  const shareProgressReport = () => {
    const report = [
      'MindBridge Health — demo progress report',
      `Period: ${period}`,
      `Reminders completed: ${doneCount} of ${reminders.length}`,
      `Medicine adherence: ${adherence === null ? 'No dose records yet' : `${adherence}%`}`,
      'Daily activities completed: 4 of 5 (sample activity data)',
      'Memory exercises completed: 5 (sample activity data)',
      `Appointments attended: ${attendedAppointments} of ${appointments.length}`,
      '',
      'Demo summary only; confirm records with the care team.',
    ].join('\n');
    const file = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'mindbridge-progress-report-demo.txt';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return <div className="space-y-6">
    <PageTitle eyebrow="Care Hub" title="Reminders, health information & connection" text="Keep everyday tasks and care-team-entered information in one easy-to-use place." />
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
      <strong>Prototype notice:</strong> Data is saved on this device only. Medication details must be entered and verified by a doctor or pharmacist. This demo does not send real reminders, notify caregivers, make calls, or provide medical advice.
    </div>
    {storageErrors.map((error) => <div key={error} role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{error}</div>)}

    <div className="flex gap-2 overflow-x-auto rounded-3xl border border-slate-200 bg-white p-3 shadow-sm">
      {(caregiverMode ? ['Caregiver Mode', 'Reminders', 'Medicine', 'Progress', 'Care team'] as const : ['Reminders', 'Medicine', 'Progress', 'Care team'] as const).map((item) =>
        <button key={item} onClick={() => setTab(item)} aria-pressed={tab === item} className={`shrink-0 rounded-2xl px-4 py-3 text-sm font-bold ${tab === item ? 'bg-mb-600 text-white' : 'text-slate-600 hover:bg-slate-50'}`}>{item}</button>
      )}
    </div>

    {tab === 'Caregiver Mode' && <section className="space-y-5">
      <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm leading-6 text-sky-900">
        <strong>Caregiver view · shared-device demo.</strong> Changes are saved in this browser and are not sent remotely. A production caregiver connection requires separate authenticated accounts, secure data sharing, and consent management.
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardCard icon="✅" title="Reminders completed" value={`${doneCount} / ${reminders.length}`} />
        <DashboardCard icon="🔔" title="Overdue reminders" value={String(overdueReminders.length)} />
        <DashboardCard icon="💊" title="Missed doses recorded" value={String(medicines.reduce((sum, medicine) => sum + medicine.missed, 0))} />
        <DashboardCard icon="📅" title="Upcoming appointments" value={String(upcomingAppointments.length)} />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3"><div><h2 className="text-lg font-extrabold">Reminder status</h2><p className="text-sm text-slate-500">Caregiver can review and edit shared-device demo reminders.</p></div><button onClick={() => { setEditingReminderId(null); setReminderTitle(''); setTab('Reminders'); }} className="rounded-xl bg-mb-600 px-3 py-2.5 text-sm font-bold text-white">Add reminder</button></div>
          <div className="mt-4 space-y-3">
            {reminders.map((reminder) => <div key={reminder.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-50 p-4">
              <div className="min-w-0"><div className="text-xs font-bold uppercase tracking-wider text-slate-500">{reminder.category} · {reminder.dueDate || 'Recurring'} · {reminder.time}</div><div className="mt-1 font-bold">{reminder.title}</div><div className={`mt-1 text-xs font-bold ${isReminderDone(reminder) ? 'text-mb-700' : isReminderOverdue(reminder) ? 'text-rose-700' : 'text-slate-500'}`}>{isReminderDone(reminder) ? 'Completed' : isReminderOverdue(reminder) ? 'Missed / overdue' : `Upcoming · ${reminder.repeat}`}</div></div>
              <div className="flex gap-2"><button onClick={() => startReminderEdit(reminder)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-700">Edit</button><button aria-label={`${isReminderDone(reminder) ? 'Mark incomplete' : 'Mark done'}: ${reminder.title}`} onClick={() => setReminders((current) => current.map((item) => {
                if (item.id !== reminder.id) return item;
                const nextDone = !isReminderDone(item);
                return { ...item, done: nextDone, completedAt: nextDone ? new Date().toISOString() : undefined };
              }))} className="rounded-xl bg-mb-600 px-3 py-2 text-sm font-bold text-white">{isReminderDone(reminder) ? 'Undo' : 'Done'}</button></div>
            </div>)}
            {reminders.length === 0 && <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">No reminders have been added.</p>}
          </div>
        </div>
        <div className="space-y-5">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-extrabold">Missed reminders and medicine</h2>
            {overdueReminders.length === 0 && medicines.every((medicine) => medicine.missed === 0) && <p className="mt-3 rounded-2xl bg-mb-50 p-4 text-sm text-mb-800">No overdue reminders or missed doses recorded.</p>}
            {overdueReminders.length > 0 && <div className="mt-3 space-y-2"><h3 className="text-sm font-bold text-rose-700">Overdue reminders</h3>{overdueReminders.map((reminder) => <div key={reminder.id} className="rounded-xl bg-rose-50 p-3 text-sm"><strong>{reminder.title}</strong><div className="mt-1 text-xs text-rose-800">{reminder.category} · {reminder.dueDate || 'Today'} at {reminder.time}</div></div>)}</div>}
            {medicines.filter((medicine) => medicine.missed > 0).length > 0 && <div className="mt-4 space-y-2"><h3 className="text-sm font-bold text-amber-800">Missed doses reported</h3>{medicines.filter((medicine) => medicine.missed > 0).map((medicine) => <div key={medicine.id} className={`rounded-xl p-3 text-sm ${medicine.missed >= 2 ? 'bg-rose-50 text-rose-900' : 'bg-amber-50 text-amber-900'}`}><strong>{medicine.name}</strong><div className="mt-1 text-xs">{medicine.missed} missed dose{medicine.missed === 1 ? '' : 's'} recorded{medicine.missed >= 2 ? ' · caregiver follow-up flag' : ''}</div></div>)}</div>}
            <p className="mt-3 text-xs leading-5 text-slate-500">This is an on-screen demo alert only; no caregiver notification is sent.</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-extrabold">Upcoming appointments</h2>
            {upcomingAppointments.length === 0 ? <p className="mt-3 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">No dated upcoming appointments. Add one in Care team.</p> : <div className="mt-3 space-y-2">{upcomingAppointments.map((appointment) => <div key={appointment.id} className="rounded-2xl bg-slate-50 p-4"><div className="font-bold">{appointment.provider}</div><div className="mt-1 text-sm text-slate-500">{appointment.date} at {appointment.time}</div></div>)}</div>}
            <button onClick={() => setTab('Care team')} className="mt-3 text-sm font-bold text-mb-700">Schedule or review appointments →</button>
          </div>
        </div>
      </div>
      <LocationConsentPanel locationShare={locationShare} bothLocationConsented={bothLocationConsented} locationMessage={locationMessage} onConsentChange={(enabled) => updateLocationConsent('caregiverConsented', enabled)} onShareLocation={shareCurrentLocation} caregiverMode />
    </section>}

    {tab === 'Reminders' && <section className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <DashboardCard icon="🔔" title="Reminders completed" value={`${doneCount} / ${reminders.length}`} />
        <DashboardCard icon="💊" title="Medicine reminders" value={String(reminders.filter((item) => item.category === 'Medicine').length)} />
        <DashboardCard icon="📅" title="Appointments" value={String(reminders.filter((item) => item.category === 'Appointment').length)} />
      </div>
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-extrabold">Today and upcoming</h2>
        <p className="mt-1 text-sm text-slate-500">Tap the large button when a task is complete.</p>
        <div className="mt-4 space-y-3">
          {reminders.length === 0 && <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">No reminders yet. Add one below.</p>}
          {reminders.map((reminder) => {
            const done = isReminderDone(reminder);
            return <div key={reminder.id} className={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center ${done ? 'border-mb-200 bg-mb-50/60' : 'border-slate-200'}`}>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold uppercase tracking-wider text-mb-700">{reminder.category}{reminder.dueDate ? ` · ${reminder.dueDate}` : ''} · {reminder.time}</div>
              <div className={`mt-1 text-base font-extrabold ${done ? 'text-slate-500 line-through' : ''}`}>{reminder.title}</div>
              <div className="mt-1 text-xs text-slate-500">Repeats: {reminder.repeat}</div>
            </div>
            <div className="flex flex-wrap gap-2">
            {caregiverMode && <button onClick={() => startReminderEdit(reminder)} className="min-h-14 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700">Edit</button>}
            <button aria-label={`${done ? 'Mark incomplete' : 'Mark done'}: ${reminder.title}`} onClick={() => setReminders((current) => current.map((item) => {
              if (item.id !== reminder.id) return item;
              const nextDone = !isReminderDone(item);
              return { ...item, done: nextDone, completedAt: nextDone ? new Date().toISOString() : undefined };
            }))} className={`min-h-14 rounded-2xl px-6 text-base font-black shadow-sm ${done ? 'border border-slate-200 bg-white text-slate-700' : 'bg-mb-600 text-white hover:bg-mb-700'}`}>{done ? 'Undo' : 'Done'}</button></div>
          </div>;
          })}
        </div>
      </div>
      <form onSubmit={addReminder} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-extrabold">{editingReminderId ? 'Edit reminder' : 'Add a reminder'}</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="text-xs font-bold text-slate-600 sm:col-span-2">Reminder title<input required maxLength={100} value={reminderTitle} onChange={(event) => setReminderTitle(event.target.value)} placeholder="e.g. Take a short walk" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm" /></label>
          <label className="text-xs font-bold text-slate-600">Type<select value={reminderCategory} onChange={(event) => setReminderCategory(event.target.value as ReminderCategory)} className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm">{['Medicine','Appointment','Daily task','Water','Meal','Birthday / event'].map((category) => <option key={category}>{category}</option>)}</select></label>
          <label className="text-xs font-bold text-slate-600">Date (optional)<input type="date" value={reminderDate} onChange={(event) => setReminderDate(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm" /></label>
          <label className="text-xs font-bold text-slate-600">Time<input required type="time" value={reminderTime} onChange={(event) => setReminderTime(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm" /></label>
          <label className="text-xs font-bold text-slate-600">Repeats<select value={reminderRepeat} onChange={(event) => setReminderRepeat(event.target.value as Reminder['repeat'])} className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm">{['One time','Daily','Weekly','Monthly','Yearly'].map((repeat) => <option key={repeat}>{repeat}</option>)}</select></label>
          <button className="self-end rounded-xl bg-mb-600 px-4 py-3 text-sm font-bold text-white hover:bg-mb-700">{editingReminderId ? 'Save changes' : 'Add reminder'}</button>
          {editingReminderId && <button type="button" onClick={() => { setEditingReminderId(null); setReminderTitle(''); setReminderDate(''); }} className="self-end rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700">Cancel edit</button>}
        </div>
      </form>
      {!caregiverMode && <LocationConsentPanel locationShare={locationShare} bothLocationConsented={bothLocationConsented} locationMessage={locationMessage} onConsentChange={(enabled) => updateLocationConsent('residentConsented', enabled)} onShareLocation={shareCurrentLocation} />}
    </section>}

    {tab === 'Medicine' && <section className="space-y-5">
      {missedMedicines.length > 0 && <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm leading-6 text-rose-900"><strong>Caregiver follow-up needed (demo):</strong> repeated missed-dose records were marked for {missedMedicines.map((medicine) => medicine.name).join(', ')}. This prototype displays an alert only; it does not send a notification.</div>}
      <div className="rounded-3xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">Only add instructions provided and verified by the person named below. Do not use this demo to decide whether to start, stop, or change a medicine.</div>
      <div className="space-y-3">
        {medicines.length === 0 && <div className="rounded-3xl border border-slate-200 bg-white p-6 text-center"><div className="text-lg font-extrabold">No verified medicine information added</div><p className="mt-2 text-sm text-slate-500">A doctor or pharmacist can enter the details below. No medication advice is generated by this app.</p></div>}
        {medicines.map((medicine) => <article key={medicine.id} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row">
            {medicine.photo ? <img src={medicine.photo} alt={`Photo of ${medicine.name}`} className="h-24 w-24 rounded-2xl border border-slate-200 object-cover" /> : <div aria-label="No medicine photo provided" className="flex h-24 w-24 items-center justify-center rounded-2xl bg-mb-50 text-3xl">💊</div>}
            <div className="flex-1">
              <div className="flex flex-wrap items-start justify-between gap-2"><div><h2 className="text-xl font-extrabold">{medicine.name}</h2><p className="mt-1 text-sm font-semibold text-mb-700">{medicine.dosage} · {medicine.timing}</p></div><span className="rounded-full bg-mb-50 px-3 py-1 text-xs font-bold text-mb-800">Verified by {medicine.verifiedBy}</span></div>
              <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2"><p><strong>For:</strong> {medicine.purpose}</p><p><strong>Food instructions:</strong> {medicine.foodInstructions}</p></div>
              <div className="mt-4 flex flex-wrap gap-2"><button onClick={() => setMedicines((current) => current.map((item) => item.id === medicine.id ? { ...item, taken: item.taken + 1 } : item))} className="min-h-12 rounded-xl bg-mb-600 px-4 py-3 text-sm font-black text-white">Medicine taken</button><button onClick={() => setMedicines((current) => current.map((item) => item.id === medicine.id ? { ...item, missed: item.missed + 1 } : item))} className="min-h-12 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700">Mark dose missed</button><span className="self-center text-xs text-slate-500">Recorded: {medicine.taken} taken · {medicine.missed} missed</span></div>
            </div>
          </div>
        </article>)}
      </div>
      <form onSubmit={addMedicine} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-extrabold">Add verified medicine information</h2>
        <p className="mt-1 text-sm text-slate-500">Enter exactly what a doctor or pharmacist has verified for this person.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-bold text-slate-600">Medicine name<input required value={medicineDraft.name} onChange={(event) => setMedicineDraft({ ...medicineDraft, name: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm" /></label>
          <label className="text-xs font-bold text-slate-600">Photo (optional)<input type="file" accept="image/*" onChange={(event) => { const file = event.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => setMedicineDraft((draft) => ({ ...draft, photo: typeof reader.result === 'string' ? reader.result : '' })); reader.readAsDataURL(file); }} className="mt-1 block w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" /></label>
          <label className="text-xs font-bold text-slate-600">Dosage<input required value={medicineDraft.dosage} onChange={(event) => setMedicineDraft({ ...medicineDraft, dosage: event.target.value })} placeholder="As verified by the care professional" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm" /></label>
          <label className="text-xs font-bold text-slate-600">Timing<input required value={medicineDraft.timing} onChange={(event) => setMedicineDraft({ ...medicineDraft, timing: event.target.value })} placeholder="As verified by the care professional" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm" /></label>
          <label className="text-xs font-bold text-slate-600">What it is for<input required value={medicineDraft.purpose} onChange={(event) => setMedicineDraft({ ...medicineDraft, purpose: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm" /></label>
          <label className="text-xs font-bold text-slate-600">Before/after food instructions<input required value={medicineDraft.foodInstructions} onChange={(event) => setMedicineDraft({ ...medicineDraft, foodInstructions: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm" /></label>
          <label className="text-xs font-bold text-slate-600">Verified by (doctor or pharmacist)<input required value={medicineDraft.verifiedBy} onChange={(event) => setMedicineDraft({ ...medicineDraft, verifiedBy: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm" /></label>
          <button className="self-end rounded-xl bg-mb-600 px-4 py-3 text-sm font-bold text-white hover:bg-mb-700">Save verified information</button>
        </div>
      </form>
    </section>}

    {tab === 'Progress' && <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-extrabold">Progress at a glance</h2><p className="text-sm text-slate-500">Simple activity summaries, not a clinical assessment.</p></div><div className="flex rounded-xl border border-slate-200 bg-white p-1">{(['This Week','This Month'] as const).map((option) => <button key={option} aria-pressed={period === option} onClick={() => setPeriod(option)} className={`rounded-lg px-3 py-2 text-sm font-bold ${period === option ? 'bg-mb-600 text-white' : 'text-slate-600'}`}>{option}</button>)}</div></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <DashboardCard icon="✅" title={`${period} reminders done`} value={String(doneCount)} />
        <DashboardCard icon="💊" title="Medicine adherence" value={adherence === null ? 'No data' : `${adherence}%`} />
        <DashboardCard icon="✦" title="Daily activities" value="4 / 5" delta="Sample data" />
        <DashboardCard icon="🧠" title="Memory exercises" value="5" delta="Sample data" />
        <DashboardCard icon="📅" title="Appointments attended" value={`${attendedAppointments} / ${appointments.length}`} />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><h3 className="text-lg font-extrabold">Reminder completion</h3><p className="mt-1 text-xs text-slate-500">{period} view · demo activity summary</p><div className="mt-5 grid h-44 grid-cols-7 items-end gap-2">{(period === 'This Week' ? [42, 64, 48, 78, 56, 86, Math.min(100, doneCount * 20)] : [54, 62, 72, 59, 81, 68, Math.min(100, doneCount * 20)]).map((height, index) => <div key={index} className="flex h-full flex-col items-center justify-end gap-2"><div className="w-full rounded-t-lg bg-mb-500" style={{ height: `${height}%` }} /><span className="text-[10px] font-semibold text-slate-400">{period === 'This Week' ? ['M','T','W','T','F','S','S'][index] : `W${index + 1}`}</span></div>)}</div></div>
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><h3 className="text-lg font-extrabold">Medicine record</h3><p className="mt-1 text-xs text-slate-500">Based on confirmations recorded in this demo</p>{adherence === null ? <div className="mt-5 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">No doses recorded yet. Add verified medicine information and record doses to see adherence.</div> : <><div className="mt-5 flex items-end gap-3"><div className="text-4xl font-black text-mb-700">{adherence}%</div><div className="pb-1 text-sm text-slate-500">{takenCount} taken of {doseCount} recorded doses</div></div><div className="mt-4 h-3 rounded-full bg-slate-100"><div className="h-3 rounded-full bg-mb-500" style={{ width: `${adherence}%` }} /></div></>}</div>
      </div>
      <div className="flex flex-wrap gap-2"><button onClick={shareProgressReport} className="rounded-xl bg-mb-600 px-4 py-3 text-sm font-bold text-white hover:bg-mb-700">Download progress report</button><a href={`mailto:?subject=${encodeURIComponent('MindBridge demo progress report')}&body=${encodeURIComponent(`Reminders completed: ${doneCount} of ${reminders.length}\nMedicine adherence: ${adherence === null ? 'No dose records yet' : `${adherence}%`}\nDaily activities completed: 4 of 5 (sample activity data)\nMemory exercises completed: 5 (sample activity data)\nAppointments attended: ${attendedAppointments} of ${appointments.length}\n\nDemo summary only; confirm records with the care team.`)}`} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700">Share report by email</a></div>
    </section>}

    {tab === 'Care team' && <section className="space-y-5">
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">Contact details shown here are fictional demo numbers. Replace them with verified contacts before any real use. The prototype cannot place a video call or send records to a doctor.</div>
      <div className="grid gap-4 md:grid-cols-2">
        {[{ name: 'Dr. Asha Patel', role: 'Primary care · demo contact', phone: '+1 (202) 555-0101' }, { name: 'Jordan Lee', role: 'Caregiver · demo contact', phone: '+1 (202) 555-0102' }].map((contact) => <article key={contact.name} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center gap-3"><div className="flex h-12 w-12 items-center justify-center rounded-full bg-mb-50 text-lg font-black text-mb-700">{contact.name.split(' ').map((part) => part[0]).join('')}</div><div><h2 className="font-extrabold">{contact.name}</h2><p className="text-xs text-slate-500">{contact.role}</p></div></div><div className="mt-4 flex flex-wrap gap-2"><a href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`} className="rounded-xl bg-mb-600 px-4 py-3 text-sm font-bold text-white">Call {contact.name.split(' ').filter((part) => part !== 'Dr.')[0]}</a><button onClick={() => window.alert('Video consultation is a demo action and is not connected to a clinician.')} className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700">Video consultation</button></div></article>)}
      </div>
      <form onSubmit={addAppointment} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-extrabold">Schedule an appointment</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          <label className="text-xs font-bold text-slate-600 sm:col-span-2">Doctor or clinic<input required value={appointmentDraft.provider} onChange={(event) => setAppointmentDraft({ ...appointmentDraft, provider: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm" /></label>
          <label className="text-xs font-bold text-slate-600">Date<input required type="date" value={appointmentDraft.date} onChange={(event) => setAppointmentDraft({ ...appointmentDraft, date: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm" /></label>
          <label className="text-xs font-bold text-slate-600">Time<input required type="time" value={appointmentDraft.time} onChange={(event) => setAppointmentDraft({ ...appointmentDraft, time: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm" /></label>
          <button className="rounded-xl bg-mb-600 px-4 py-3 text-sm font-bold text-white sm:col-span-4 sm:justify-self-start">Save appointment reminder</button>
        </div>
      </form>
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="text-lg font-extrabold">Appointments</h2><div className="mt-3 space-y-2">{appointments.map((appointment) => <div key={appointment.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-50 p-4"><div><div className="font-bold">{appointment.provider}</div><div className="text-xs text-slate-500">{appointment.date && appointment.time ? `${appointment.date} at ${appointment.time}` : 'Sample appointment reminder'}</div></div><button aria-pressed={appointment.attended} onClick={() => setAppointments((current) => current.map((item) => item.id === appointment.id ? { ...item, attended: !item.attended } : item))} className={`rounded-xl px-3 py-2 text-xs font-bold ${appointment.attended ? 'bg-mb-100 text-mb-800' : 'border border-slate-200 bg-white text-slate-700'}`}>{appointment.attended ? 'Attended' : 'Mark attended'}</button></div>)}</div></div>
      <a href="tel:+12025550199" className="flex min-h-16 items-center justify-center rounded-2xl bg-rose-700 px-5 py-4 text-center text-lg font-black text-white shadow-sm">Emergency contact · demo number only</a>
      <p className="text-xs leading-5 text-slate-500">This emergency button uses a fictional placeholder number. In a real emergency, use your local emergency service directly. Configure and verify a local emergency contact before deploying this app.</p>
    </section>}
  </div>;
}

function MusicPage() {
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(32);
  const audioContextRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const intervalRef = useRef<number | null>(null);

  const playTone = useCallback((frequency: number) => {
    const AudioCtor = window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return;

    const context = audioContextRef.current ?? new AudioCtor();
    audioContextRef.current = context;

    const gain = gainNodeRef.current ?? context.createGain();
    gainNodeRef.current = gain;
    gain.gain.value = 0.04;
    gain.connect(context.destination);

    const oscillator = context.createOscillator();
    const tremolo = context.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    tremolo.gain.value = 0.08;
    oscillator.connect(tremolo);
    tremolo.connect(gain);

    const startTime = context.currentTime;
    oscillator.start(startTime);
    oscillator.stop(startTime + 0.5);
  }, []);

  useEffect(() => {
    if (!playing) {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    const id = window.setInterval(() => {
      setProgress((p) => (p >= 100 ? 0 : p + 1));
      const selectedTrack = musicTracks[current];
      const nextFrequency = selectedTrack.notes[Math.floor(Math.random() * selectedTrack.notes.length)];
      playTone(nextFrequency);
    }, 450);

    intervalRef.current = id;
    return () => window.clearInterval(id);
  }, [current, playTone, playing]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        void audioContextRef.current.close();
      }
    };
  }, []);

  const selectedTrack = musicTracks[current];

  return <div className="space-y-6"><PageTitle eyebrow="Music" title="Sing-Along" text="Large, simple controls and gentle audio feedback for familiar favorites. This demo plays soft tones in-browser without external media." />
    <div className="grid gap-5 lg:grid-cols-[.65fr_1.35fr]"><div className="rounded-[2rem] border border-slate-200 bg-gradient-to-br from-mb-50 to-white p-7 shadow-soft"><div className="mx-auto flex h-52 w-52 items-center justify-center rounded-full border-[18px] border-white bg-mb-100 shadow-sm"><div className="text-center"><div className="text-5xl">♫</div><div className="mt-2 text-xs font-black uppercase tracking-widest text-mb-700">{playing ? 'Playing' : 'Ready'}</div></div></div><div className="mt-7 text-center"><div className="text-xs font-bold uppercase tracking-widest text-slate-400">Now selected</div><div className="mt-2 text-xl font-black">{selectedTrack.title}</div><div className="mt-1 text-xs font-semibold uppercase tracking-[.18em] text-mb-700">{selectedTrack.mood}</div><div className="mt-4 h-2 rounded-full bg-white"><div className="h-2 rounded-full bg-mb-500" style={{ width: `${progress}%` }} /></div><div className="mt-2 text-xs font-semibold text-slate-400">{progress}% • live demo playback</div></div><div className="mt-5 flex items-center justify-center gap-3"><button aria-label="Previous track" onClick={() => { setCurrent((c) => (c - 1 + musicTracks.length) % musicTracks.length); setProgress(18); }} className="flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-white text-xl">⏮</button><button aria-label={playing ? 'Pause playback' : 'Start playback'} onClick={() => { setPlaying((p) => !p); setProgress((p) => (p === 0 ? 10 : p)); }} className="flex h-14 w-14 items-center justify-center rounded-full bg-mb-600 text-xl text-white shadow-sm">{playing ? 'Ⅱ' : '▶'}</button><button aria-label="Next track" onClick={() => { setCurrent((c) => (c + 1) % musicTracks.length); setProgress(18); }} className="flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-white text-xl">⏭</button></div></div>
    <div className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><div><h2 className="text-lg font-extrabold">Favorites</h2><p className="text-sm text-slate-400">Choose a familiar song</p></div><span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700">♡ 4 saved</span></div><div className="mt-4 space-y-2">{musicTracks.map((track, index) => <button key={track.title} onClick={() => { setCurrent(index); setProgress(18); setPlaying(true); }} className={`flex w-full items-center gap-3 rounded-2xl border p-4 text-left ${current === index ? 'border-mb-200 bg-mb-50' : 'border-slate-200 bg-white hover:bg-slate-50'}`}><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-mb-700 shadow-sm">♫</div><div className="min-w-0 flex-1"><div className="truncate text-sm font-extrabold">{track.title}</div><div className="mt-0.5 text-xs text-slate-400">{track.mood}</div></div>{current === index && <span className="text-xs font-black text-mb-700">Selected</span>}</button>)}</div></div></div>
  </div>;
}

function MemoryLibraryPage() {
  const [tab, setTab] = useState('Photos');
  const tabs = ['Photos','Music','Stories','Memories'];
  return <div className="space-y-6"><PageTitle eyebrow="Shared Memory Library" title="Familiar things, close by." text="A shared space for authorized family members and care teams to browse photos, music, stories and memories." />
    <div className="rounded-3xl border border-slate-200 bg-white p-3 shadow-sm"><div className="flex gap-2 overflow-x-auto">{tabs.map(t => <button key={t} onClick={() => setTab(t)} className={`rounded-2xl px-4 py-2.5 text-sm font-bold ${tab === t ? 'bg-mb-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}>{t}</button>)}</div></div>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({length:8},(_,i) => <div key={i} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"><div className={`flex h-40 items-end justify-between p-4 ${['bg-mb-100','bg-sky-100','bg-amber-100','bg-violet-100'][i%4]}`}><span className="rounded-lg bg-white/80 px-2 py-1 text-[10px] font-black">{tab}</span><span className="text-2xl">{['☀','♥','🌿','☕'][i%4]}</span></div><div className="p-4"><div className="text-sm font-extrabold">{['Sunday garden','Family lunch','Summer picnic','Morning tea'][i%4]}</div><div className="mt-1 text-xs text-slate-400">Shared memory • {i+1} item{ i ? 's' : '' }</div><button onClick={() => alert('Preview opened in demo mode.')} className="mt-3 text-xs font-bold text-mb-700">Preview →</button></div></div>)}</div>
  </div>;
}

function ResidentsPage({ onNavigate }: { onNavigate: (v: View) => void }) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Resident | null>(null);
  const [filter, setFilter] = useState('All');
  const filtered = useMemo(() => residents.filter(r => (filter === 'All' || r.alert === filter) && r.name.toLowerCase().includes(query.toLowerCase())), [query,filter]);
  return <div className="space-y-6"><PageTitle eyebrow="Residents" title="Resident overview" text="Use engagement indicators, activity trends and participation patterns as care coordination context—not diagnosis." action={<div className="flex gap-2"><button onClick={() => onNavigate('careplans')} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-bold">Care plans</button><button onClick={() => onNavigate('alerts')} className="rounded-xl bg-mb-600 px-3 py-2.5 text-sm font-bold text-white">Alerts</button></div>} />
    <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm"><div className="flex flex-col gap-3 md:flex-row"><div className="flex-1"><input value={query} onChange={e=>setQuery(e.target.value)} aria-label="Search residents" placeholder="Search residents..." className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-mb-300" /></div><div className="flex gap-2">{['All','Review','Attention'].map(f => <button key={f} onClick={()=>setFilter(f)} className={`rounded-2xl px-4 py-3 text-sm font-bold ${filter===f?'bg-mb-600 text-white':'border border-slate-200 bg-white text-slate-600'}`}>{f}</button>)}</div></div></div>
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{filtered.map(r => <ResidentCard key={r.id} resident={r} onClick={()=>setSelected(r)} />)}</div>
    {selected && <ResidentModal resident={selected} onClose={()=>setSelected(null)} />}
  </div>;
}

function ResidentCard({ resident, onClick }: { resident: Resident; onClick: () => void }) { return <button onClick={onClick} className="card-hover rounded-3xl border border-slate-200 bg-white p-5 text-left shadow-sm"><div className="flex items-start justify-between"><div><div className="text-lg font-extrabold">{resident.name}</div><div className="mt-1 text-xs font-semibold text-slate-400">Room {resident.room}</div></div><span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${resident.alert==='Attention'?'bg-rose-50 text-rose-700':resident.alert==='Review'?'bg-amber-50 text-amber-700':'bg-mb-50 text-mb-700'}`}>{resident.alert}</span></div><div className="mt-5 grid grid-cols-2 gap-3"><div className="rounded-2xl bg-slate-50 p-3"><div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Engagement</div><div className="mt-1 text-2xl font-black">{resident.engagement}%</div></div><div className="rounded-2xl bg-slate-50 p-3"><div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Trend</div><div className={`mt-1 text-2xl font-black ${resident.trend<0?'text-rose-600':'text-mb-600'}`}>{resident.trend>0?'+':''}{resident.trend}%</div></div></div><div className="mt-4 text-xs text-slate-400">Last active {resident.lastActive}</div><div className="mt-3 text-sm font-bold text-mb-700">Open profile →</div></button>; }

function ResidentModal({ resident, onClose }: { resident: Resident; onClose: () => void }) { return <div className="fixed inset-0 z-50 flex items-end justify-center bg-navy/30 p-3 sm:items-center"><div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[2rem] bg-white p-6 shadow-soft sm:p-8"><div className="flex items-start justify-between"><div><div className="text-xs font-black uppercase tracking-widest text-mb-600">Resident profile</div><h2 className="mt-1 text-3xl font-black">{resident.name}</h2><p className="mt-1 text-sm text-slate-400">Room {resident.room} • Demo profile</p></div><button onClick={onClose} className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold">Close</button></div><div className="mt-6 grid gap-4 sm:grid-cols-3"><MiniMetric label="Engagement" value={`${resident.engagement}%`} /><MiniMetric label="Activity trend" value={`${resident.trend>0?'+':''}${resident.trend}%`} /><MiniMetric label="Last active" value={resident.lastActive} /></div><div className="mt-6 grid gap-5 lg:grid-cols-2"><div className="rounded-3xl border border-slate-200 p-5"><div className="text-sm font-extrabold">Activity history</div><div className="mt-4 space-y-3">{['Picture Match','Family Photos','Sing-Along','Word Builder'].map((x,i)=><div key={x} className="flex items-center justify-between rounded-2xl bg-slate-50 p-3"><span className="text-sm font-semibold">{x}</span><span className="text-xs font-bold text-slate-400">{i+1} day{ i?'s':'' } ago</span></div>)}</div></div><div className="rounded-3xl border border-slate-200 p-5"><div className="text-sm font-extrabold">Participation trend</div><div className="mt-4"><TrendSparkline negative={resident.trend<0} /></div><p className="mt-3 text-xs leading-5 text-slate-400">Engagement indicators and participation patterns only. Not a medical diagnosis.</p></div></div></div></div>; }
function MiniMetric({label,value}:{label:string;value:string}){return <div className="rounded-2xl bg-slate-50 p-4"><div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{label}</div><div className="mt-1 text-xl font-black">{value}</div></div>}

function AnalyticsPage() { return <div className="space-y-6"><PageTitle eyebrow="Analytics" title="Engagement trends" text="Facility-level activity participation and resident trend context." /><div className="grid gap-4 sm:grid-cols-3"><DashboardCard icon="◉" title="7-day engagement" value="81%" delta="+6%"/><DashboardCard icon="✦" title="Participation rate" value="74%" delta="+3%"/><DashboardCard icon="♙" title="Active residents" value="128" delta="+8%"/></div><div className="grid gap-5 xl:grid-cols-2"><div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="text-lg font-extrabold">Weekly engagement</h2><EngagementChart detailed /></div><div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="text-lg font-extrabold">Activity participation</h2><div className="mt-5 space-y-4">{[['Memory games',78],['Music',71],['Reminiscence',66],['Word puzzles',59],['Sequencing',52]].map(([label,v])=><div key={String(label)}><div className="flex justify-between text-sm font-semibold"><span>{label}</span><span>{v}%</span></div><div className="mt-2 h-2.5 rounded-full bg-slate-100"><div className="h-2.5 rounded-full bg-mb-500" style={{width:`${v}%`}} /></div></div>)}</div></div></div></div>; }

function CarePlansPage() { const [notes, setNotes] = useState(''); const exportPlan = () => { const body=`MindBridge Health — Care Plan Documentation\nResident: Eleanor Brooks\n\nRecent activity: Picture Matching\nParticipation trend: Stable\nEngagement indicators: 92%\n\nStaff notes:\n${notes || 'No additional notes.'}`; const blob=new Blob([body],{type:'text/plain'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='mindbridge-care-plan-demo.txt'; a.click(); URL.revokeObjectURL(url); }; return <div className="space-y-6"><PageTitle eyebrow="Care Plans" title="Documentation" text="Review activity history, add notes and export a clean demo record for care coordination." action={<button onClick={exportPlan} className="rounded-xl bg-mb-600 px-4 py-3 text-sm font-bold text-white">Export Care Plan</button>} /><div className="grid gap-5 lg:grid-cols-[.85fr_1.15fr]"><div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><div className="text-xs font-black uppercase tracking-widest text-mb-600">Resident</div><h2 className="mt-1 text-2xl font-black">Eleanor Brooks</h2><div className="mt-5 space-y-3">{[['Engagement indicators','92%'],['Recent session','Picture Matching'],['Favorite activities','Music • Photos'],['Participation pattern','Stable']].map(([a,b])=><div key={a} className="flex items-center justify-between rounded-2xl bg-slate-50 p-3"><span className="text-xs font-semibold text-slate-500">{a}</span><span className="text-sm font-extrabold">{b}</span></div>)}</div></div><div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><div className="text-lg font-extrabold">Staff notes</div><textarea value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Add a neutral care coordination note..." className="mt-4 min-h-52 w-full rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm outline-none focus:border-mb-300"/><div className="mt-3 text-xs text-slate-400">Use neutral documentation language; do not record diagnoses in this demo field.</div></div></div></div>; }

function AlertsPage() { const [reduced, setReduced] = useState(true); const [participation, setParticipation] = useState(false); const [significant, setSignificant] = useState(true); return <div className="space-y-6"><PageTitle eyebrow="Alerts" title="Configurable trend alerts" text="Set activity-based thresholds to surface changes in participation patterns for staff review." /><div className="grid gap-5 lg:grid-cols-[1.25fr_.75fr]"><div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><div><h2 className="text-lg font-extrabold">Current alerts</h2><p className="text-sm text-slate-400">Neutral signals for follow-up</p></div><span className="rounded-full bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700">7 open</span></div><div className="mt-4 space-y-3">{[
      ['High','Margaret Chen','Engagement decreased over 7 days','Review recent sessions'],
      ['Medium','James Carter','Reduced activity in memory games','Offer a familiar activity'],
      ['Medium','Robert Miles','Participation change this week','Check preferred activity times'],
    ].map(([sev,name,reason,action])=><div key={name} className="rounded-2xl border border-slate-200 p-4"><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><div className="flex items-center gap-2"><span className={`rounded-full px-2 py-1 text-[10px] font-black uppercase ${sev==='High'?'bg-rose-50 text-rose-700':'bg-amber-50 text-amber-700'}`}>{sev}</span><span className="text-sm font-extrabold">{name}</span></div><div className="mt-2 text-sm text-slate-600">{reason}</div></div><div className="sm:text-right"><div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Recommended action</div><div className="mt-1 text-xs font-semibold text-mb-700">{action}</div></div></div></div>)}</div></div><div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="text-lg font-extrabold">Threshold settings</h2><div className="mt-4 space-y-3"><Toggle label="Reduced activity" value={reduced} setValue={setReduced} /><Toggle label="Participation change" value={participation} setValue={setParticipation} /><Toggle label="Significant engagement change" value={significant} setValue={setSignificant} /></div><div className="mt-5 rounded-2xl bg-slate-50 p-4"><div className="text-xs font-bold uppercase tracking-widest text-slate-400">Example threshold</div><div className="mt-1 text-sm font-extrabold">7-day engagement change ≥ 10%</div><div className="mt-2 text-xs text-slate-400">Demo setting only.</div></div></div></div></div>; }
function Toggle({label,value,setValue}:{label:string;value:boolean;setValue:(v:boolean)=>void}){return <button type="button" role="switch" aria-checked={value} onClick={()=>setValue(!value)} className="flex w-full items-center justify-between rounded-2xl border border-slate-200 p-4 text-left"><span className="text-sm font-semibold">{label}</span><span aria-hidden="true" className={`relative h-7 w-12 rounded-full ${value?'bg-mb-600':'bg-slate-200'}`}><span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition ${value?'left-6':'left-1'}`}/></span></button>}

function TrainingPage() { const modules=[['Resident-first design','How large touch targets and simple language improve usability','2 / 3'],['Activity facilitation','Using neutral encouragement and familiar prompts','1 / 4'],['Trend review basics','Understanding activity trends without diagnosing','3 / 3']]; return <div className="space-y-6"><PageTitle eyebrow="Staff Training" title="Learn at your pace" text="Short tutorials, practical guides and reference cards for a consistent resident experience."/><div className="grid gap-4 lg:grid-cols-3">{modules.map(([t,d,p])=><div key={t} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-mb-50 text-mb-700">▣</div><h2 className="mt-4 text-lg font-extrabold">{t}</h2><p className="mt-2 text-sm leading-6 text-slate-500">{d}</p><div className="mt-5 text-xs font-bold text-slate-400">Progress {p}</div><div className="mt-2 h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-mb-500" style={{width:p==='3 / 3'?'100%':p==='2 / 3'?'67%':'25%'}} /></div><button onClick={()=>alert(`${t} opened in demo mode.`)} className="mt-4 text-sm font-bold text-mb-700">Open training →</button></div>)}</div></div>; }

function DevicesPage() { const devices=[['Room tablet 04','Resident lounge','Online'],['Care station 02','Nurse desk','Online'],['Family kiosk 01','Family room','Needs update'],['Room tablet 12','Memory room','Offline']]; return <div className="space-y-6"><PageTitle eyebrow="Devices" title="Supported hardware" text="Demo device management for tablets, desktops and facility hardware."/><div className="grid gap-4 md:grid-cols-2">{devices.map(([name,place,status])=><div key={name} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-start justify-between"><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-50">▱</div><span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${status==='Online'?'bg-mb-50 text-mb-700':status==='Offline'?'bg-rose-50 text-rose-700':'bg-amber-50 text-amber-700'}`}>{status}</span></div><div className="mt-5 text-lg font-extrabold">{name}</div><div className="mt-1 text-sm text-slate-400">{place}</div><div className="mt-4 grid grid-cols-2 gap-2 text-xs"><div className="rounded-xl bg-slate-50 p-3"><div className="font-bold">Type</div><div className="mt-1 text-slate-500">Tablet</div></div><div className="rounded-xl bg-slate-50 p-3"><div className="font-bold">Mode</div><div className="mt-1 text-slate-500">Guided</div></div></div></div>)}</div></div>; }

function StaffManagement() { const [staff, setStaff] = useState([['Alicia Morgan','Clinician'],['James Lee','Care Staff'],['Priya Shah','Administrator']]); const [role,setRole]=useState('Care Staff'); const add=()=>setStaff(s=>[...s,[`New Staff ${s.length+1}`,role]]); return <div className="space-y-6"><PageTitle eyebrow="Staff" title="Role-based accounts" text="Administrators can manage staff membership, roles and permissions." action={<button onClick={add} className="rounded-xl bg-mb-600 px-4 py-3 text-sm font-bold text-white">Add staff</button>}/><div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex gap-2"><select value={role} onChange={e=>setRole(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold"><option>Administrator</option><option>Clinician</option><option>Care Staff</option></select><div className="rounded-xl bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-500">Demo permissions apply by role</div></div><div className="mt-5 overflow-x-auto"><table className="min-w-full text-left text-sm"><thead className="border-b border-slate-200 text-xs uppercase tracking-widest text-slate-400"><tr><th className="pb-3">Name</th><th className="pb-3">Role</th><th className="pb-3">Permission</th><th className="pb-3"/></tr></thead><tbody>{staff.map(([n,r],i)=><tr key={`${n}-${i}`} className="border-b border-slate-100 last:border-0"><td className="py-4 font-bold">{n}</td><td className="py-4"><span className="rounded-full bg-mb-50 px-2.5 py-1 text-xs font-bold text-mb-700">{r}</span></td><td className="py-4 text-slate-500">View • Manage assigned areas</td><td className="py-4 text-right"><button onClick={()=>setStaff(s=>s.filter((_,idx)=>idx!==i))} className="text-xs font-bold text-rose-600">Remove</button></td></tr>)}</tbody></table></div></div></div>; }

function FamilyStaffPage() { return <div className="space-y-6"><PageTitle eyebrow="Family" title="Family connection" text="See recent updates, shared memories and communication context without exposing unnecessary staff detail."/><div className="grid gap-4 md:grid-cols-3"><DashboardCard icon="⌁" title="Updates today" value="3"/><DashboardCard icon="♡" title="New memories" value="6"/><DashboardCard icon="♫" title="Music plays" value="14"/></div><div className="grid gap-4 lg:grid-cols-2"><NotificationList/><UploadBox/></div></div>; }

function ResidentTable({ rows, onSelect }: { rows: Resident[]; onSelect: (r: Resident)=>void }) { return <div className="mt-4 overflow-x-auto"><table className="min-w-full text-left text-sm"><thead className="border-b border-slate-200 text-xs uppercase tracking-widest text-slate-400"><tr>{['Resident','Engagement','Recent activity','Trend','Last active'].map(h=><th key={h} className="px-3 py-3">{h}</th>)}</tr></thead><tbody>{rows.map(r=><tr key={r.id} onClick={()=>onSelect(r)} className="cursor-pointer border-b border-slate-100 hover:bg-slate-50"><td className="px-3 py-4 font-bold">{r.name}</td><td className="px-3 py-4"><span className="rounded-full bg-mb-50 px-2.5 py-1 text-xs font-bold text-mb-700">{r.engagement}%</span></td><td className="px-3 py-4 text-slate-500">{r.recent}</td><td className={`px-3 py-4 font-bold ${r.trend<0?'text-rose-600':'text-mb-700'}`}>{r.trend>0?'+':''}{r.trend}%</td><td className="px-3 py-4 text-slate-400">{r.lastActive}</td></tr>)}</tbody></table></div>; }
function AlertMini({resident,onClick}:{resident:Resident;onClick:()=>void}){return <button onClick={onClick} className="w-full rounded-2xl border border-slate-200 p-3 text-left hover:bg-slate-50"><div className="flex items-center justify-between"><span className="text-sm font-extrabold">{resident.name}</span><span className="text-xs font-bold text-rose-600">{resident.trend}%</span></div><div className="mt-1 text-xs text-slate-500">{resident.recent} • {resident.alert}</div></button>}
function EngagementChart({detailed=false}:{detailed?:boolean}) { const vals=[58,61,63,66,64,72,74,69,77,82,79,86,82]; return <div className={`mt-6 ${detailed?'h-72':'h-56'} flex items-end gap-2 rounded-3xl bg-slate-50 p-5`}>{vals.map((v,i)=><div key={i} className="flex flex-1 flex-col justify-end gap-2"><div className="rounded-t-xl bg-mb-400/80" style={{height:`${v}%`}} title={`${v}%`} /><div className="text-center text-[9px] font-semibold text-slate-400">{i%2===0?`D${i+1}`:''}</div></div>)}</div>; }
function TrendSparkline({negative=false}:{negative?:boolean}) { const points=negative?'0,24 20,22 40,25 60,18 80,20 100,12 120,16 140,9':'0,22 20,20 40,22 60,18 80,14 100,15 120,10 140,8'; return <svg viewBox="0 0 140 32" className="h-10 w-full"><polyline fill="none" stroke="currentColor" strokeWidth="3" points={points} className={negative?'text-rose-400':'text-mb-500'} /></svg>; }

function FamilyRouter({ view, onNavigate, reducedMotion, setReducedMotion }: { view: View; onNavigate: (v: View) => void; reducedMotion: boolean; setReducedMotion: (v: boolean) => void }) { switch(view){case 'library':return <MemoryLibraryPage/>; case 'memory-assistance':return <MemoryAssistancePage/>; case 'music':return <MusicPage/>; case 'family':return <FamilyPage/>; case 'care':return <CareHubPage caregiverMode/>; case 'settings':return <SettingsPage reducedMotion={reducedMotion} setReducedMotion={setReducedMotion}/>; default:return <FamilyDashboard onNavigate={onNavigate}/>;} }
function FamilyDashboard({onNavigate}:{onNavigate:(v:View)=>void}) { return <div className="space-y-6"><PageTitle eyebrow="Family Home" title="How’s Mom/Dad doing?" text="A simple snapshot of activity, memories and recent updates."/><div className="grid gap-4 md:grid-cols-3"><DashboardCard icon="◉" title="Engagement summary" value="Good" delta="+6%"/><DashboardCard icon="✦" title="Recent activity" value="3 today"/><DashboardCard icon="♡" title="New memories" value="6"/></div><div className="grid gap-5 lg:grid-cols-[1.1fr_.9fr]"><div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><div><h2 className="text-lg font-extrabold">Recent activity</h2><p className="text-sm text-slate-400">Small updates you can understand at a glance.</p></div><button onClick={()=>onNavigate('family')} className="text-sm font-bold text-mb-700">See updates →</button></div><div className="mt-4 space-y-3">{[['Today · 10:20','Mom completed a memory activity.'],['Today · 09:15','Dad listened to a favorite song.'],['Yesterday · 16:40','A new family photo was added.']].map(([time,text])=><div key={text} className="flex gap-3 rounded-2xl bg-slate-50 p-4"><div className="mt-1 h-2.5 w-2.5 rounded-full bg-mb-500"/><div><div className="text-sm font-bold">{text}</div><div className="mt-1 text-xs text-slate-400">{time}</div></div></div>)}</div></div><div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-mb-50 to-white p-5 shadow-sm"><div className="text-xs font-bold uppercase tracking-widest text-mb-700">Quick connection</div><h2 className="mt-2 text-2xl font-black">Share something familiar.</h2><p className="mt-2 text-sm leading-6 text-slate-500">Add a photo, song, or story to the shared memory library.</p><UploadBox compact/></div></div></div>; }
function FamilyPage(){return <div className="space-y-6"><PageTitle eyebrow="Family Updates" title="Stay connected" text="Friendly notifications and recent resident activity, written in plain language."/><div className="grid gap-5 lg:grid-cols-[1fr_1fr]"><NotificationList/><UploadBox/></div></div>}
function NotificationList(){return <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="text-lg font-extrabold">Notifications</h2><div className="mt-4 space-y-3">{['Mom completed a memory activity today.','Dad listened to a favorite song.','New activity update is available.','A new family photo was added.'].map((x,i)=><div key={x} className="flex items-start gap-3 rounded-2xl border border-slate-200 p-4"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-mb-50 text-mb-700">⌁</div><div><div className="text-sm font-bold">{x}</div><div className="mt-1 text-xs text-slate-400">{i<2?'Today':'Yesterday'} • Demo notification</div></div></div>)}</div></div>}
function UploadBox({compact=false}:{compact?:boolean}){ const [files,setFiles]=useState<{name:string;url:string}[]>([]); const onFiles=(list:FileList|null)=>{if(!list)return; const next=Array.from(list).slice(0,6).map(f=>({name:f.name,url:f.type.startsWith('image/')?URL.createObjectURL(f):''})); setFiles(prev=>[...prev,...next]);}; return <div className={`rounded-3xl border border-slate-200 bg-white p-5 shadow-sm ${compact?'mt-5':''}`}><div className="flex items-center justify-between"><div><h2 className="text-lg font-extrabold">{compact?'Add a memory':'Photo & music upload'}</h2><p className="text-sm text-slate-400">Upload photos, songs, memories or personal content.</p></div><span className="rounded-full bg-slate-50 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-slate-400">Demo</span></div><label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-7 text-center hover:border-mb-300"><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-xl shadow-sm">＋</div><div className="mt-3 text-sm font-extrabold">Click to upload</div><div className="mt-1 text-xs text-slate-400">Photos, songs, memories</div><input type="file" multiple accept="image/*,audio/*,.txt,.pdf" className="hidden" onChange={e=>onFiles(e.target.files)}/></label>{files.length>0&&<div className="mt-4 grid grid-cols-2 gap-3">{files.map((f,i)=><div key={`${f.name}-${i}`} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">{f.url?<img src={f.url} alt={f.name} className="h-24 w-full object-cover"/>:<div className="flex h-24 items-center justify-center bg-slate-50 text-2xl">♫</div>}<div className="flex items-center justify-between p-3"><span className="max-w-[75%] truncate text-xs font-bold">{f.name}</span><button onClick={()=>setFiles(prev=>prev.filter((_,idx)=>idx!==i))} className="text-xs font-bold text-rose-600">Delete</button></div></div>)}</div>}</div>}

function AdminRouter({ view, onNavigate, reducedMotion, setReducedMotion }: { view: View; onNavigate: (v: View)=>void; reducedMotion: boolean; setReducedMotion: (v: boolean)=>void }) { switch(view){case 'users':return <AdminUsersPage/>;case 'analytics':return <AnalyticsPage/>;case 'staff':return <StaffManagement/>;case 'devices':return <DevicesPage/>;case 'family':return <FamilyPage/>;case 'alerts':return <AlertsPage/>;case 'settings':return <AdminSettings reducedMotion={reducedMotion} setReducedMotion={setReducedMotion}/>;default:return <AdminDashboard onNavigate={onNavigate}/>;} }

type AdminUserProfile = {
  id: string;
  name: string;
  role: 'Resident' | 'Care Staff' | 'Family' | 'Administrator';
  site: string;
  status: 'Active' | 'Invited';
  engagement: number;
  activity: string;
  lastActive: string;
};

const adminUserProfiles: AdminUserProfile[] = [
  ...residents.map((resident, index): AdminUserProfile => ({
    id: `resident-${resident.id}`,
    name: resident.name,
    role: 'Resident',
    site: ['North Campus', 'Riverside', 'Maple House', 'Lakeside'][index % 4],
    status: 'Active',
    engagement: resident.engagement,
    activity: resident.recent,
    lastActive: resident.lastActive,
  })),
  { id: 'staff-alicia', name: 'Alicia Morgan', role: 'Care Staff', site: 'North Campus', status: 'Active', engagement: 88, activity: 'Care coordination', lastActive: '12 min ago' },
  { id: 'staff-james', name: 'James Lee', role: 'Care Staff', site: 'Riverside', status: 'Active', engagement: 76, activity: 'Resident check-in', lastActive: '34 min ago' },
  { id: 'family-maya', name: 'Maya Brooks', role: 'Family', site: 'North Campus', status: 'Active', engagement: 64, activity: 'Memory library', lastActive: '1 hr ago' },
  { id: 'family-oliver', name: 'Oliver Chen', role: 'Family', site: 'Maple House', status: 'Invited', engagement: 0, activity: 'Not started', lastActive: 'Never' },
  { id: 'admin-priya', name: 'Priya Shah', role: 'Administrator', site: 'All facilities', status: 'Active', engagement: 91, activity: 'Admin dashboard', lastActive: '5 min ago' },
];

function AdminUsersPage() {
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const filteredUsers = adminUserProfiles.filter((user) =>
    `${user.name} ${user.role} ${user.site} ${user.status}`.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const selectedUser = adminUserProfiles.find((user) => user.id === selectedId);
  const activeUsers = adminUserProfiles.filter((user) => user.status === 'Active').length;
  const averageEngagement = Math.round(
    adminUserProfiles.filter((user) => user.status === 'Active').reduce((total, user) => total + user.engagement, 0) / activeUsers,
  );
  const roleCounts = (['Resident', 'Care Staff', 'Family', 'Administrator'] as const).map((role) => ({
    role,
    count: adminUserProfiles.filter((user) => user.role === role).length,
  }));
  const weeklyUsers = [7, 8, 8, 9, 10, 9, 10];
  const weeklyEngagement = [72, 75, 74, 78, 80, 83, 81];

  return <div className="space-y-6">
    <PageTitle eyebrow="Administration · User management" title="Users & profiles" text="Browse demo profiles and review account mix, activity and engagement at a glance." />
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">Sample demo data only. Profile activity and engagement are illustrative and are not live account or clinical data.</div>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <DashboardCard icon="♙" title="Total user profiles" value={String(adminUserProfiles.length)} />
      <DashboardCard icon="◉" title="Active profiles" value={`${activeUsers} / ${adminUserProfiles.length}`} />
      <DashboardCard icon="✦" title="Average engagement" value={`${averageEngagement}%`} />
      <DashboardCard icon="⌁" title="Facilities represented" value={String(new Set(adminUserProfiles.map((user) => user.site)).size)} />
    </div>
    <div className="grid gap-5 xl:grid-cols-2">
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-extrabold">Users by profile type</h2>
        <p className="mt-1 text-sm text-slate-500">Number of profiles in each demo role</p>
        <div className="mt-5 space-y-4">
          {roleCounts.map(({ role, count }) => <div key={role}>
            <div className="mb-1.5 flex justify-between text-sm"><span className="font-semibold">{role}</span><span className="font-bold text-slate-500">{count}</span></div>
            <div className="h-3 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-mb-500" style={{ width: `${(count / adminUserProfiles.length) * 100}%` }} /></div>
          </div>)}
        </div>
      </section>
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-extrabold">Weekly user activity</h2>
        <p className="mt-1 text-sm text-slate-500">Active profiles and average engagement · sample week</p>
        <div className="mt-5 grid h-36 grid-cols-7 items-end gap-2">
          {weeklyUsers.map((count, index) => <div key={index} className="flex h-full flex-col items-center justify-end gap-2">
            <div className="flex h-full w-full items-end"><div className="w-full rounded-t-lg bg-mb-400" style={{ height: `${(count / 12) * 100}%` }} title={`${count} active profiles`} /></div>
            <span className="text-[10px] font-semibold text-slate-400">{['M','T','W','T','F','S','S'][index]}</span>
          </div>)}
        </div>
        <div className="mt-5 border-t border-slate-100 pt-4">
          <div className="flex items-center justify-between"><span className="text-sm font-semibold text-slate-600">Average engagement</span><span className="text-sm font-black text-mb-700">{weeklyEngagement[weeklyEngagement.length - 1]}%</span></div>
          <div className="mt-2 flex h-12 items-end gap-2">{weeklyEngagement.map((value, index) => <div key={index} className="flex-1 rounded-t-md bg-sky-200" style={{ height: `${value}%` }} title={`${value}% engagement`} />)}</div>
        </div>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500"><span><span className="mr-1 inline-block h-2 w-2 rounded-full bg-mb-400" />Active profiles</span><span><span className="mr-1 inline-block h-2 w-2 rounded-full bg-sky-200" />Engagement trend</span></div>
      </section>
    </div>
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div><h2 className="text-lg font-extrabold">Profile directory</h2><p className="mt-1 text-sm text-slate-500">Select a profile to view its demo summary.</p></div>
        <label className="text-xs font-bold text-slate-600">Search profiles<input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Name, role, facility..." className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm sm:w-72" /></label>
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-xs uppercase tracking-widest text-slate-400"><tr>{['Name','Profile type','Facility','Status','Engagement','Last active',''].map((label)=><th key={label} className="px-3 py-3">{label}</th>)}</tr></thead>
          <tbody>{filteredUsers.map((user)=><tr key={user.id} className={`border-b border-slate-100 last:border-0 ${selectedId===user.id?'bg-mb-50/70':''}`}>
            <td className="px-3 py-3.5 font-bold">{user.name}</td><td className="px-3 py-3.5">{user.role}</td><td className="px-3 py-3.5 text-slate-500">{user.site}</td>
            <td className="px-3 py-3.5"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${user.status==='Active'?'bg-emerald-50 text-emerald-800':'bg-amber-50 text-amber-800'}`}>{user.status}</span></td>
            <td className="px-3 py-3.5 font-semibold">{user.status==='Active'?`${user.engagement}%`:'—'}</td><td className="px-3 py-3.5 text-slate-500">{user.lastActive}</td>
            <td className="px-3 py-3.5 text-right"><button type="button" aria-pressed={selectedId===user.id} onClick={()=>setSelectedId(selectedId===user.id?null:user.id)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-mb-700 hover:bg-white">{selectedId===user.id?'Close':'View profile'}</button></td>
          </tr>)}
          {filteredUsers.length===0 && <tr><td colSpan={7} className="px-3 py-8 text-center text-sm text-slate-500">No profiles match “{search}”.</td></tr>}
          </tbody>
        </table>
      </div>
      {selectedUser && <div className="mt-4 rounded-2xl border border-mb-100 bg-mb-50/60 p-5" role="region" aria-label={`${selectedUser.name} profile summary`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><p className="text-xs font-bold uppercase tracking-widest text-mb-700">Selected demo profile</p><h3 className="mt-1 text-xl font-extrabold">{selectedUser.name}</h3><p className="text-sm text-slate-600">{selectedUser.role} · {selectedUser.site}</p></div>
          <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${selectedUser.status==='Active'?'bg-emerald-50 text-emerald-800':'bg-amber-50 text-amber-800'}`}>{selectedUser.status}</span>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3"><StatPill label="Recent activity" value={selectedUser.activity}/><StatPill label="Engagement" value={selectedUser.status==='Active'?`${selectedUser.engagement}%`:'Not available'}/><StatPill label="Last active" value={selectedUser.lastActive}/></div>
      </div>}
    </section>
  </div>;
}

function AdminDashboard({onNavigate}:{onNavigate:(v:View)=>void}){return <div className="space-y-6"><PageTitle eyebrow="Platform & Admin" title="Administration overview" text="Manage privacy controls, permissions, facilities, devices and enterprise-level engagement analytics." action={<div className="flex flex-wrap gap-2"><button onClick={()=>onNavigate('users')} className="rounded-xl bg-mb-600 px-4 py-3 text-sm font-bold text-white">Users & profiles</button><button onClick={()=>onNavigate('settings')} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold">Admin settings</button></div>}/><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><DashboardCard icon="▥" title="Facilities" value="4"/><DashboardCard icon="♙" title="Staff accounts" value="38"/><DashboardCard icon="▱" title="Devices" value="62"/><DashboardCard icon="◉" title="Avg. engagement" value="81%" delta="+5%"/></div><div className="grid gap-5 xl:grid-cols-2"><div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><div><h2 className="text-lg font-extrabold">Security & privacy</h2><p className="text-sm text-slate-400">Designed with healthcare privacy and compliant data handling in mind.</p></div><span className="rounded-full bg-mb-50 px-3 py-1.5 text-xs font-bold text-mb-700">Healthy demo status</span></div><div className="mt-4 grid gap-3 sm:grid-cols-2">{['User permissions','Data controls','Privacy settings','Access logging'].map(x=><div key={x} className="rounded-2xl bg-slate-50 p-4"><div className="text-sm font-bold">{x}</div><div className="mt-1 text-xs text-mb-700">Configured</div></div>)}</div></div><div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><div><h2 className="text-lg font-extrabold">Multi-site analytics</h2><p className="text-sm text-slate-400">Compare facility statistics and overall trends.</p></div><button onClick={()=>onNavigate('analytics')} className="text-sm font-bold text-mb-700">Open analytics →</button></div><div className="mt-4 space-y-3">{[['North Campus','84%'],['Riverside','80%'],['Maple House','78%'],['Lakeside','75%']].map(([a,b])=><div key={a} className="flex items-center justify-between rounded-2xl bg-slate-50 p-3"><span className="text-sm font-bold">{a}</span><span className="text-sm font-black text-mb-700">{b}</span></div>)}</div></div></div><div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="text-lg font-extrabold">Subscription tiers</h2><p className="mt-1 text-sm text-slate-400">UI only—no real pricing or payment processing is implemented.</p><div className="mt-4 grid gap-3 md:grid-cols-3">{[['Starter','Core engagement tools'],['Professional','Advanced staff insights'],['Enterprise','Multi-site administration']].map(([a,b],i)=><div key={a} className={`rounded-2xl border p-4 ${i===1?'border-mb-200 bg-mb-50':'border-slate-200 bg-white'}`}><div className="text-sm font-extrabold">{a}</div><div className="mt-1 text-xs text-slate-500">{b}</div></div>)}</div></div></div>}
function AdminSettings({reducedMotion,setReducedMotion}:{reducedMotion:boolean;setReducedMotion:(v:boolean)=>void}){return <SettingsPage reducedMotion={reducedMotion} setReducedMotion={setReducedMotion} admin/>}
function SettingsPage({reducedMotion,setReducedMotion,admin=false}:{reducedMotion:boolean;setReducedMotion:(v:boolean)=>void;admin?:boolean}) {
  const tabs = admin ? ['Privacy','Users','Roles','Facilities','Devices','Notifications','Security','Analytics'] : ['Account','Accessibility','Notifications'];
  const [tab,setTab] = useState(admin ? 'Privacy' : 'Account');
  const [notifications,setNotifications,notificationError] = useStoredState<Record<string,boolean>>('mindbridge-notification-settings-v1',{dailySummary:true,careReminders:true,familyUpdates:true});
  const [adminSettings,setAdminSettings,adminSettingsError] = useStoredState<Record<string,boolean>>('mindbridge-admin-settings-v1',{});
  const storageError = notificationError || adminSettingsError;
  const notificationOptions = [
    ['dailySummary','Daily activity summary'],
    ['careReminders','Care reminders'],
    ['familyUpdates','Family updates'],
  ];
  const adminOptions = ['View access','Edit access','Notifications','Audit history'];

  return <div className="space-y-6">
    <PageTitle eyebrow={admin?'Admin Settings':'Settings'} title={admin?'Platform settings':'Your settings'} text="Manage this demo's local preferences and accessibility options." />
    {storageError && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{storageError}</p>}
    <div className="grid gap-5 lg:grid-cols-[.28fr_.72fr]">
      <nav aria-label="Settings sections" className="rounded-3xl border border-slate-200 bg-white p-3 shadow-sm">
        <div className="space-y-1">{tabs.map((item)=><button key={item} type="button" aria-current={tab===item?'page':undefined} onClick={()=>setTab(item)} className={`w-full rounded-xl px-3 py-3 text-left text-sm font-bold ${tab===item?'bg-mb-50 text-mb-700':'text-slate-500 hover:bg-slate-50'}`}>{item}</button>)}</div>
      </nav>
      <section aria-live="polite" className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        {tab==='Accessibility' ? <div>
          <h2 className="text-xl font-extrabold">Accessibility</h2>
          <p className="mt-1 text-sm text-slate-500">These preferences are saved in this browser and apply across the demo.</p>
          <div className="mt-5 space-y-3">
            <Toggle label="Reduce motion" value={reducedMotion} setValue={setReducedMotion}/>
            <div className="rounded-2xl border border-slate-200 p-4"><div className="text-sm font-bold">Large touch targets</div><div className="mt-1 text-xs text-slate-500">Always enabled in this demo.</div></div>
            <div className="rounded-2xl border border-slate-200 p-4"><div className="text-sm font-bold">High contrast</div><div className="mt-1 text-xs text-slate-500">Designed into the default palette.</div></div>
          </div>
        </div> : tab==='Notifications' && !admin ? <div>
          <h2 className="text-xl font-extrabold">Notifications</h2>
          <p className="mt-1 text-sm text-slate-500">Choose which notification types to show in this demo. No messages are sent.</p>
          <div className="mt-5 space-y-3">{notificationOptions.map(([key,label])=><Toggle key={key} label={label} value={notifications[key] ?? true} setValue={(value)=>setNotifications((current)=>({...current,[key]:value}))}/>)}</div>
        </div> : !admin && tab==='Account' ? <div>
          <h2 className="text-xl font-extrabold">Demo account</h2>
          <p className="mt-1 text-sm leading-6 text-slate-500">This prototype does not have user accounts, password management, or sign-in authentication.</p>
          <div className="mt-5 rounded-2xl bg-slate-50 p-4"><div className="text-xs font-bold uppercase tracking-widest text-slate-400">Current workspace</div><div className="mt-1 text-sm font-bold">Demo User</div></div>
        </div> : <div>
          <h2 className="text-xl font-extrabold">{tab}</h2>
          <p className="mt-1 text-sm leading-6 text-slate-500">{admin ? 'Demo-only preferences, saved in this browser. They do not modify real users, permissions, devices, or security controls.' : 'Choose which update types to show in this demo. No messages are sent.'}</p>
          <div className="mt-5 space-y-3">{(admin ? adminOptions : notificationOptions.map(([,label])=>label)).map((label)=>{
            const key = `${tab}:${label}`;
            return <Toggle key={key} label={label} value={adminSettings[key] ?? true} setValue={(value)=>setAdminSettings((current)=>({...current,[key]:value}))}/>;
          })}</div>
        </div>}
        <p className="mt-5 text-xs text-slate-400">Preferences save automatically to this browser only.</p>
      </section>
    </div>
  </div>;
}

export default App;
