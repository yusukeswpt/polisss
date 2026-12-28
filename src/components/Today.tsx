import { useRef, useState } from 'react';
import { Briefcase, Dumbbell, GraduationCap, Gamepad2, User, MoreVertical, Star, Check, Tag } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import PlayerHeader from '@/components/PlayerHeader';
import type { AttributeId, Habit, PlayerProfile, Task, CategoryId } from '@/types';
import { CATEGORIES, TASK_TAGS } from '@/types';
import { formatPeriod, formatTimeRange, todayISO } from '@/lib/date';
import { habitColor, habitCompleted, habitIcon } from '@/lib/habits';

interface Props {
  tasks: Task[];
  habits: Habit[];
  profile: PlayerProfile;
  challengeIds: string[];
  onToggleTask: (id: string) => void;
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

const CATEGORY_ICONS: Record<CategoryId, LucideIcon> = { trabalho: Briefcase, saude: Dumbbell, estudos: GraduationCap, lazer: Gamepad2, pessoal: User };
const PERIODS = [
  { id: 'unscheduled', label: 'UNSCHEDULED' },
  { id: 'morning', label: 'MORNING' },
  { id: 'afternoon', label: 'AFTERNOON' },
  { id: 'evening', label: 'EVENING' },
  { id: 'night', label: 'NIGHT' },
];

export default function Today({ tasks, habits, profile, challengeIds, onToggleTask, onOpenTask, onEditTask, onDeleteTask, onDuplicateTask, onOpenChallenge, onOpenPet, onOpenProfile, onOpenMenu, onOpenAttribute, onHabitIncrement, onOpenHabit }: Props) {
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
        return <TaskPeriod key={period.id} label={period.label} tasks={periodTasks} challengeIds={challengeIds} onToggle={onToggleTask} onOpen={onOpenTask} onEdit={onEditTask} onDelete={onDeleteTask} onDuplicate={onDuplicateTask} />;
      })}
      <section className="mt-1 border-b border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"><div className="px-5 py-3"><h2 className="text-[15px] font-medium text-[#168bea]">HABITS</h2></div><div className="flex gap-5 overflow-x-auto px-5 pb-5">{habits.length === 0 ? <p className="py-5 text-sm text-zinc-500">Adicione hábitos para acompanhar sua rotina.</p> : habits.map((habit) => <HabitCircle key={habit.id} habit={habit} date={today} onClick={() => onHabitIncrement(habit.id)} onLongPress={() => onOpenHabit(habit.id)} />)}</div></section>
      {completedTasks.length > 0 && <section className="mt-1 border-b border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"><h2 className="px-5 py-3 text-[15px] font-medium text-[#168bea]">COMPLETED</h2>{completedTasks.map((task) => <TaskRow key={task.id} task={task} challenge={challengeIds.includes(task.id)} onToggle={onToggleTask} onOpen={onOpenTask} onEdit={onEditTask} onDelete={onDeleteTask} onDuplicate={onDuplicateTask} />)}</section>}
    </main>
  </div>;
}

function TaskPeriod({ label, tasks, challengeIds, onToggle, onOpen, onEdit, onDelete, onDuplicate }: { label: string; tasks: Task[]; challengeIds: string[]; onToggle: (id: string) => void; onOpen: (task: Task) => void; onEdit: (task: Task) => void; onDelete: (id: string) => void; onDuplicate: (task: Task) => void }) {
  return <section className="mt-1"><h2 className="bg-[#fafafa] px-5 py-3 text-[15px] font-medium text-[#168bea] dark:bg-zinc-950">{label}</h2>{tasks.map((task) => <TaskRow key={task.id} task={task} challenge={challengeIds.includes(task.id)} onToggle={onToggle} onOpen={onOpen} onEdit={onEdit} onDelete={onDelete} onDuplicate={onDuplicate} />)}</section>;
}

function TaskRow({ task, challenge, onToggle, onOpen, onEdit, onDelete, onDuplicate }: { task: Task; challenge: boolean; onToggle: (id: string) => void; onOpen: (task: Task) => void; onEdit: (task: Task) => void; onDelete: (id: string) => void; onDuplicate: (task: Task) => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const category = CATEGORIES[task.category];
  const Icon = CATEGORY_ICONS[task.category];
  const taskColor = task.color ?? '';
  return <div className={`relative flex min-h-[70px] items-center gap-3 border-b border-zinc-100 bg-white px-5 py-2 dark:border-zinc-800 dark:bg-zinc-900 ${task.completed ? 'opacity-60' : ''}`}>
    <button onClick={() => onToggle(task.id)} style={!task.completed && taskColor ? { backgroundColor: taskColor } : undefined} className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${task.completed ? 'bg-[#4caf50] text-white' : `${taskColor ? 'text-white' : category.dot} text-white`}`} aria-label={task.completed ? 'Desmarcar tarefa' : 'Concluir tarefa'}>{task.completed ? <Check size={25} /> : <Icon size={21} />}</button>
    <button onClick={() => onOpen(task)} className="min-w-0 flex-1 text-left"><p className={`truncate text-[16px] leading-5 text-zinc-800 dark:text-zinc-100 ${task.completed ? 'line-through' : ''}`}>{task.title}</p><div className="mt-0.5 flex items-center gap-2 overflow-hidden text-[14px] text-zinc-500 dark:text-zinc-400"><span className={`h-2.5 w-2.5 shrink-0 rounded-full ${taskColor ? '' : category.dot}`} style={taskColor ? { backgroundColor: taskColor } : undefined} />{category.label}{task.startTime && <span className="text-zinc-400">{formatTimeRange(task.startTime, task.duration)}</span>}{!task.startTime && <span className="text-zinc-400">for {formatTimeRange('', task.duration).replace('for ', '')}</span>}{task.tags?.slice(0, 2).map((tag) => <span key={tag} className="flex shrink-0 items-center gap-1 rounded-full bg-zinc-100 px-1.5 py-0.5 text-[11px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"><Tag size={10} />{TASK_TAGS.find((item) => item.id === tag)?.label}</span>)}{challenge && <Star size={16} fill="#ffbf00" className="shrink-0 text-[#ffbf00]" />}</div></button>
    <button onClick={() => setMenuOpen(!menuOpen)} className="p-2 -mr-2 text-zinc-500" aria-label="Opções da tarefa"><MoreVertical size={22} /></button>
    {menuOpen && <div className="absolute right-4 top-12 z-20 w-48 bg-white text-sm text-zinc-700 material-shadow dark:bg-zinc-800 dark:text-zinc-200"><button onClick={() => { setMenuOpen(false); onEdit(task); }} className="block w-full px-4 py-3 text-left">Set start time / Edit</button><button onClick={() => { setMenuOpen(false); onDuplicate(task); }} className="block w-full border-t border-zinc-100 px-4 py-3 text-left dark:border-zinc-700">Duplicate</button><button onClick={() => { setMenuOpen(false); onDelete(task.id); }} className="block w-full border-t border-zinc-100 px-4 py-3 text-left text-[#ff1744] dark:border-zinc-700">Remove</button></div>}
  </div>;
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
