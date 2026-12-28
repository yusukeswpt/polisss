import { useRef, useState, type MouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { CalendarDays, Check, Clock3, Inbox, MoreHorizontal, MoreVertical, Star, Sun, Tag, Timer } from 'lucide-react';
import PlayerHeader from '@/components/PlayerHeader';
import type { AttributeId, Habit, PlayerProfile, Task } from '@/types';
import { TASK_TAGS } from '@/types';
import { getTaskIcon } from '@/lib/taskIcons';
import { addDays, formatPeriod, formatTimeRange, todayISO } from '@/lib/date';
import { habitColor, habitCompleted, habitIcon } from '@/lib/habits';

interface Props {
  tasks: Task[];
  habits: Habit[];
  profile: PlayerProfile;
  challengeIds: string[];
  onToggleTask: (id: string) => void;
  onScheduleTask: (id: string, date: string, startTime: string) => void;
  onOpenTask: (task: Task) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onDuplicateTask: (task: Task) => void;
  onOpenChallenge: () => void;
  onOpenPet: () => void;
  onOpenProfile: () => void;
  onOpenMenu: () => void;
  onOpenAttribute: (id: AttributeId) => void;
  onHabitIncrement: (id: string) => void;
  onOpenHabit: (id: string) => void;
}

const PERIODS = [
  { id: 'unscheduled', label: 'UNSCHEDULED' },
  { id: 'morning', label: 'MORNING' },
  { id: 'afternoon', label: 'AFTERNOON' },
  { id: 'evening', label: 'EVENING' },
  { id: 'night', label: 'NIGHT' },
];

export default function Today({ tasks, habits, profile, challengeIds, onToggleTask, onScheduleTask, onOpenTask, onEditTask, onDeleteTask, onDuplicateTask, onOpenChallenge, onOpenPet, onOpenProfile, onOpenMenu, onOpenAttribute, onHabitIncrement, onOpenHabit }: Props) {
  const today = todayISO();
  const dayTasks = tasks.filter((task) => task.date === today);
  const openTasks = dayTasks.filter((task) => !task.completed);
  const completedTasks = dayTasks.filter((task) => task.completed);

  return <div className="min-h-dvh bg-[#fafafa] pb-20 dark:bg-zinc-950">
    <PlayerHeader profile={profile} tasks={dayTasks} habits={habits} challengeIds={challengeIds} onChallenge={onOpenChallenge} onPet={onOpenPet} onProfile={onOpenProfile} onMenu={onOpenMenu} onAttribute={onOpenAttribute} />
    <main>
      {PERIODS.map((period) => {
        const periodTasks = openTasks.filter((task) => formatPeriod(task.startTime) === period.id);
        if (periodTasks.length === 0) return null;
        return <TaskPeriod key={period.id} label={period.label} tasks={periodTasks} challengeIds={challengeIds} onToggle={onToggleTask} onSchedule={onScheduleTask} onOpen={onOpenTask} onEdit={onEditTask} onDelete={onDeleteTask} onDuplicate={onDuplicateTask} />;
      })}
      <section className="mt-1 border-b border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"><div className="px-5 py-3"><h2 className="text-[15px] font-medium text-[#168bea]">HABITS</h2></div><div className="flex gap-5 overflow-x-auto px-5 pb-5">{habits.length === 0 ? <p className="py-5 text-sm text-zinc-500">Adicione hábitos para acompanhar sua rotina.</p> : habits.map((habit) => <HabitCircle key={habit.id} habit={habit} date={today} onClick={() => onHabitIncrement(habit.id)} onLongPress={() => onOpenHabit(habit.id)} />)}</div></section>
      {completedTasks.length > 0 && <section className="mt-1 border-b border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"><h2 className="px-5 py-3 text-[15px] font-medium text-[#168bea]">COMPLETED</h2>{completedTasks.map((task) => <TaskRow key={task.id} task={task} challenge={challengeIds.includes(task.id)} onToggle={onToggleTask} onSchedule={onScheduleTask} onOpen={onOpenTask} onEdit={onEditTask} onDelete={onDeleteTask} onDuplicate={onDuplicateTask} />)}</section>}
    </main>
  </div>;
}

function TaskPeriod({ label, tasks, challengeIds, onToggle, onSchedule, onOpen, onEdit, onDelete, onDuplicate }: { label: string; tasks: Task[]; challengeIds: string[]; onToggle: (id: string) => void; onSchedule: (id: string, date: string, startTime: string) => void; onOpen: (task: Task) => void; onEdit: (task: Task) => void; onDelete: (id: string) => void; onDuplicate: (task: Task) => void }) {
  return <section className="mt-1"><h2 className="bg-[#fafafa] px-5 py-3 text-[15px] font-medium text-[#168bea] dark:bg-zinc-950">{label}</h2>{tasks.map((task) => <TaskRow key={task.id} task={task} challenge={challengeIds.includes(task.id)} onToggle={onToggle} onSchedule={onSchedule} onOpen={onOpen} onEdit={onEdit} onDelete={onDelete} onDuplicate={onDuplicate} />)}</section>;
}

function TaskRow({ task, challenge, onToggle, onSchedule, onOpen, onEdit, onDelete, onDuplicate }: { task: Task; challenge: boolean; onToggle: (id: string) => void; onSchedule: (id: string, date: string, startTime: string) => void; onOpen: (task: Task) => void; onEdit: (task: Task) => void; onDelete: (id: string) => void; onDuplicate: (task: Task) => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [offset, setOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [quickActionOpen, setQuickActionOpen] = useState(false);
  const startX = useRef(0);
  const offsetRef = useRef(0);
  const dragging = useRef(false);
  const moved = useRef(false);
  const suppressClick = useRef(false);
  const primaryTag = TASK_TAGS.find((item) => item.id === task.tags?.[0]);
  const Icon = getTaskIcon(task.icon);
  const taskColor = task.color ?? primaryTag?.color ?? '#607d8b';

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    startX.current = event.clientX;
    offsetRef.current = 0;
    dragging.current = true;
    setIsDragging(true);
    moved.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    const nextOffset = Math.max(-160, Math.min(160, event.clientX - startX.current));
    if (Math.abs(nextOffset) > 8) moved.current = true;
    offsetRef.current = nextOffset;
    setOffset(nextOffset);
  };

  const finishPointer = (event?: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    dragging.current = false;
    setIsDragging(false);
    if (event?.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    suppressClick.current = moved.current;
    if (offsetRef.current > 90) onToggle(task.id);
    if (offsetRef.current < -90) setQuickActionOpen(true);
    offsetRef.current = 0;
    setOffset(0);
  };

  const guardClick = (event: MouseEvent<HTMLElement>): boolean => {
    if (!suppressClick.current) return false;
    event.preventDefault();
    event.stopPropagation();
    suppressClick.current = false;
    return true;
  };

  const schedule = (date: string, startTime: string = task.startTime) => {
    onSchedule(task.id, date, startTime);
    setQuickActionOpen(false);
  };

  return <>
    <div className="relative overflow-hidden border-b border-zinc-100 dark:border-zinc-800" onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={finishPointer} onPointerCancel={() => { dragging.current = false; setIsDragging(false); offsetRef.current = 0; setOffset(0); }}>
      <div className="absolute inset-0 flex items-center bg-[#4caf50] pl-5 text-white"><Check size={30} /></div>
      <div className="absolute inset-0 flex items-center justify-end bg-[#2196f3] pr-5 text-white"><CalendarDays size={30} /></div>
      <div onClick={(event) => { if (guardClick(event)) return; if ((event.target as HTMLElement).closest('[data-task-menu]')) return; onOpen(task); }} style={{ transform: `translateX(${offset}px)`, opacity: offset === 0 ? 1 : 0.72 }} className={`relative flex min-h-[70px] touch-pan-y select-none items-center gap-3 bg-white px-5 py-2 dark:bg-zinc-900 ${task.completed ? 'opacity-60' : ''} ${isDragging ? '' : 'transition-[transform,opacity] duration-200'}`}>
        <button onClick={(event) => { if (guardClick(event)) return; onOpen(task); }} style={!task.completed ? { backgroundColor: taskColor } : undefined} className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white ${task.completed ? 'bg-[#4caf50]' : ''}`} aria-label="Abrir tarefa">{task.completed ? <Check size={25} /> : <Icon size={21} />}</button>
        <button onClick={(event) => { if (guardClick(event)) return; onOpen(task); }} className="min-w-0 flex-1 text-left"><p className={`truncate text-[16px] leading-5 text-zinc-800 dark:text-zinc-100 ${task.completed ? 'line-through' : ''}`}>{task.title}</p><div className="mt-0.5 flex items-center gap-2 overflow-hidden text-[14px] text-zinc-500 dark:text-zinc-400"><span className="flex shrink-0 items-center gap-1" style={{ color: primaryTag?.color }}><Tag size={12} />{primaryTag?.label ?? 'Sem tag'}</span>{task.startTime && <span className="text-zinc-400">{formatTimeRange(task.startTime, task.duration)}</span>}{!task.startTime && <span className="text-zinc-400">for {formatTimeRange('', task.duration).replace('for ', '')}</span>}{task.tags?.slice(1, 3).map((tag) => <span key={tag} className="flex shrink-0 items-center gap-1 rounded-full bg-zinc-100 px-1.5 py-0.5 text-[11px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"><Tag size={10} />{TASK_TAGS.find((item) => item.id === tag)?.label}</span>)}{challenge && <Star size={16} fill="#ffbf00" className="shrink-0 text-[#ffbf00]" />}</div></button>
        <button data-task-menu onClick={(event) => { if (guardClick(event)) return; setMenuOpen(!menuOpen); }} className="-mr-2 p-2 text-zinc-500" aria-label="Opções da tarefa"><MoreVertical size={22} /></button>
        {menuOpen && <div data-task-menu className="absolute right-4 top-12 z-20 w-48 bg-white text-sm text-zinc-700 material-shadow dark:bg-zinc-800 dark:text-zinc-200"><button onClick={() => { setMenuOpen(false); onEdit(task); }} className="block w-full px-4 py-3 text-left">Set start time / Edit</button><button onClick={() => { setMenuOpen(false); onDuplicate(task); }} className="block w-full border-t border-zinc-100 px-4 py-3 text-left dark:border-zinc-700">Duplicate</button><button onClick={() => { setMenuOpen(false); onDelete(task.id); }} className="block w-full border-t border-zinc-100 px-4 py-3 text-left text-[#ff1744] dark:border-zinc-700">Remove</button></div>}
      </div>
    </div>
    {quickActionOpen && <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/55 p-5" onClick={() => setQuickActionOpen(false)}><section className="w-full max-w-md overflow-hidden bg-white text-zinc-700 shadow-2xl dark:bg-zinc-900 dark:text-zinc-100" onClick={(event) => event.stopPropagation()}><header className="bg-[#ff1744] px-5 py-5 text-white"><h3 className="text-[25px] font-semibold">Reschedule</h3><p className="mt-1 truncate text-sm text-white/80">{task.title}</p></header><div className="grid grid-cols-2 gap-2 p-5"><QuickAction icon={<Clock3 size={48} />} label="Start now" onClick={() => schedule(todayISO(), formatClock(new Date()))} /><QuickAction icon={<MoreHorizontal size={48} />} label="Start in 5 min" onClick={() => schedule(todayISO(), formatClock(new Date(Date.now() + 5 * 60 * 1000)))} /><QuickAction icon={<Clock3 size={48} />} label="Start at..." onClick={() => { setQuickActionOpen(false); onEdit(task); }} /><QuickAction icon={<Timer size={48} />} label="Pick duration" onClick={() => { setQuickActionOpen(false); onEdit(task); }} /><QuickAction icon={<Sun size={48} />} label="Tomorrow" onClick={() => schedule(addDays(todayISO(), 1))} /><QuickAction icon={<CalendarDays size={48} />} label="Next week" onClick={() => schedule(addDays(todayISO(), 7))} /><QuickAction icon={<Inbox size={48} />} label="To Bucket List" onClick={() => schedule('')} /><QuickAction icon={<CalendarDays size={48} />} label="Pick date" onClick={() => { setQuickActionOpen(false); onEdit(task); }} /></div><button type="button" onClick={() => setQuickActionOpen(false)} className="w-full px-5 pb-5 text-right text-sm font-bold text-[#ff1744]">CANCEL</button></section></div>}
  </>;
}

function QuickAction({ icon, label, onClick }: { icon: ReactNode; label: string; onClick: () => void }) {
  return <button type="button" onClick={onClick} className="flex min-h-28 flex-col items-center justify-center gap-2 text-center text-zinc-500 transition-colors hover:text-[#2196f3] dark:text-zinc-300"><span>{icon}</span><span className="text-[16px]">{label}</span></button>;
}

function formatClock(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}


function HabitCircle({ habit, date, onClick, onLongPress }: { habit: Habit; date: string; onClick: () => void; onLongPress: () => void }) {
  const timer = useRef<number | null>(null);
  const longPressed = useRef(false);
  const target = Math.min(12, Math.max(1, habit.dailyTarget ?? 1));
  const completed = habitCompleted(habit, date);
  const progress = (completed / target) * 100;
  const color = habitColor(habit.color);
  const Icon = habitIcon(habit.icon);
  const startPress = () => {
    longPressed.current = false;
    timer.current = window.setTimeout(() => {
      longPressed.current = true;
      onLongPress();
    }, 600);
  };
  const endPress = () => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
  };
  return <button onPointerDown={startPress} onPointerUp={endPress} onPointerCancel={endPress} onPointerLeave={endPress} onContextMenu={(event) => { event.preventDefault(); longPressed.current = true; onLongPress(); }} onClick={() => { if (!longPressed.current) onClick(); }} className="w-[105px] shrink-0 text-center text-zinc-800 dark:text-zinc-100"><span className="relative mx-auto flex h-[78px] w-[78px] items-center justify-center rounded-full p-[5px]" style={{ background: `conic-gradient(${color} ${progress}%, ${color}40 ${progress}% 100%)` }}><span className="flex h-full w-full flex-col items-center justify-center rounded-full bg-white dark:bg-zinc-900"><Icon size={22} style={{ color }} /><span className="text-[12px]">{completed} <Star size={11} className="inline text-[#ffbf00]" fill="currentColor" /></span></span></span><span className="mt-2 block text-[14px] leading-4">{habit.name}</span></button>;
}
