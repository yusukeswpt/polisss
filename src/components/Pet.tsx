import { useState, type ReactNode } from 'react';
import { ArrowLeft, Heart, Sparkles, Drumstick, Bath, MoreVertical, Menu } from 'lucide-react';
import { useLocalStorage } from '@/lib/useLocalStorage';

interface PetState {
  mood: number;
  energy: number;
  lastFed: string;
  lastWashed: string;
}

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

interface Props {
  onBack?: () => void;
  petName: string;
  onPetNameChange: (name: string) => void;
}

export default function Pet({ onBack, petName, onPetNameChange }: Props) {
  const [pet, setPet] = useLocalStorage<PetState>('mypoli.pet', { mood: 60, energy: 60, lastFed: '', lastWashed: '' });
  const [naming, setNaming] = useState(false);
  const [draftName, setDraftName] = useState(petName);
  const today = todayISO();

  const act = (kind: 'feed' | 'wash' | 'play') => {
    setPet((current) => {
      if (kind === 'feed' && current.lastFed === today) return current;
      if (kind === 'wash' && current.lastWashed === today) return current;
      if (kind === 'feed') return { ...current, energy: Math.min(100, current.energy + 25), lastFed: today };
      if (kind === 'wash') return { ...current, mood: Math.min(100, current.mood + 15), lastWashed: today };
      return { ...current, mood: Math.min(100, current.mood + 10), energy: Math.max(0, current.energy - 5) };
    });
  };

  const saveName = () => {
    if (draftName.trim()) onPetNameChange(draftName.trim());
    setNaming(false);
  };

  return (
    <div className="pb-24 min-h-dvh bg-zinc-100 dark:bg-zinc-950">
      <header className="sticky top-0 z-30 bg-[#2196f3] dark:bg-[#1565c0] text-white material-shadow">
        <div className="h-14 px-4 flex items-center justify-between">
          <button onClick={onBack} className="p-2 -ml-2" aria-label="Voltar">{onBack ? <ArrowLeft size={26} /> : <Menu size={26} />}</button>
          <h1 className="text-[21px] font-medium flex-1 ml-3">{petName ? `Meu ${petName}` : 'Meu pet'}</h1>
          <button className="p-2 -mr-2" aria-label="Mais opções"><MoreVertical size={24} /></button>
        </div>
      </header>

      <main className="px-3 pt-3">
        <section className="bg-white dark:bg-zinc-900 material-shadow-soft">
          <div className="bg-[#2196f3] dark:bg-[#1565c0] text-white text-center px-4 pt-6 pb-5">
            <img src="/mypoli-owl.png" alt={petName || 'Seu pet'} className="mx-auto w-36 h-36 object-cover" />
            {naming ? (
              <div className="mt-3 flex justify-center gap-2">
                <input autoFocus value={draftName} onChange={(e) => setDraftName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && saveName()} className="w-32 bg-white text-zinc-900 px-2 py-1 text-center outline-none" />
                <button onClick={saveName} className="text-sm font-bold">OK</button>
              </div>
            ) : (
              <button onClick={() => { setDraftName(petName); setNaming(true); }} className="mt-2 text-2xl font-light">{petName || 'Nomear pet'}</button>
            )}
            <p className="mt-1 text-sm text-white/85">Seu companheiro de produtividade</p>
          </div>
          <div className="px-5 py-5 space-y-4">
            <Meter icon={<Heart size={17} />} label="Humor" value={pet.mood} color="bg-[#ff1744]" />
            <Meter icon={<Sparkles size={17} />} label="Energia" value={pet.energy} color="bg-[#ffb300]" />
          </div>
        </section>

        <section className="mt-3 bg-white dark:bg-zinc-900 material-shadow-soft">
          <h2 className="px-4 pt-4 text-[17px] text-zinc-700 dark:text-zinc-200">Cuide do seu pet</h2>
          <div className="grid grid-cols-3 divide-x divide-zinc-200 dark:divide-zinc-700 mt-3 border-t border-zinc-200 dark:border-zinc-700">
            <PetAction icon={<Drumstick size={23} />} label={pet.lastFed === today ? 'Alimentado' : 'Alimentar'} disabled={pet.lastFed === today} onClick={() => act('feed')} color="text-[#ffb300]" />
            <PetAction icon={<Bath size={23} />} label={pet.lastWashed === today ? 'Banho dado' : 'Dar banho'} disabled={pet.lastWashed === today} onClick={() => act('wash')} color="text-[#2196f3]" />
            <PetAction icon={<Sparkles size={23} />} label="Brincar" onClick={() => act('play')} color="text-[#4caf50]" />
          </div>
        </section>
      </main>
    </div>
  );
}

function Meter({ icon, label, value, color }: { icon: ReactNode; label: string; value: number; color: string }) {
  return <div><div className="flex justify-between text-sm text-zinc-600 dark:text-zinc-300 mb-1"><span className="flex items-center gap-2">{icon}{label}</span><span>{value}%</span></div><div className="h-3 bg-zinc-200 dark:bg-zinc-700"><div className={`h-full ${color} transition-all`} style={{ width: `${value}%` }} /></div></div>;
}

function PetAction({ icon, label, disabled, onClick, color }: { icon: ReactNode; label: string; disabled?: boolean; onClick: () => void; color: string }) {
  return <button onClick={onClick} disabled={disabled} className={`min-h-[92px] flex flex-col items-center justify-center gap-2 ${color} disabled:opacity-35`}><span>{icon}</span><span className="text-xs text-zinc-600 dark:text-zinc-300">{label}</span></button>;
}
