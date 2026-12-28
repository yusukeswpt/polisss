import { useState } from 'react';
import { ArrowLeft, CircleUserRound, Coins, Diamond, Heart, MoreVertical, Pencil, Save, Star } from 'lucide-react';
import type { PlayerProfile } from '@/types';

interface Props {
  profile: PlayerProfile;
  onBack: () => void;
  onSave: (displayName: string, bio: string) => void;
}

export default function Profile({ profile, onBack, onSave }: Props) {
  const [editing, setEditing] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [displayName, setDisplayName] = useState(profile.displayName || 'Novice');
  const [bio, setBio] = useState(profile.bio || '');

  const save = () => {
    if (!displayName.trim()) return;
    onSave(displayName.trim(), bio.trim());
    setEditing(false);
  };

  const cancel = () => {
    setDisplayName(profile.displayName || 'Novice');
    setBio(profile.bio || '');
    setEditing(false);
  };

  return <div className="min-h-dvh bg-[#f4f4f4] pb-8 dark:bg-zinc-950">
    <header className="sticky top-0 z-30 bg-[#2196f3] text-white material-shadow dark:bg-[#1565c0]">
      <div className="flex h-14 items-center px-4">
        <button onClick={onBack} className="-ml-2 p-2" aria-label="Voltar"><ArrowLeft size={26} /></button>
        <h1 className="ml-2 flex-1 text-[21px] font-medium">Perfil</h1>
        {editing ? <button onClick={save} disabled={!displayName.trim()} className="p-2 disabled:opacity-40" aria-label="Salvar perfil"><Save size={22} /></button> : <button onClick={() => setEditing(true)} className="p-2" aria-label="Editar perfil"><Pencil size={21} /></button>}
        <div className="relative">
          <button onClick={() => setMenuOpen(!menuOpen)} className="-mr-2 p-2" aria-label="Mais opções"><MoreVertical size={23} /></button>
          {menuOpen && <div className="absolute right-0 top-12 z-40 w-40 bg-white text-sm text-zinc-700 material-shadow dark:bg-zinc-800 dark:text-zinc-100"><button onClick={() => { setMenuOpen(false); if (editing) cancel(); else setEditing(true); }} className="block w-full px-4 py-3 text-left">{editing ? 'Cancelar' : 'Editar perfil'}</button><button onClick={() => setMenuOpen(false)} className="block w-full border-t border-zinc-100 px-4 py-3 text-left dark:border-zinc-700">Fechar</button></div>}
        </div>
      </div>
    </header>

    <main className="mx-auto max-w-md space-y-3 p-3">
      <section className="bg-white px-5 py-6 text-center material-shadow-soft dark:bg-zinc-900">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#d7e7ef] text-[#795548]"><CircleUserRound size={82} /></div>
        {editing ? <div className="mt-5 space-y-4 text-left"><label className="block text-sm font-medium text-zinc-600 dark:text-zinc-300">Nome<input value={displayName} maxLength={50} onChange={(event) => setDisplayName(event.target.value)} className="mt-1 w-full border-b-2 border-zinc-300 bg-transparent px-1 py-2 text-lg outline-none focus:border-[#2196f3] dark:border-zinc-600" /></label><label className="block text-sm font-medium text-zinc-600 dark:text-zinc-300">Bio<textarea value={bio} maxLength={250} onChange={(event) => setBio(event.target.value)} rows={3} className="mt-1 w-full resize-none border-b-2 border-zinc-300 bg-transparent px-1 py-2 text-sm outline-none focus:border-[#2196f3] dark:border-zinc-600" /></label><div className="flex justify-between text-xs text-zinc-400"><span>Máximo de 50 caracteres no nome</span><span>{bio.length}/250</span></div></div> : <><h2 className="mt-4 text-2xl font-medium text-zinc-800 dark:text-white">{profile.displayName || 'Novice'}</h2><p className="mx-auto mt-2 max-w-xs text-sm text-zinc-500 dark:text-zinc-400">{profile.bio || 'Adicione uma bio para contar um pouco sobre você.'}</p></>}
      </section>

      <section className="grid grid-cols-3 divide-x divide-zinc-200 bg-white py-4 text-center material-shadow-soft dark:divide-zinc-700 dark:bg-zinc-900">
        <Stat icon={<Coins size={18} />} value={profile.coins} label="Moedas" color="text-[#ffb300]" />
        <Stat icon={<Diamond size={18} />} value={profile.diamonds} label="Diamantes" color="text-[#42a5f5]" />
        <Stat icon={<Star size={18} />} value={profile.level} label="Nível" color="text-[#ff9800]" />
      </section>

      <section className="bg-white p-5 material-shadow-soft dark:bg-zinc-900"><h2 className="text-lg font-medium text-zinc-800 dark:text-white">Progresso</h2><Progress icon={<Heart size={18} />} label="Vida" value={profile.health} max={profile.maxHealth} color="#e53935" /><Progress icon={<Star size={18} />} label="XP" value={profile.xp} max={profile.xpToNext} color="#ffb300" /></section>

      <section className="bg-white p-5 material-shadow-soft dark:bg-zinc-900"><h2 className="mb-4 text-lg font-medium text-zinc-800 dark:text-white">Atributos</h2><div className="grid grid-cols-2 gap-3">{Object.entries(profile.attributes).map(([name, value]) => <div key={name} className="rounded-lg bg-zinc-100 px-3 py-3 dark:bg-zinc-800"><p className="text-xs capitalize text-zinc-500 dark:text-zinc-400">{name === 'wellBeing' ? 'Bem-estar' : name}</p><p className="mt-1 text-xl font-medium text-[#168bea]">{value}</p></div>)}</div></section>

      <section className="flex items-center gap-4 bg-white p-5 material-shadow-soft dark:bg-zinc-900"><img src="/mypoli-owl.png" alt={profile.petName || 'Seu pet'} className="h-16 w-16 rounded-full object-cover" /><div><p className="text-xs uppercase tracking-[0.14em] text-zinc-400">Companheiro</p><p className="mt-1 text-lg text-zinc-800 dark:text-white">{profile.petName || 'Nomear pet'}</p></div></section>
    </main>
  </div>;
}

function Stat({ icon, value, label, color }: { icon: React.ReactNode; value: number; label: string; color: string }) {
  return <div className={color}><div className="flex items-center justify-center gap-1">{icon}<span className="text-lg font-medium">{value}</span></div><p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{label}</p></div>;
}

function Progress({ icon, label, value, max, color }: { icon: React.ReactNode; label: string; value: number; max: number; color: string }) {
  const percentage = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return <div className="mt-4"><div className="mb-1 flex justify-between text-sm text-zinc-600 dark:text-zinc-300"><span className="flex items-center gap-2">{icon}{label}</span><span>{value}/{max}</span></div><div className="h-3 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700"><div className="h-full rounded-full transition-all" style={{ width: `${percentage}%`, backgroundColor: color }} /></div></div>;
}
