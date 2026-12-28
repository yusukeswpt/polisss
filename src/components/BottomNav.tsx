import { Sun, Rows3, List, Grid3X3 } from 'lucide-react';

export type TabId = 'today' | 'day' | 'agenda' | 'month';
interface Props { active: TabId; onChange: (tab: TabId) => void; }
const TABS: { id: TabId; label: string; icon: typeof Sun }[] = [
  { id: 'today', label: 'Today', icon: Sun },
  { id: 'day', label: 'Day', icon: Rows3 },
  { id: 'agenda', label: 'Agenda', icon: List },
  { id: 'month', label: 'Month', icon: Grid3X3 },
];
export default function BottomNav({ active, onChange }: Props) { return <nav className="fixed bottom-0 inset-x-0 z-40 bg-[#2196f3] dark:bg-[#1565c0] text-white material-shadow"><div className="flex items-center max-w-md mx-auto h-[60px]">{TABS.map((tab) => { const Icon = tab.icon; const selected = tab.id === active; return <button key={tab.id} onClick={() => onChange(tab.id)} className={`flex-1 h-full flex flex-col items-center justify-center gap-0.5 ${selected ? 'bg-white/15' : 'text-white/75'}`}><Icon size={23} strokeWidth={selected ? 2.5 : 2} /><span className="text-[11px] font-medium">{tab.label}</span></button>; })}</div></nav>; }
