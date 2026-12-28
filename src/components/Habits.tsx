import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, ChevronDown, EllipsisVertical, Flame, Plus, Trash2 } from 'lucide-react';
import { useLocalStorage } from '@/lib/useLocalStorage';
import { toISO, todayISO } from '@/lib/date';
import { habitColor, habitCompleted, habitIcon, HABIT_COLORS, HABIT_ICON_OPTIONS } from '@/lib/habits';
import type { Habit, HabitInput } from '@/types';

interface HabitPreset extends HabitInput { id: string; }
interface Props {
  habits: Habit[];
  onBack: () => void;
  onCreate: (input: HabitInput) => void;
  onUpdate: (id: string, input: HabitInput) => void;
  onDelete: (id: string) => void;
  onToggleToday: (id: string) => void;
  initialHabitId?: string;
}

type Mode = 'list' | 'presets' | 'editor' | 'calendar';
type EditorKind = 'habit' | 'preset';

const DAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
const DEFAULT_PRESETS: HabitPreset[] = [
  { id: 'brush-teeth', name: 'Escovar os dentes', dailyTarget: 2, color: '#4caf50', icon: 'bath', positive: true, repeatDays: [0, 1, 2, 3, 4, 5, 6] },
  { id: 'drink-water', name: 'Beber água', dailyTarget: 4, color: '#2196f3', icon: 'water', positive: true, repeatDays: [0, 1, 2, 3, 4, 5, 6] },
  { id: 'exercise', name: 'Fazer exercício', dailyTarget: 1, color: '#ff9800', icon: 'exercise', positive: true, repeatDays: [1, 2, 3, 4, 5] },
  { id: 'no-smoking', name: 'Não fumar', dailyTarget: 1, color: '#607d8b', icon: 'heart', positive: false, repeatDays: [0, 1, 2, 3, 4, 5, 6] },
];

const blankHabit = (): HabitInput => ({ name: '', dailyTarget: 1, color: HABIT_COLORS[0], icon: 'heart', positive: true, repeatDays: [0, 1, 2, 3, 4, 5, 6] });

export default function Habits({ habits, onBack, onCreate, onUpdate, onDelete, onToggleToday, initialHabitId }: Props) {
  const [mode, setMode] = useState<Mode>('list');
  const [editorKind, setEditorKind] = useState<EditorKind>('habit');
  const [editingId, setEditingId] = useState<string | undefined>();
  const [editorDraft, setEditorDraft] = useState<HabitInput>(blankHabit());
  const [selectedHabitId, setSelectedHabitId] = useState<string | undefined>();
  const [presets, setPresets] = useLocalStorage<HabitPreset[]>('mypoli.habitPresets', DEFAULT_PRESETS);

  useEffect(() => {
    if (!initialHabitId) return;
    setSelectedHabitId(initialHabitId);
    setMode('calendar');
  }, [initialHabitId]);

  const openHabitEditor = (habit?: Habit) => {
    setEditorKind('habit');
    setEditingId(habit?.id);
    setEditorDraft(habit ? habitToInput(habit) : blankHabit());
    setMode('editor');
  };

  const openPresetEditor = (preset?: HabitPreset) => {
    setEditorKind('preset');
    setEditingId(preset?.id);
    setEditorDraft(preset ? { ...preset } : blankHabit());
    setMode('editor');
  };

  const saveEditor = () => {
    const input = { ...editorDraft, name: editorDraft.name.trim() };
    if (!input.name) return;
    if (editorKind === 'habit') {
      if (editingId) onUpdate(editingId, input);
      else onCreate(input);
      setMode('list');
      return;
    }
    if (editingId) setPresets(presets.map((preset) => preset.id === editingId ? { ...input, id: editingId } : preset));
    else setPresets([...presets, { ...input, id: crypto.randomUUID() }]);
    setMode('presets');
  };

  const usePreset = () => {
    const input = { ...editorDraft, name: editorDraft.name.trim() };
    if (!input.name) return;
    onCreate(input);
    setMode('list');
  };

  const selectedHabit = habits.find((habit) => habit.id === selectedHabitId);
  if (mode === 'editor') return <HabitEditor kind={editorKind} draft={editorDraft} setDraft={setEditorDraft} onBack={() => setMode(editorKind === 'preset' ? 'presets' : 'list')} onSave={saveEditor} onUse={editorKind === 'preset' ? usePreset : undefined} />;
  if (mode === 'calendar' && selectedHabit) return <HabitCalendar habit={selectedHabit} onBack={() => setMode('list')} onDelete={() => { onDelete(selectedHabit.id); setMode('list'); }} />;
  if (mode === 'presets') return <PresetList presets={presets} onBack={() => setMode('list')} onOpen={openPresetEditor} onCreate={() => openPresetEditor()} />;

  return <div className="min-h-dvh bg-[#fafafa] pb-20 dark:bg-zinc-950">
    <header className="sticky top-0 z-30 bg-[#2196f3] text-white material-shadow dark:bg-[#1565c0]">
      <div className="flex h-14 items-center px-4"><button onClick={onBack} className="-ml-2 p-2" aria-label="Voltar"><ArrowLeft size={26} /></button><h1 className="ml-2 flex-1 text-[21px] font-medium">Hábitos</h1><button onClick={() => setMode('presets')} className="px-2 text-sm font-medium">PRESETS</button><button className="-mr-2 p-2" aria-label="Mais opções"><EllipsisVertical size={24} /></button></div>
    </header>
    <main className="mx-auto max-w-md px-3 pb-24 pt-4">
      <p className="px-2 text-sm font-medium text-[#168bea]">TODAY</p>
      {habits.length === 0 ? <EmptyState onCreate={() => openHabitEditor()} /> : <div className="mt-3 space-y-3">{habits.map((habit) => <HabitCard key={habit.id} habit={habit} onToggle={() => onToggleToday(habit.id)} onCalendar={() => { setSelectedHabitId(habit.id); setMode('calendar'); }} />)}</div>}
    </main>
    <button onClick={() => openHabitEditor()} className="fixed bottom-20 right-5 z-20 flex h-14 w-14 items-center justify-center rounded-full bg-[#ff1744] text-white shadow-xl transition-transform active:scale-90" aria-label="Criar hábito"><Plus size={30} /></button>
  </div>;
}

function HabitCard({ habit, onToggle, onCalendar }: { habit: Habit; onToggle: () => void; onCalendar: () => void }) {
  const timer = useRef<number | null>(null);
  const longPressed = useRef(false);
  const today = todayISO();
  const target = habit.dailyTarget ?? 1;
  const completed = habitCompleted(habit, today);
  const progress = Math.min(100, (completed / Math.max(1, target)) * 100);
  const color = habitColor(habit.color);
  const Icon = habitIcon(habit.icon);

  const startPress = () => {
    longPressed.current = false;
    timer.current = window.setTimeout(() => {
      longPressed.current = true;
      onCalendar();
    }, 600);
  };
  const endPress = () => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
  };

  return <article onPointerDown={startPress} onPointerUp={endPress} onPointerLeave={endPress} onContextMenu={(event) => { event.preventDefault(); onCalendar(); }} onClick={() => { if (!longPressed.current) onToggle(); }} className="cursor-pointer bg-white p-4 material-shadow-soft transition-transform active:scale-[.99] dark:bg-zinc-900">
    <div className="flex items-center gap-4">
      <div className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-full p-1" style={{ background: `conic-gradient(${color} ${progress}%, ${color}30 ${progress}% 100%)` }}><div className="flex h-full w-full items-center justify-center rounded-full bg-white dark:bg-zinc-900"><Icon size={30} style={{ color }} /></div><span className="absolute -bottom-1 rounded-full bg-white px-1.5 text-xs font-medium text-zinc-700 shadow-sm dark:bg-zinc-800 dark:text-zinc-200">{completed}<span className="text-zinc-400">/{target}</span></span></div>
      <div className="min-w-0 flex-1"><h2 className="truncate text-[17px] font-medium text-zinc-800 dark:text-zinc-100">{habit.name}</h2><p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{completed >= target ? 'Concluído hoje' : `${target - completed} etapa${target - completed === 1 ? '' : 's'} restante${target - completed === 1 ? '' : 's'}`}</p><div className="mt-2 flex items-center gap-1 text-xs text-zinc-400"><Flame size={13} style={{ color }} /> {habit.positive === false ? 'Evitar hábito' : 'Hábito positivo'}</div></div><button onClick={(event) => { event.stopPropagation(); onToggle(); }} className="flex h-9 w-9 items-center justify-center rounded-full border-2 text-zinc-400" style={{ borderColor: completed >= target ? color : undefined, backgroundColor: completed >= target ? color : undefined, color: completed >= target ? '#fff' : undefined }} aria-label="Marcar etapa">{completed >= target && <Check size={20} />}</button>
    </div>
  </article>;
}

function EmptyState({ onCreate }: { onCreate: () => void }) {
  return <div className="flex min-h-[620px] flex-col items-center justify-center px-6 text-center"><div className="relative flex h-36 w-56 items-center justify-center rounded-[45%] bg-[#f0e9e6] text-zinc-500"><span className="absolute -left-3 top-3 h-20 w-20 rounded-full bg-white/60" /><HeartShape /></div><h2 className="mt-10 text-2xl font-medium text-zinc-800 dark:text-white">Crie hábitos que permanecem</h2><p className="mt-4 max-w-sm text-base leading-6 text-zinc-500">Crie um bom hábito ou evite um hábito ruim. Comece agora e construa sua sequência.</p><button onClick={onCreate} className="mt-7 rounded-full bg-[#ff1744] px-6 py-3 text-sm font-medium text-white">CRIAR HÁBITO</button></div>;
}

function HeartShape() {
  return <svg viewBox="0 0 24 24" className="relative h-16 w-16 fill-current"><path d="M12 21s-7.2-4.35-9.5-8.4C.65 9.35 2.2 5.5 5.7 5.1c2.1-.25 3.55.95 4.3 2.15.75-1.2 2.2-2.4 4.3-2.15 3.5.4 5.05 4.25 3.2 7.5C19.2 16.65 12 21 12 21Z" /></svg>;
}

function PresetList({ presets, onBack, onOpen, onCreate }: { presets: HabitPreset[]; onBack: () => void; onOpen: (preset: HabitPreset) => void; onCreate: () => void }) {
  return <div className="min-h-dvh bg-[#fafafa] pb-20 dark:bg-zinc-950"><header className="sticky top-0 z-30 bg-[#2196f3] text-white material-shadow dark:bg-[#1565c0]"><div className="flex h-14 items-center px-4"><button onClick={onBack} className="-ml-2 p-2" aria-label="Voltar"><ArrowLeft size={26} /></button><h1 className="ml-2 flex-1 text-[21px] font-medium">Presets de hábitos</h1><button onClick={onCreate} className="-mr-2 p-2" aria-label="Criar preset"><Plus size={25} /></button></div></header><main className="mx-auto max-w-md"><h2 className="bg-white px-4 py-3 text-xs font-medium text-[#168bea] dark:bg-zinc-900">BONS HÁBITOS</h2>{presets.filter((preset) => preset.positive).map((preset) => <PresetRow key={preset.id} preset={preset} onClick={() => onOpen(preset)} />)}<h2 className="mt-2 bg-white px-4 py-3 text-xs font-medium text-[#168bea] dark:bg-zinc-900">HÁBITOS A EVITAR</h2>{presets.filter((preset) => !preset.positive).map((preset) => <PresetRow key={preset.id} preset={preset} onClick={() => onOpen(preset)} />)}</main></div>;
}

function PresetRow({ preset, onClick }: { preset: HabitPreset; onClick: () => void }) {
  const Icon = habitIcon(preset.icon);
  return <button onClick={onClick} className="flex min-h-14 w-full items-center gap-4 border-b border-zinc-100 bg-white px-4 text-left transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800"><span className="flex h-9 w-9 items-center justify-center rounded-full text-white" style={{ backgroundColor: habitColor(preset.color) }}><Icon size={20} /></span><span className="text-[15px] text-zinc-800 dark:text-zinc-100">{preset.name}</span></button>;
}

function HabitEditor({ kind, draft, setDraft, onBack, onSave, onUse }: { kind: EditorKind; draft: HabitInput; setDraft: (draft: HabitInput) => void; onBack: () => void; onSave: () => void; onUse?: () => void }) {
  const Icon = habitIcon(draft.icon);
  const foreground = draft.color === '#ff9800' ? '#1f2937' : '#fff';
  const update = (changes: Partial<HabitInput>) => setDraft({ ...draft, ...changes });
  return <div className="min-h-dvh bg-[#fafafa] dark:bg-zinc-950"><header className="sticky top-0 z-30 text-white material-shadow" style={{ backgroundColor: draft.color }}><div className="flex h-14 items-center px-4" style={{ color: foreground }}><button onClick={onBack} className="-ml-2 p-2" aria-label="Voltar"><ArrowLeft size={27} /></button><h1 className="ml-2 flex-1 text-[21px] font-medium">{kind === 'preset' ? 'Preset de hábito' : 'Novo hábito'}</h1>{onUse && <button onClick={onUse} disabled={!draft.name.trim()} className="mr-2 text-sm font-medium disabled:opacity-40">USAR</button>}<button onClick={onSave} disabled={!draft.name.trim()} className="text-sm font-bold disabled:opacity-40">SALVAR</button></div></header><main className="mx-auto max-w-md overflow-hidden"><section className="px-5 pb-8 pt-8 text-center" style={{ backgroundColor: draft.color, color: foreground }}><div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full border-2" style={{ borderColor: `${foreground}cc` }}><Icon size={58} /></div><label className="mt-6 block text-left text-sm opacity-75">Nome do hábito</label><input autoFocus value={draft.name} maxLength={50} onChange={(event) => update({ name: event.target.value })} placeholder="Ex.: Escovar os dentes" className="w-full border-b-2 bg-transparent py-2 text-2xl font-medium outline-none placeholder:opacity-60" style={{ borderColor: `${foreground}aa`, color: foreground }} /></section><section className="space-y-5 bg-white p-5 dark:bg-zinc-900"><div className="flex gap-3"><ChoiceButton active={draft.positive} onClick={() => update({ positive: true })} color={draft.color}>Bom hábito</ChoiceButton><ChoiceButton active={!draft.positive} onClick={() => update({ positive: false })} color={draft.color}>Evitar hábito</ChoiceButton></div><EditorRow label="Frequência diária" icon={<ChevronDown size={20} />}><select value={draft.dailyTarget} onChange={(event) => update({ dailyTarget: Number(event.target.value) })} className="w-full bg-transparent text-right text-base outline-none"><option value={1}>1 vez ao dia</option><option value={2}>2 vezes ao dia</option><option value={3}>3 vezes ao dia</option><option value={4}>4 vezes ao dia</option><option value={5}>5 vezes ao dia</option></select></EditorRow><EditorRow label="Repetir nestes dias" icon={<span className="text-lg">↻</span>}><div className="flex gap-1.5">{DAYS.map((day, index) => <button key={`${day}-${index}`} onClick={() => update({ repeatDays: draft.repeatDays.includes(index) ? draft.repeatDays.filter((value) => value !== index) : [...draft.repeatDays, index].sort() })} className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-medium ${draft.repeatDays.includes(index) ? 'text-white' : 'bg-zinc-100 text-zinc-400 dark:bg-zinc-800'}`} style={draft.repeatDays.includes(index) ? { backgroundColor: draft.color } : undefined}>{day}</button>)}</div></EditorRow><EditorRow label="Cor" icon={<span className="text-lg">●</span>}><div className="flex flex-wrap justify-end gap-2">{HABIT_COLORS.map((color) => <button key={color} onClick={() => update({ color })} className={`h-7 w-7 rounded-full border-2 ${draft.color === color ? 'border-zinc-800 dark:border-white' : 'border-transparent'}`} style={{ backgroundColor: color }} aria-label="Escolher cor" />)}</div></EditorRow><EditorRow label="Ícone" icon={<Icon size={20} />}><div className="flex max-w-[230px] flex-wrap justify-end gap-2">{HABIT_ICON_OPTIONS.map((name) => { const OptionIcon = habitIcon(name); return <button key={name} onClick={() => update({ icon: name })} className={`flex h-9 w-9 items-center justify-center rounded-full ${draft.icon === name ? 'text-white' : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800'}`} style={draft.icon === name ? { backgroundColor: draft.color } : undefined}><OptionIcon size={18} /></button>; })}</div></EditorRow></section></main></div>;
}

function ChoiceButton({ active, onClick, color, children }: { active: boolean; onClick: () => void; color: string; children: string }) {
  return <button onClick={onClick} className={`flex-1 rounded-lg border px-3 py-3 text-sm font-medium ${active ? 'text-white' : 'border-zinc-200 text-zinc-500 dark:border-zinc-700 dark:text-zinc-400'}`} style={active ? { backgroundColor: color, borderColor: color } : undefined}>{children}</button>;
}

function EditorRow({ label, icon, children }: { label: string; icon: React.ReactNode; children: React.ReactNode }) {
  return <div className="border-b border-zinc-200 pb-4 dark:border-zinc-700"><div className="mb-3 flex items-center gap-3 text-[16px] text-zinc-700 dark:text-zinc-200"><span className="text-zinc-500">{icon}</span><span>{label}</span></div>{children}</div>;
}

function HabitCalendar({ habit, onBack, onDelete }: { habit: Habit; onBack: () => void; onDelete: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = Array.from({ length: Math.ceil((firstDay + daysInMonth) / 7) * 7 }, (_, index) => index - firstDay + 1);
  const color = habitColor(habit.color);
  const Icon = habitIcon(habit.icon);
  const deleteHabit = () => { if (window.confirm('Excluir este hábito?')) onDelete(); };
  return <div className="min-h-dvh bg-[#fafafa] dark:bg-zinc-950"><header className="sticky top-0 z-30 bg-[#2196f3] text-white material-shadow dark:bg-[#1565c0]"><div className="flex h-14 items-center px-4"><button onClick={onBack} className="-ml-2 p-2" aria-label="Voltar"><ArrowLeft size={26} /></button><h1 className="ml-2 flex-1 truncate text-[20px] font-medium">{habit.name}</h1><div className="relative"><button onClick={() => setMenuOpen(!menuOpen)} className="-mr-2 p-2" aria-label="Mais opções"><EllipsisVertical size={24} /></button>{menuOpen && <div className="absolute right-0 top-12 z-40 w-36 bg-white text-sm text-[#d32f2f] material-shadow dark:bg-zinc-800"><button onClick={deleteHabit} className="flex w-full items-center gap-2 px-4 py-3 text-left"><Trash2 size={16} />Excluir</button></div>}</div></div></header><main className="mx-auto max-w-md p-4"><section className="bg-white p-5 text-center material-shadow-soft dark:bg-zinc-900"><div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full text-white" style={{ backgroundColor: color }}><Icon size={30} /></div><h2 className="mt-3 text-xl text-zinc-800 dark:text-white">{new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(now)}</h2><div className="mt-5 grid grid-cols-7 gap-y-3 text-center text-xs text-zinc-400">{DAYS.map((day, index) => <span key={`${day}-${index}`}>{day}</span>)}{cells.map((day, index) => { if (day < 1 || day > daysInMonth) return <span key={index} />; const date = toISO(new Date(year, month, day)); const scheduled = (habit.repeatDays ?? [0, 1, 2, 3, 4, 5, 6]).includes(new Date(year, month, day).getDay()); const done = habitCompleted(habit, date) > 0; return <span key={index} className={`mx-auto flex h-9 w-9 items-center justify-center rounded-full text-sm ${done ? 'text-white' : scheduled ? 'border-2' : 'text-zinc-300'}`} style={done ? { backgroundColor: color } : scheduled ? { borderColor: color, color } : undefined}>{day}</span>; })}</div><div className="mt-5 flex justify-center gap-4 text-xs text-zinc-500"><span className="flex items-center gap-1"><i className="h-3 w-3 rounded-full" style={{ backgroundColor: color }} />Feito</span><span className="flex items-center gap-1"><i className="h-3 w-3 rounded-full border-2" style={{ borderColor: color }} />Programado</span></div></section><p className="mt-4 text-center text-xs text-zinc-400">Segure um hábito na lista para abrir este calendário.</p></main></div>;
}

function habitToInput(habit: Habit): HabitInput {
  return { name: habit.name, dailyTarget: habit.dailyTarget ?? 1, color: habitColor(habit.color), icon: habit.icon || 'heart', positive: habit.positive !== false, repeatDays: habit.repeatDays ?? [0, 1, 2, 3, 4, 5, 6] };
}
