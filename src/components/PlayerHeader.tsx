import { useState, type ReactNode } from 'react';
import { Swords, MoreVertical, Heart, Coins, Diamond, Shield, Brain, Leaf, Flame, BookOpen, Users, CircleUserRound, Menu } from 'lucide-react';
import type { Habit, PlayerProfile, Task, AttributeId } from '@/types';
import { ATTRIBUTE_LIST, attributeXpToNext } from '@/types';
import { todayISO } from '@/lib/date';

interface Props {
  profile: PlayerProfile;
  tasks: Task[];
  habits: Habit[];
  challengeIds: string[];
  onChallenge: () => void;
  onPet: () => void;
  onProfile: () => void;
  onMenu: () => void;
  onAttribute: (id: AttributeId) => void;
}

const ATTRIBUTE_ICONS: Record<AttributeId, typeof Shield> = { strength: Shield, intelligence: Brain, wellBeing: Leaf, willpower: Flame, expertise: BookOpen, charisma: Users };

export default function PlayerHeader({ profile, tasks, habits, challengeIds, onChallenge, onPet, onProfile, onMenu, onAttribute }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const completedTasks = tasks.filter((task) => task.completed).length;
  const completedHabits = habits.filter((habit) => (habit.completions?.[todayISO()] ?? (habit.doneDates.includes(todayISO()) ? 1 : 0)) > 0).length;
  const totalFocus = tasks.reduce((sum, task) => sum + task.duration, 0);
  const completedFocus = tasks.reduce((sum, task) => sum + Math.min(task.duration, (task.focusCompleted ?? 0) * 25), 0);
  const challengeActive = challengeIds.length === 3;

  return <>
    <div className="sticky top-0 z-40 bg-[#2196f3] text-white material-shadow dark:bg-[#1565c0]">
      <div className="relative flex h-16 items-center justify-between px-4">
        <button onClick={onMenu} className="p-2 -ml-2" aria-label="Abrir menu"><Menu size={28} /></button>
        <div className="absolute left-1/2 -translate-x-1/2 text-center leading-tight">
          <h1 className="text-[26px] font-bold">Today</h1>
          <p className="text-[17px] font-medium">{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' })}</p>
        </div>
        <div className="ml-auto flex items-center">
          <button onClick={onChallenge} className="p-2" aria-label="Daily challenge"><Swords size={27} /></button>
          <button onClick={() => setMenuOpen(!menuOpen)} className="p-2 -mr-2" aria-label="Configurações"><MoreVertical size={25} /></button>
        </div>
        {menuOpen && <div className="absolute right-3 top-14 z-50 w-44 bg-white text-zinc-700 material-shadow"><button className="block w-full px-4 py-3 text-left text-sm">Configurações do Today</button><button onClick={() => setMenuOpen(false)} className="block w-full border-t border-zinc-100 px-4 py-3 text-left text-sm">Fechar menu</button></div>}
      </div>
    </div>

    <header className="relative overflow-hidden bg-[#2196f3] text-white dark:bg-[#1565c0]">
      <div className="pointer-events-none absolute -top-20 -right-28 h-80 w-80 rotate-12 bg-white/5" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-white/[.03]" />

      <div className="relative grid grid-cols-[80px_minmax(0,1fr)_80px] items-start gap-3 px-4 pb-3 pt-3">
        <button onClick={onProfile} className="w-20 shrink-0 pt-2 text-center" aria-label="Abrir perfil">
          <div className="mx-auto flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border-2 border-white/70 bg-[#d7e7ef]"><CircleUserRound size={58} className="text-[#795548]" /></div>
          <p className="mt-1 truncate text-[13px]">{profile.displayName || 'Novice'}</p>
        </button>

        <div className="min-w-0 space-y-2 pt-2">
          <ProgressBar icon={<Heart size={24} fill="currentColor" />} value={profile.health} max={profile.maxHealth} label={`${profile.health} / ${profile.maxHealth}`} color="#e60000" height="h-5" />
          <div className="pr-3"><ProgressBar icon={<span className="text-[15px] font-bold">{profile.level}</span>} value={profile.xp} max={profile.xpToNext} label={`${profile.xp} / ${profile.xpToNext}`} color="#ffb51b" height="h-5" /></div>
        </div>

        <button onClick={onPet} className="w-20 shrink-0 pt-3 text-center" aria-label="Abrir cuidados do pet">
          <div className="mx-auto flex h-[78px] w-[78px] items-center justify-center overflow-hidden rounded-full border-2 border-white bg-white"><img src="/mypoli-owl.png" alt="" className="h-full w-full object-cover" /></div>
          <p className="mt-1 truncate text-[13px]">{profile.petName || 'Nomear pet'}</p>
        </button>
      </div>

      <div className="relative grid grid-cols-[80px_minmax(0,1fr)_80px] items-start gap-3 px-4 pb-3">
        <div className="flex w-20 items-start justify-center gap-2 pt-1">
          <Currency icon={<Coins size={24} fill="currentColor" />} value={profile.coins} color="text-[#ffe34d]" />
          <Currency icon={<Diamond size={23} fill="currentColor" />} value={profile.diamonds} color="text-[#d5f3ff]" />
        </div>
        <div className="col-start-2 grid min-w-0 grid-cols-6 items-start gap-1">
          {ATTRIBUTE_LIST.map((attribute) => {
            const Icon = ATTRIBUTE_ICONS[attribute.id];
            const level = profile.attributes[attribute.id] ?? 1;
            const currentXp = profile.attributeXp?.[attribute.id] ?? 0;
            const nextXp = attributeXpToNext(level);
            return <Attribute key={attribute.id} id={attribute.id} level={level} color={attribute.color} progress={(currentXp / nextXp) * 100} icon={<Icon size={20} strokeWidth={2.2} />} onClick={() => onAttribute(attribute.id)} />;
          })}
        </div>
        <div />
      </div>

      <div className="grid grid-cols-4 border-t border-white/20 bg-[#1e88e5]/65 py-2.5 text-center">
        <Metric value={`${completedTasks}/${tasks.length}`} label="Quests Done" />
        <Metric value={`${completedHabits}/${habits.length}`} label="Habits Done" />
        <Metric value={`${formatFocus(completedFocus)}/${formatFocus(totalFocus)}`} label="Focus Time" />
        <Metric value={`${challengeActive ? Math.min(challengeIds.filter((id) => tasks.find((task) => task.id === id)?.completed).length, 3) : 0}/3`} label="Daily Challenge" />
      </div>
    </header>
  </>;
}

function ProgressBar({ icon, value, max, label, color, height }: { icon: ReactNode; value: number; max: number; label: string; color: string; height: string }) {
  return <div className="relative flex items-center"><div className="z-10 -mr-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-white bg-white text-zinc-700">{icon}</div><div className={`relative flex-1 overflow-hidden rounded-r-full bg-[#1264a0] ${height}`}><div className="absolute inset-y-0 left-0 rounded-r-full" style={{ width: `${Math.min(100, (value / Math.max(1, max)) * 100)}%`, backgroundColor: color }} /><span className="relative z-10 block text-center text-[12px] font-bold leading-5">{label}</span></div></div>;
}

function Currency({ icon, value, color }: { icon: ReactNode; value: number; color: string }) {
  return <div className={`flex w-7 flex-col items-center gap-0.5 text-[11px] ${color}`}><span>{icon}</span><span>{value}</span></div>;
}

function Attribute({ id, level, color, progress, icon, onClick }: { id: AttributeId; level: number; color: string; progress: number; icon: ReactNode; onClick: () => void }) {
  const safeProgress = Math.max(0, Math.min(100, progress));
  return <button onClick={onClick} className="flex min-w-0 flex-col items-center text-white" aria-label={`Abrir ${id}`}>
    <span className="relative flex h-10 w-10 items-center justify-center rounded-full p-[3px]" style={{ background: `conic-gradient(${color} ${safeProgress}%, rgba(255,255,255,.34) ${safeProgress}% 100%)` }}>
      <span className="flex h-full w-full items-center justify-center rounded-full bg-white" style={{ color }}>{icon}</span>
    </span>
    <span className="mt-1 text-[12px] font-bold leading-4">{level}</span>
  </button>;
}

function Metric({ value, label }: { value: string; label: string }) {
  return <div className="text-white"><p className="text-[17px] font-medium leading-5">{value}</p><p className="text-[11px] text-white/85">{label}</p></div>;
}

function formatFocus(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  return `${Math.floor(minutes / 60)}h${minutes % 60 ? `${minutes % 60}m` : ''}`;
}
