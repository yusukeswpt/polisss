import { useEffect, useState } from 'react';
import { ArrowRight, Bell, Check, Clock3, ListChecks, Palette, Repeat2, SlidersHorizontal, Swords, Tag, Timer, Trash2 } from 'lucide-react';
import { CATEGORIES, DIFFICULTIES, TASK_TAGS, type CategoryId, type Difficulty, type Task, type TaskTag } from '@/types';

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
export default function TaskForm({ open, editing, defaultDate, onClose, onSave, onDelete }: Props) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(defaultDate);
  const [startTime, setStartTime] = useState('');
  const [duration, setDuration] = useState(60);
  const [category, setCategory] = useState<CategoryId>('trabalho');
  const [difficulty, setDifficulty] = useState<Difficulty>('facil');
  const [dailyChallenge, setDailyChallenge] = useState(false);
  const [tags, setTags] = useState<TaskTag[]>(['work']);
  const [color, setColor] = useState(DEFAULT_TASK_COLOR);
  const [tagsOpen, setTagsOpen] = useState(false);
  const [colorOpen, setColorOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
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
    setCategoryOpen(false);
  }, [open, editing, defaultDate]);

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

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
    setCategoryOpen(false);
  };

  const openColorPicker = () => {
    setColorDraft(color);
    setColorOpen(true);
    setTagsOpen(false);
    setCategoryOpen(false);
  };

  const openCategoryPicker = () => {
    setCategoryOpen(true);
    setTagsOpen(false);
    setColorOpen(false);
  };

  const cycleDuration = () => {
    const currentIndex = DURATIONS.indexOf(duration);
    setDuration(DURATIONS[(currentIndex + 1) % DURATIONS.length]);
  };

  return <div className="fixed inset-0 z-50 bg-black/30" onClick={onClose}>
    <section className="fixed inset-x-0 bottom-[60px] z-[60] h-[20.6dvh] bg-[#FAFAFA] text-zinc-800 animate-slide-up" onClick={(event) => event.stopPropagation()} aria-label="Criar tarefa">
      <div className="grid h-full grid-rows-[1fr_1fr_1.35fr] gap-1 px-3 py-2">
        <div className="flex min-h-0 items-center gap-2">
          <input autoFocus value={title} onChange={(event) => setTitle(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') submit(); }} placeholder="e.g. Go for a run" aria-label="Nome da tarefa" className="min-w-0 flex-1 bg-transparent text-[20px] leading-none outline-none placeholder:text-zinc-400 caret-[#2196f3] sm:text-[22px]" />
          {editing && onDelete && <button type="button" onClick={() => onDelete(editing.id)} className="flex h-10 w-10 shrink-0 items-center justify-center text-zinc-400 transition-colors hover:text-[#ff1744] active:scale-95" aria-label="Excluir tarefa"><Trash2 size={21} /></button>}
          <button type="button" onClick={submit} disabled={!canSave} className="flex h-10 w-10 shrink-0 items-center justify-center text-zinc-400 transition-colors hover:text-[#2196f3] active:scale-95 disabled:opacity-40" aria-label="Salvar tarefa"><ArrowRight size={34} strokeWidth={2.2} /></button>
        </div>

        <div className="flex min-h-0 items-center gap-2 text-zinc-500">
          <button type="button" onClick={() => setDailyChallenge((current) => !current)} className={`flex min-w-0 flex-1 items-center gap-2 text-left transition-colors ${dailyChallenge ? 'text-[#ff1744]' : 'text-zinc-500'}`} aria-pressed={dailyChallenge}><Swords size={22} className="shrink-0" /><span className="truncate text-[13px] font-medium sm:text-[15px]">Challenge</span></button>
          <button type="button" onClick={openTagPicker} className="flex min-w-0 flex-1 items-center gap-2 text-left text-zinc-500"><Tag size={22} className="shrink-0" /><span className="truncate text-[13px] font-medium sm:text-[15px]">{selectedTagLabels.length ? selectedTagLabels.join(', ') : 'Tags'}</span></button>
          <button type="button" onClick={() => setDifficulty((current) => nextDifficulty(current))} className="flex min-w-0 flex-1 items-center gap-2 text-left text-zinc-500" aria-label="Alterar dificuldade"><SlidersHorizontal size={21} className="shrink-0" /><span className="truncate text-[13px] font-medium sm:text-[15px]">{difficultyLabel(difficulty)}</span></button>
          <button type="button" onClick={openColorPicker} className="flex h-10 w-10 shrink-0 items-center justify-center text-zinc-500" aria-label="Escolher cor"><span className="relative flex h-9 w-9 items-center justify-center rounded-full" style={{ backgroundColor: color }}><Palette size={15} className="text-white/90" /></span></button>
        </div>

        <div className="grid min-h-0 grid-cols-5 items-stretch gap-1 text-center">
          <button type="button" onClick={openCategoryPicker} className="flex min-w-0 flex-col items-center justify-center gap-0.5 text-zinc-900 transition-colors active:text-[#2196f3]" aria-label={`Lista: ${category}`}><ListChecks size={25} className="text-[#2196f3]" /><span className="w-full truncate text-[11px] font-medium leading-tight sm:text-[13px]">Bucket list</span></button>
          <label className="relative flex min-w-0 cursor-pointer flex-col items-center justify-center gap-0.5 text-zinc-900"><Clock3 size={25} className="text-[#2196f3]" /><span className="w-full truncate text-[11px] font-medium leading-tight sm:text-[13px]">{startTime ? formatTimeLabel(startTime) : 'At start'}</span><input type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} aria-label="Horário de início" className="absolute inset-0 h-full w-full cursor-pointer opacity-0" /></label>
          <button type="button" onClick={cycleDuration} className="flex min-w-0 flex-col items-center justify-center gap-0.5 text-zinc-900 transition-colors active:text-[#2196f3]" aria-label="Alterar duração"><Timer size={25} className="text-[#2196f3]" /><span className="w-full truncate text-[11px] font-medium leading-tight sm:text-[13px]">{formatDuration(duration)}</span></button>
          <button type="button" className="flex min-w-0 flex-col items-center justify-center gap-0.5 text-zinc-900" aria-label="Repetição: não repetir"><Repeat2 size={25} className="text-[#2196f3]" /><span className="w-full truncate text-[11px] font-medium leading-tight sm:text-[13px]">No repeat</span></button>
          <button type="button" className="flex min-w-0 flex-col items-center justify-center gap-0.5 text-zinc-900" aria-label="Início: ao começar"><Bell size={25} className="text-[#2196f3]" /><span className="w-full truncate text-[11px] font-medium leading-tight sm:text-[13px]">At start</span></button>
        </div>
      </div>
    </section>

    {categoryOpen && <div className="fixed inset-0 z-[70] flex items-end bg-black/45" onClick={() => setCategoryOpen(false)}><section className="relative w-full bg-[#FAFAFA] px-5 pb-5 pt-4 animate-slide-up" onClick={(event) => event.stopPropagation()}><h3 className="mb-2 text-lg font-semibold text-zinc-800">Escolha uma categoria</h3>{Object.values(CATEGORIES).map((item) => <button key={item.id} type="button" onClick={() => { setCategory(item.id); setCategoryOpen(false); }} className={`flex w-full items-center justify-between border-t border-zinc-200 py-3 text-left text-[16px] ${category === item.id ? 'font-semibold text-[#2196f3]' : 'text-zinc-700'}`}><span>{item.label}</span>{category === item.id && <Check size={20} />}</button>)}</section></div>}

    {tagsOpen && <div className="fixed inset-0 z-[70] flex items-end bg-black/45" onClick={() => setTagsOpen(false)}><section className="relative w-full bg-[#FAFAFA] px-5 pb-5 pt-4 animate-slide-up" onClick={(event) => event.stopPropagation()}><h3 className="mb-2 text-lg font-semibold text-zinc-800">Escolha as tags</h3>{TASK_TAGS.map((tag) => <label key={tag.id} className="flex items-center justify-between border-t border-zinc-200 py-2.5 text-[16px] text-zinc-700"><span>{tag.label}</span><input type="checkbox" checked={tagDraft.includes(tag.id)} onChange={() => setTagDraft((current) => current.includes(tag.id) ? current.filter((item) => item !== tag.id) : [...current, tag.id])} className="h-5 w-5 accent-[#2196f3]" /></label>)}<div className="mt-3 flex justify-end gap-5"><button type="button" onClick={() => setTagsOpen(false)} className="px-2 py-2 text-sm font-bold text-zinc-500">CANCELAR</button><button type="button" onClick={() => { setTags(tagDraft); setTagsOpen(false); }} className="px-2 py-2 text-sm font-bold text-[#2196f3]">OK</button></div></section></div>}

    {colorOpen && <div className="fixed inset-0 z-[70] flex items-end bg-black/45" onClick={() => setColorOpen(false)}><section className="relative w-full bg-[#FAFAFA] px-5 pb-6 pt-4 animate-slide-up" onClick={(event) => event.stopPropagation()}><h3 className="mb-5 text-lg font-semibold text-zinc-800">Escolha uma cor</h3><div className="grid grid-cols-6 gap-3 px-1">{TASK_COLORS.map((item) => <button key={item} type="button" onClick={() => setColorDraft(item)} className="relative flex aspect-square items-center justify-center rounded-full" style={{ backgroundColor: item }} aria-label={`Escolher cor ${item}`}>{colorDraft === item && <Check size={23} className="text-white" strokeWidth={3} />}</button>)}</div><div className="mt-5 flex justify-end gap-5"><button type="button" onClick={() => setColorOpen(false)} className="px-2 py-2 text-sm font-bold text-zinc-500">CANCELAR</button><button type="button" onClick={() => { setColor(colorDraft); setColorOpen(false); }} className="px-2 py-2 text-sm font-bold text-[#2196f3]">OK</button></div></section></div>}

  </div>;
}

function nextDifficulty(current: Difficulty): Difficulty {
  const currentIndex = DIFFICULTIES.findIndex((item) => item.id === current);
  return DIFFICULTIES[(currentIndex + 1) % DIFFICULTIES.length].id;
}

function difficultyLabel(current: Difficulty): string {
  return DIFFICULTIES.find((item) => item.id === current)?.label ?? 'Fácil';
}

function formatDuration(duration: number): string {
  if (duration < 60) return `${duration}m`;
  return `${duration / 60}h`;
}

function formatTimeLabel(time: string): string {
  const [hours, minutes] = time.split(':').map(Number);
  const period = hours >= 12 ? 'p.m.' : 'a.m.';
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${String(minutes).padStart(2, '0')} ${period}`;
}
