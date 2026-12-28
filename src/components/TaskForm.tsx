import { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, Briefcase, Check, Gamepad2, Leaf, ListChecks, Palette, Swords, Tag, Trash2, User, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { DIFFICULTIES, TASK_TAGS, type CategoryId, type Difficulty, type Task, type TaskTag } from '@/types';

interface Props {
  open: boolean;
  editing: Task | null;
  defaultDate: string;
  onClose: () => void;
  onSave: (task: Omit<Task, 'id' | 'completed'> & { id?: string }) => void;
  onDelete?: (id: string) => void;
}

const DURATIONS = [15, 30, 45, 60, 90, 120, 180, 240];
const DEFAULT_TASK_COLOR = '#4caf50';
const TASK_COLORS = ['#4caf50', '#607d8b', '#2196f3', '#f44336', '#3f51b5', '#ff9800', '#e91e63', '#009688', '#ff5722', '#9c27b0', '#795548', '#cddc39'];
const TAG_ICONS: Record<TaskTag, LucideIcon> = { learning: BookOpen, wellness: Leaf, personal: User, work: Briefcase, fun: Gamepad2, chores: ListChecks };

export default function TaskForm({ open, editing, defaultDate, onClose, onSave, onDelete }: Props) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(defaultDate);
  const [startTime, setStartTime] = useState('08:00');
  const [duration, setDuration] = useState(60);
  const [category, setCategory] = useState<CategoryId>('trabalho');
  const [difficulty, setDifficulty] = useState<Difficulty>('facil');
  const [dailyChallenge, setDailyChallenge] = useState(false);
  const [tags, setTags] = useState<TaskTag[]>(['work']);
  const [color, setColor] = useState(DEFAULT_TASK_COLOR);
  const [tagsOpen, setTagsOpen] = useState(false);
  const [colorOpen, setColorOpen] = useState(false);
  const [tagDraft, setTagDraft] = useState<TaskTag[]>([]);
  const [colorDraft, setColorDraft] = useState(DEFAULT_TASK_COLOR);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setTitle(editing.title);
      setDate(editing.date);
      setStartTime(editing.startTime);
      setDuration(editing.duration);
      setCategory(editing.category);
      setDifficulty(editing.difficulty);
      setDailyChallenge(editing.dailyChallenge ?? false);
      setTags(editing.tags ?? []);
      setColor(editing.color ?? DEFAULT_TASK_COLOR);
    } else {
      setTitle('');
      setDate(defaultDate);
      setStartTime('');
      setDuration(60);
      setCategory('trabalho');
      setDifficulty('facil');
      setDailyChallenge(false);
      setTags(['work']);
      setColor(DEFAULT_TASK_COLOR);
    }
    setTagsOpen(false);
    setColorOpen(false);
  }, [open, editing, defaultDate]);

  if (!open) return null;
  const canSave = title.trim().length > 0;
  const selectedTagLabels = TASK_TAGS.filter((tag) => tags.includes(tag.id)).map((tag) => tag.label);

  const submit = () => {
    if (!canSave) return;
    onSave({ id: editing?.id, title: title.trim(), date, startTime, duration, category, difficulty, dailyChallenge, tags, color });
  };

  const openTagPicker = () => {
    setTagDraft(tags);
    setTagsOpen(true);
    setColorOpen(false);
  };

  const openColorPicker = () => {
    setColorDraft(color);
    setColorOpen(true);
    setTagsOpen(false);
  };

  return <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 sm:items-center">
    <div className="absolute inset-0" onClick={onClose} />
    <div className="relative max-h-[82dvh] w-full overflow-y-auto rounded-t-[24px] bg-white material-shadow animate-slide-up dark:bg-zinc-900 sm:max-w-md sm:rounded-lg">
      <header className="flex items-center gap-2 border-b border-zinc-100 px-4 py-4 dark:border-zinc-800">
        <button onClick={onClose} className="p-1 text-zinc-400" aria-label="Fechar"><X size={22} /></button>
        <input autoFocus value={title} onChange={(event) => setTitle(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') submit(); }} placeholder="e.g. Go for a run" aria-label="Nome da tarefa" className="min-w-0 flex-1 bg-transparent text-[22px] text-zinc-800 outline-none placeholder:text-zinc-400 dark:text-white" />
        <button onClick={submit} disabled={!canSave} className="p-1 text-zinc-400 transition-colors hover:text-[#2196f3] disabled:opacity-40" aria-label="Salvar tarefa"><ArrowRight size={32} /></button>
      </header>

      <div className="space-y-5 p-4">
        <div className="grid grid-cols-2 gap-4"><label className="block"><span className="mb-1 block text-sm text-zinc-600 dark:text-zinc-300">Data</span><input type="date" value={date} onChange={(event) => setDate(event.target.value)} className="w-full border-b-2 border-zinc-300 bg-transparent py-2 text-zinc-900 outline-none focus:border-[#2196f3] dark:border-zinc-600 dark:text-white" /></label><label className="block"><span className="mb-1 block text-sm text-zinc-600 dark:text-zinc-300">Começa às (opcional)</span><input type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} className="w-full border-b-2 border-zinc-300 bg-transparent py-2 text-zinc-900 outline-none focus:border-[#2196f3] dark:border-zinc-600 dark:text-white" /></label></div>

        <div><p className="mb-2 text-sm text-zinc-600 dark:text-zinc-300">Duração</p><div className="grid grid-cols-4 gap-2">{DURATIONS.map((item) => <button key={item} type="button" onClick={() => setDuration(item)} className={`border py-2 text-sm ${duration === item ? 'border-[#2196f3] bg-[#2196f3] text-white' : 'border-zinc-300 text-zinc-600 dark:border-zinc-600 dark:text-zinc-300'}`}>{item < 60 ? `${item} min` : `${item / 60}h${item % 60 ? item % 60 : ''}`}</button>)}</div></div>

        <div className="grid grid-cols-[1fr_1fr_56px] gap-3">
          <button type="button" onClick={() => setDailyChallenge((current) => !current)} className={`flex min-w-0 items-center gap-2 rounded-md border px-3 py-3 text-left ${dailyChallenge ? 'border-[#ff1744] bg-rose-50 text-[#ff1744] dark:bg-rose-950/30' : 'border-zinc-200 text-zinc-500 dark:border-zinc-700'}`}><Swords size={22} className="shrink-0" /><span className="truncate text-sm">Challenge</span></button>
          <button type="button" onClick={openTagPicker} className="flex min-w-0 items-center gap-2 rounded-md border border-zinc-200 px-3 py-3 text-left dark:border-zinc-700"><Tag size={22} className="shrink-0 text-zinc-500" /><span className="min-w-0 truncate text-sm text-zinc-800 dark:text-zinc-100">{selectedTagLabels.length ? selectedTagLabels.join(', ') : 'Tags'}</span></button>
          <button type="button" onClick={openColorPicker} className="flex items-center justify-center rounded-md border border-zinc-200 dark:border-zinc-700" aria-label="Escolher cor"><span className="h-8 w-8 rounded-full" style={{ backgroundColor: color }}><Palette size={16} className="m-auto translate-y-1.5 text-white/80" /></span></button>
        </div>

        <div><p className="mb-2 text-sm text-zinc-600 dark:text-zinc-300">Dificuldade</p><div className="flex gap-2">{DIFFICULTIES.map((item) => <button key={item.id} type="button" onClick={() => setDifficulty(item.id)} className={`flex-1 border py-2 text-sm ${difficulty === item.id ? 'border-[#ff1744] bg-[#ff1744] text-white' : 'border-zinc-300 text-zinc-600 dark:border-zinc-600 dark:text-zinc-300'}`}>{item.label}</button>)}</div></div>
      </div>

      {editing && onDelete && <button onClick={() => onDelete(editing.id)} className="m-4 flex items-center gap-2 text-sm text-[#ff1744]"><Trash2 size={18} /> Excluir tarefa</button>}
    </div>

    {tagsOpen && <div className="fixed inset-0 z-[70] flex items-end bg-black/50 sm:items-center sm:justify-center"><button className="absolute inset-0" onClick={() => setTagsOpen(false)} aria-label="Fechar seleção de tags" /><section className="relative w-full bg-white px-6 pb-6 pt-5 shadow-2xl animate-slide-up dark:bg-zinc-900 sm:max-w-md"><div className="mb-3 flex items-center gap-4"><span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#ff1744] text-white"><Tag size={29} /></span><h3 className="text-[25px] font-bold text-[#ff1744]">Choose some tags</h3></div><div className="divide-y divide-zinc-100 dark:divide-zinc-800">{TASK_TAGS.map((tag) => { const Icon = TAG_ICONS[tag.id]; return <label key={tag.id} className="flex cursor-pointer items-center justify-between py-3 text-[18px] text-zinc-900 dark:text-white"><span className="flex items-center gap-5"><Icon size={28} style={{ color: tag.color }} />{tag.label}</span><input type="checkbox" checked={tagDraft.includes(tag.id)} onChange={() => setTagDraft((current) => current.includes(tag.id) ? current.filter((item) => item !== tag.id) : [...current, tag.id])} className="h-6 w-6 accent-[#ff1744]" /></label>; })}</div><div className="mt-5 flex justify-end gap-7"><button type="button" onClick={() => setTagsOpen(false)} className="px-2 py-2 text-[17px] font-bold text-[#ff1744]">CANCEL</button><button type="button" onClick={() => { setTags(tagDraft); setTagsOpen(false); }} className="px-2 py-2 text-[17px] font-bold text-[#ff1744]">OK</button></div></section></div>}

    {colorOpen && <div className="fixed inset-0 z-[70] flex items-end bg-black/50 sm:items-center sm:justify-center"><button className="absolute inset-0" onClick={() => setColorOpen(false)} aria-label="Fechar seleção de cores" /><section className="relative w-full bg-white px-6 pb-7 pt-5 shadow-2xl animate-slide-up dark:bg-zinc-900 sm:max-w-md"><div className="mb-6 flex items-center gap-4"><span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#ff1744] text-white"><Palette size={29} /></span><h3 className="text-[25px] font-bold text-[#ff1744]">Choose color</h3></div><div className="grid grid-cols-4 gap-4 px-3">{TASK_COLORS.map((item) => <button key={item} type="button" onClick={() => setColorDraft(item)} className="relative flex aspect-square items-center justify-center rounded-full" style={{ backgroundColor: item }} aria-label={`Escolher cor ${item}`}>{colorDraft === item && <Check size={30} className="text-white" strokeWidth={3} />}</button>)}</div><div className="mt-7 flex justify-end"><button type="button" onClick={() => setColorOpen(false)} className="px-2 py-2 text-[17px] font-bold text-[#ff1744]">CANCEL</button><button type="button" onClick={() => { setColor(colorDraft); setColorOpen(false); }} className="ml-6 px-2 py-2 text-[17px] font-bold text-[#ff1744]">OK</button></div></section></div>}
  </div>;
}
