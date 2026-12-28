import { useEffect, useState } from 'react';
import { ArrowRight, Bell, CalendarDays, Check, Clock3, Flower2, Palette, Repeat2, SlidersHorizontal, Swords, Tag, Timer, Trash2 } from 'lucide-react';
import { DIFFICULTIES, TASK_TAGS, type Difficulty, type Task, type TaskTag } from '@/types';
import { DEFAULT_TASK_ICON, TASK_ICON_OPTIONS } from '@/lib/taskIcons';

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
const TASK_COLORS = ['#4caf50', '#607d8b', '#2196f3', '#f44336', '#3f51b5', '#ff9800', '#e91e63', '#009688', '#ff5722', '#795548', '#cddc39'];

export default function TaskForm({ open, editing, defaultDate, onClose, onSave, onDelete }: Props) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(defaultDate);
  const [startTime, setStartTime] = useState('');
  const [duration, setDuration] = useState(60);
  const [difficulty, setDifficulty] = useState<Difficulty>('facil');
  const [dailyChallenge, setDailyChallenge] = useState(false);
  const [tags, setTags] = useState<TaskTag[]>(['work']);
  const [color, setColor] = useState(DEFAULT_TASK_COLOR);
  const [icon, setIcon] = useState(DEFAULT_TASK_ICON);
  const [tagsOpen, setTagsOpen] = useState(false);
  const [colorOpen, setColorOpen] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const [iconOpen, setIconOpen] = useState(false);
  const [tagDraft, setTagDraft] = useState<TaskTag[]>([]);
  const [colorDraft, setColorDraft] = useState(DEFAULT_TASK_COLOR);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setTitle(editing.title);
      setDate(editing.date ?? '');
      setStartTime(editing.startTime);
      setDuration(editing.duration);
      setDifficulty(editing.difficulty);
      setDailyChallenge(editing.dailyChallenge ?? false);
      setTags(editing.tags ?? []);
      setColor(editing.color ?? DEFAULT_TASK_COLOR);
      setIcon(editing.icon ?? DEFAULT_TASK_ICON);
    } else {
      setTitle('');
      setDate(defaultDate);
      setStartTime('');
      setDuration(60);
      setDifficulty('facil');
      setDailyChallenge(false);
      setTags(['work']);
      setColor(DEFAULT_TASK_COLOR);
      setIcon(DEFAULT_TASK_ICON);
    }
    setTagsOpen(false);
    setColorOpen(false);
    setDateOpen(false);
    setIconOpen(false);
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
    onSave({ id: editing?.id, title: title.trim(), date, startTime, duration, difficulty, dailyChallenge, tags, color, icon });
  };

  const closePickers = () => {
    setTagsOpen(false);
    setColorOpen(false);
    setDateOpen(false);
    setIconOpen(false);
  };

  const openTagPicker = () => {
    setTagDraft(tags);
    closePickers();
    setTagsOpen(true);
  };

  const openColorPicker = () => {
    setColorDraft(color);
    closePickers();
    setColorOpen(true);
  };

  const openDatePicker = () => {
    closePickers();
    setDateOpen(true);
  };

  const openIconPicker = () => {
    closePickers();
    setIconOpen(true);
  };

  const cycleDuration = () => {
    const currentIndex = DURATIONS.indexOf(duration);
    setDuration(DURATIONS[(currentIndex + 1) % DURATIONS.length]);
  };

  const cycleDifficulty = () => {
    const currentIndex = DIFFICULTIES.findIndex((item) => item.id === difficulty);
    setDifficulty(DIFFICULTIES[(currentIndex + 1) % DIFFICULTIES.length].id);
  };

  return <div className="fixed inset-0 z-50 bg-black/30" onClick={onClose}>
    <section className="fixed inset-x-0 bottom-[60px] z-[60] h-[20.6dvh] bg-[#FAFAFA] text-zinc-800 animate-slide-up dark:bg-zinc-900 dark:text-zinc-100" onClick={(event) => event.stopPropagation()} aria-label="Criar tarefa">
      <div className="grid h-full grid-rows-[1fr_1fr_1.35fr] gap-1 px-3 py-2">
        <div className="flex min-h-0 items-center gap-2">
          <input autoFocus value={title} onChange={(event) => setTitle(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') submit(); }} placeholder="e.g. Go for a run" aria-label="Nome da tarefa" className="min-w-0 flex-1 bg-transparent text-[20px] leading-none outline-none placeholder:text-zinc-400 caret-[#2196f3] dark:placeholder:text-zinc-500 sm:text-[22px]" />
          {editing && onDelete && <button type="button" onClick={() => onDelete(editing.id)} className="flex h-10 w-10 shrink-0 items-center justify-center text-zinc-400 transition-colors hover:text-[#ff1744] active:scale-95" aria-label="Excluir tarefa"><Trash2 size={21} /></button>}
          <button type="button" onClick={submit} disabled={!canSave} className="flex h-10 w-10 shrink-0 items-center justify-center text-zinc-400 transition-colors hover:text-[#2196f3] active:scale-95 disabled:opacity-40" aria-label="Salvar tarefa"><ArrowRight size={34} strokeWidth={2.2} /></button>
        </div>

        <div className="flex min-h-0 items-center gap-1 text-zinc-500 dark:text-zinc-400">
          <button type="button" onClick={() => setDailyChallenge((current) => !current)} className={`flex min-w-0 flex-1 items-center gap-1.5 text-left transition-colors ${dailyChallenge ? 'text-[#ff1744]' : 'text-zinc-500 dark:text-zinc-400'}`} aria-pressed={dailyChallenge}><Swords size={21} className="shrink-0" /><span className="truncate text-[12px] font-medium sm:text-[14px]">Challenge</span></button>
          <button type="button" onClick={openTagPicker} className="flex min-w-0 flex-1 items-center gap-1.5 text-left text-zinc-500 dark:text-zinc-400"><Tag size={21} className="shrink-0" /><span className="truncate text-[12px] font-medium sm:text-[14px]">{selectedTagLabels.length ? selectedTagLabels.join(', ') : 'Tags'}</span></button>
          <button type="button" onClick={cycleDifficulty} className="flex min-w-0 flex-1 items-center gap-1.5 text-left text-zinc-500 dark:text-zinc-400" aria-label="Alterar dificuldade"><SlidersHorizontal size={20} className="shrink-0" /><span className="truncate text-[12px] font-medium sm:text-[14px]">{difficultyLabel(difficulty)}</span></button>
          <button type="button" onClick={openIconPicker} className="flex h-10 w-10 shrink-0 items-center justify-center text-zinc-500 transition-colors hover:text-[#ff1744] dark:text-zinc-400" aria-label="Escolher ícone da tarefa"><Flower2 size={26} /></button>
          <button type="button" onClick={openColorPicker} className="flex h-10 w-10 shrink-0 items-center justify-center text-zinc-500 dark:text-zinc-400" aria-label="Escolher cor"><span className="relative flex h-9 w-9 items-center justify-center rounded-full" style={{ backgroundColor: color }}><Palette size={15} className="text-white/90" /></span></button>
        </div>

        <div className="grid min-h-0 grid-cols-5 items-stretch gap-1 text-center">
          <button type="button" onClick={openDatePicker} className="flex min-w-0 flex-col items-center justify-center gap-0.5 text-zinc-900 transition-colors active:text-[#2196f3] dark:text-zinc-100" aria-label="Escolher data da tarefa"><CalendarDays size={25} className="text-[#2196f3]" /><span className="w-full truncate text-[11px] font-medium leading-tight sm:text-[13px]">{formatDateLabel(date, defaultDate)}</span></button>
          <label className="relative flex min-w-0 cursor-pointer flex-col items-center justify-center gap-0.5 text-zinc-900 dark:text-zinc-100"><Clock3 size={25} className="text-[#2196f3]" /><span className="w-full truncate text-[11px] font-medium leading-tight sm:text-[13px]">{startTime ? formatTimeLabel(startTime) : 'At start'}</span><input type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} aria-label="Horário de início" className="absolute inset-0 h-full w-full cursor-pointer opacity-0" /></label>
          <button type="button" onClick={cycleDuration} className="flex min-w-0 flex-col items-center justify-center gap-0.5 text-zinc-900 transition-colors active:text-[#2196f3] dark:text-zinc-100" aria-label="Alterar duração"><Timer size={25} className="text-[#2196f3]" /><span className="w-full truncate text-[11px] font-medium leading-tight sm:text-[13px]">{formatDuration(duration)}</span></button>
          <div className="flex min-w-0 flex-col items-center justify-center gap-0.5 text-zinc-900 dark:text-zinc-100" aria-label="Repetição: não repetir"><Repeat2 size={25} className="text-[#2196f3]" /><span className="w-full truncate text-[11px] font-medium leading-tight sm:text-[13px]">No repeat</span></div>
          <div className="flex min-w-0 flex-col items-center justify-center gap-0.5 text-zinc-900 dark:text-zinc-100" aria-label="Início: ao começar"><Bell size={25} className="text-[#2196f3]" /><span className="w-full truncate text-[11px] font-medium leading-tight sm:text-[13px]">At start</span></div>
        </div>
      </div>
    </section>

    {dateOpen && <div className="fixed inset-0 z-[70] flex items-end bg-black/45" onClick={() => setDateOpen(false)}><section className="relative w-full bg-[#FAFAFA] px-5 pb-5 pt-4 animate-slide-up dark:bg-zinc-900" onClick={(event) => event.stopPropagation()}><h3 className="mb-2 text-lg font-semibold text-zinc-800 dark:text-white">Data da tarefa</h3><button type="button" onClick={() => { setDate(''); setDateOpen(false); }} className={`flex w-full items-center justify-between border-t border-zinc-200 py-3 text-left text-[16px] dark:border-zinc-700 ${!date ? 'font-semibold text-[#2196f3]' : 'text-zinc-700 dark:text-zinc-200'}`}><span>Bucket list</span><span className="text-sm text-zinc-400">Sem data</span></button><label className="flex items-center justify-between border-t border-zinc-200 py-3 text-[16px] text-zinc-700 dark:border-zinc-700 dark:text-zinc-200"><span>Escolher data</span><input type="date" value={date} onChange={(event) => setDate(event.target.value)} className="bg-transparent text-right outline-none dark:text-white" /></label><button type="button" onClick={() => { setDate(defaultDate); setDateOpen(false); }} className="mt-2 w-full bg-[#2196f3] py-3 text-sm font-semibold text-white">Hoje</button></section></div>}

    {tagsOpen && <div className="fixed inset-0 z-[70] flex items-end bg-black/45" onClick={() => setTagsOpen(false)}><section className="relative w-full bg-[#FAFAFA] px-5 pb-5 pt-4 animate-slide-up dark:bg-zinc-900" onClick={(event) => event.stopPropagation()}><h3 className="mb-2 text-lg font-semibold text-zinc-800 dark:text-white">Escolha as tags</h3>{TASK_TAGS.map((tag) => <label key={tag.id} className="flex items-center justify-between border-t border-zinc-200 py-2.5 text-[16px] text-zinc-700 dark:border-zinc-700 dark:text-zinc-200"><span>{tag.label}</span><input type="checkbox" checked={tagDraft.includes(tag.id)} onChange={() => setTagDraft((current) => current.includes(tag.id) ? current.filter((item) => item !== tag.id) : [...current, tag.id])} className="h-5 w-5 accent-[#2196f3]" /></label>)}<div className="mt-3 flex justify-end gap-5"><button type="button" onClick={() => setTagsOpen(false)} className="px-2 py-2 text-sm font-bold text-zinc-500">CANCELAR</button><button type="button" onClick={() => { setTags(tagDraft); setTagsOpen(false); }} className="px-2 py-2 text-sm font-bold text-[#2196f3]">OK</button></div></section></div>}

    {colorOpen && <div className="fixed inset-0 z-[70] flex items-end bg-black/45" onClick={() => setColorOpen(false)}><section className="relative w-full bg-[#FAFAFA] px-5 pb-6 pt-4 animate-slide-up dark:bg-zinc-900" onClick={(event) => event.stopPropagation()}><h3 className="mb-5 text-lg font-semibold text-zinc-800 dark:text-white">Escolha uma cor</h3><div className="grid grid-cols-6 gap-3 px-1">{TASK_COLORS.map((item) => <button key={item} type="button" onClick={() => setColorDraft(item)} className="relative flex aspect-square items-center justify-center rounded-full" style={{ backgroundColor: item }} aria-label={`Escolher cor ${item}`}>{colorDraft === item && <Check size={23} className="text-white" strokeWidth={3} />}</button>)}</div><div className="mt-5 flex justify-end gap-5"><button type="button" onClick={() => setColorOpen(false)} className="px-2 py-2 text-sm font-bold text-zinc-500">CANCELAR</button><button type="button" onClick={() => { setColor(colorDraft); setColorOpen(false); }} className="px-2 py-2 text-sm font-bold text-[#2196f3]">OK</button></div></section></div>}

    {iconOpen && <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 p-4" onClick={() => setIconOpen(false)}><section className="flex max-h-[88dvh] w-full max-w-md flex-col overflow-hidden bg-white shadow-2xl dark:bg-zinc-900" onClick={(event) => event.stopPropagation()}><header className="flex items-center gap-4 bg-[#ff1744] px-5 py-4 text-white"><span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/20"><Flower2 size={27} /></span><h3 className="text-xl font-semibold">Choose icon</h3></header><div className="grid flex-1 grid-cols-5 gap-3 overflow-y-auto p-5">{TASK_ICON_OPTIONS.map((option) => { const Icon = option.icon; return <button key={option.id} type="button" onClick={() => { setIcon(option.id); setIconOpen(false); }} className={`relative flex h-12 items-center justify-center transition-transform active:scale-90 ${icon === option.id ? 'rounded-lg bg-rose-50 ring-2 ring-[#ff1744] dark:bg-rose-950/40' : ''}`} aria-label={option.label}><Icon size={30} style={{ color: option.color }} /></button>; })}</div><footer className="flex items-center justify-between border-t border-zinc-100 px-5 py-3 text-xs dark:border-zinc-800"><button type="button" onClick={() => { setIcon(''); setIconOpen(false); }} className="font-medium text-[#ff1744]">SEM ÍCONE</button><button type="button" onClick={() => setIconOpen(false)} className="font-medium text-[#ff1744]">CANCELAR</button></footer></section></div>}
  </div>;
}

function difficultyLabel(current: Difficulty): string {
  return DIFFICULTIES.find((item) => item.id === current)?.label ?? 'Fácil';
}

function formatDuration(duration: number): string {
  if (duration < 60) return `${duration}m`;
  return `${duration / 60}h`;
}

function formatDateLabel(date: string, today: string): string {
  if (!date) return 'Bucket list';
  if (date === today) return 'Today';
  const [, month, day] = date.split('-');
  return `${day}/${month}`;
}

function formatTimeLabel(time: string): string {
  const [hours, minutes] = time.split(':').map(Number);
  const period = hours >= 12 ? 'p.m.' : 'a.m.';
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${String(minutes).padStart(2, '0')} ${period}`;
}
