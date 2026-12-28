import { useEffect, type ReactNode } from 'react';
import { CalendarDays, CalendarRange, CircleUserRound, Diamond, Heart, Home, List, Moon, PawPrint, Sparkles, Star, Swords, X } from 'lucide-react';
import type { PlayerProfile } from '@/types';
import type { TabId } from '@/components/BottomNav';

interface Props {
  open: boolean;
  dark: boolean;
  profile: PlayerProfile;
  activeTab: TabId;
  onClose: () => void;
  onSelectTab: (tab: TabId) => void;
  onOpenHabits: () => void;
  onOpenProfile: () => void;
  onOpenChallenge: () => void;
  onOpenAttributes: () => void;
  onOpenPet: () => void;
  onToggleDark: () => void;
}

export default function SideMenu({ open, dark, profile, activeTab, onClose, onSelectTab, onOpenHabits, onOpenProfile, onOpenChallenge, onOpenAttributes, onOpenPet, onToggleDark }: Props) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  const selectTab = (tab: TabId) => {
    onSelectTab(tab);
    onClose();
  };

  return <div className={`fixed inset-0 z-50 transition-[visibility] duration-300 ${open ? 'visible' : 'invisible'}`} aria-hidden={!open}>
    <button onClick={onClose} className={`absolute inset-0 bg-black/55 transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`} aria-label="Fechar menu" />
    <aside role="dialog" aria-modal="true" aria-label="Menu principal" onClick={(event) => event.stopPropagation()} className={`relative flex h-full w-[min(326px,calc(100vw-28px))] flex-col overflow-y-auto bg-white text-zinc-700 shadow-2xl transition-transform duration-300 ease-out dark:bg-zinc-900 dark:text-zinc-100 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="shrink-0 bg-[#2196f3] px-5 pb-5 pt-4 text-white dark:bg-[#1565c0]">
        <div className="mb-5 flex items-center justify-between">
          <span className="text-sm font-medium uppercase tracking-[0.18em] text-white/80">MyPoli</span>
          <button onClick={onClose} className="rounded-full p-2 transition-colors hover:bg-white/15" aria-label="Fechar menu"><X size={22} /></button>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white/70 bg-[#d7e7ef]"><CircleUserRound size={55} className="text-[#795548]" /></div>
          <div className="min-w-0 flex-1">
            <p className="text-lg font-medium">Level {profile.level}</p>
            <p className="text-sm text-white/80">Comece sua jornada</p>
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs">
              <span className="flex items-center gap-1"><Diamond size={14} fill="currentColor" />{profile.diamonds}</span>
              <span className="flex items-center gap-1"><Heart size={14} fill="currentColor" />{profile.health}/{profile.maxHealth}</span>
              <span className="flex items-center gap-1"><Star size={14} fill="currentColor" />{profile.xp} XP</span>
            </div>
          </div>
          <button onClick={() => { onOpenProfile(); onClose(); }} className="min-w-0 flex-1 text-left" aria-label="Abrir perfil">
            <p className="truncate text-sm font-medium">{profile.displayName || 'Novice'}</p>
            <span className="mt-1 block truncate text-xs text-white/75">Abrir perfil</span>
          </button>
          <button onClick={() => { onOpenPet(); onClose(); }} className="w-14 shrink-0 text-center" aria-label="Abrir pet"><div className="h-12 w-12 overflow-hidden rounded-full border-2 border-white bg-white"><img src="/mypoli-owl.png" alt="" className="h-full w-full object-cover" /></div><span className="mt-1 block truncate text-[11px]">{profile.petName || 'Nomear pet'}</span></button>
        </div>
      </div>

      <nav className="flex-1 py-3">
        <MenuSection title="Planejamento">
          <MenuItem icon={<Home size={21} />} label="Today" selected={activeTab === 'today'} onClick={() => selectTab('today')} />
          <MenuItem icon={<CalendarDays size={21} />} label="Schedule" selected={activeTab === 'day'} onClick={() => selectTab('day')} />
          <MenuItem icon={<List size={21} />} label="Agenda" selected={activeTab === 'agenda'} onClick={() => selectTab('agenda')} />
          <MenuItem icon={<CalendarRange size={21} />} label="Month" selected={activeTab === 'month'} onClick={() => selectTab('month')} />
          <MenuItem icon={<Heart size={21} />} label="Habits" onClick={() => { onOpenHabits(); onClose(); }} />
        </MenuSection>

        <MenuSection title="Progresso">
          <MenuItem icon={<Swords size={21} />} label="Challenges" onClick={() => { onOpenChallenge(); onClose(); }} />
          <MenuItem icon={<Sparkles size={21} />} label="Attributes" onClick={() => { onOpenAttributes(); onClose(); }} />
          <MenuItem icon={<PawPrint size={21} />} label="My pet" onClick={() => { onOpenPet(); onClose(); }} />
        </MenuSection>

        <MenuSection title="Preferências">
          <MenuItem icon={<Moon size={21} />} label="Dark mode" trailing={<span className={`h-5 w-9 rounded-full p-0.5 transition-colors ${dark ? 'bg-[#2196f3]' : 'bg-zinc-300'}`}><span className={`block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${dark ? 'translate-x-4' : ''}`} /></span>} onClick={onToggleDark} />
        </MenuSection>
      </nav>

      <div className="shrink-0 border-t border-zinc-200 px-5 py-4 text-xs text-zinc-400 dark:border-zinc-800 dark:text-zinc-500">Organize sua rotina, um passo de cada vez.</div>
    </aside>
  </div>;
}

function MenuSection({ title, children }: { title: string; children: ReactNode }) {
  return <section className="border-b border-zinc-100 py-2 dark:border-zinc-800"><h2 className="px-5 pb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-400 dark:text-zinc-500">{title}</h2>{children}</section>;
}

function MenuItem({ icon, label, selected, trailing, onClick }: { icon: ReactNode; label: string; selected?: boolean; trailing?: ReactNode; onClick: () => void }) {
  return <button onClick={onClick} className={`flex min-h-12 w-full items-center gap-4 px-5 text-left text-[15px] transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800 ${selected ? 'bg-[#e3f2fd] font-medium text-[#168bea] dark:bg-[#0d3b63] dark:text-[#90caf9]' : 'text-zinc-600 dark:text-zinc-300'}`}><span className={selected ? 'text-[#168bea] dark:text-[#90caf9]' : 'text-zinc-400 dark:text-zinc-500'}>{icon}</span><span className="flex-1">{label}</span>{trailing}</button>;
}
