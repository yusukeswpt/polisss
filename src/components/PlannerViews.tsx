import { CalendarDays, ChevronLeft, ChevronRight, List, Check, MoreVertical } from 'lucide-react';
import type { Task } from '@/types';
import { CATEGORIES } from '@/types';
import { addDays, formatLong, formatPeriod, formatTimeRange, todayISO } from '@/lib/date';

interface Props { tasks: Task[]; onOpenTask: (task: Task) => void; onEditTask: (task: Task) => void; }

export function DayView({ tasks, onOpenTask, onEditTask }: Props) {
  const today = todayISO();
  const dayTasks = tasks.filter((task) => task.date === today);
  return <div className="min-h-dvh bg-[#f4f4f4] dark:bg-zinc-950 pb-20"><PlannerHeader title="Day" /><div className="px-4 py-4"><div className="bg-white dark:bg-zinc-900 p-4 material-shadow-soft"><p className="text-[#168bea] text-sm">TODAY</p><h2 className="text-xl text-zinc-800 dark:text-white mt-1 capitalize">{formatLong(today)}</h2></div>{dayTasks.length === 0 ? <Empty /> : <div className="mt-3">{dayTasks.map((task) => <PlannerTask key={task.id} task={task} onOpen={onOpenTask} onEdit={onEditTask} />)}</div>}</div></div>;
}

export function AgendaView({ tasks, onOpenTask, onEditTask }: Props) {
  const today = todayISO();
  const days = Array.from({ length: 7 }, (_, index) => addDays(today, index));
  return <div className="min-h-dvh bg-[#f4f4f4] dark:bg-zinc-950 pb-20"><PlannerHeader title="Agenda" /><div className="p-4 space-y-3">{days.map((date) => { const dayTasks = tasks.filter((task) => task.date === date); return <section key={date} className="bg-white dark:bg-zinc-900 material-shadow-soft"><h2 className="px-4 py-3 text-[#168bea] border-b border-zinc-100 dark:border-zinc-800 text-sm capitalize">{formatLong(date)}</h2>{dayTasks.length ? dayTasks.map((task) => <PlannerTask key={task.id} task={task} onOpen={onOpenTask} onEdit={onEditTask} />) : <p className="px-4 py-4 text-sm text-zinc-400">Nenhuma tarefa</p>}</section>; })}</div></div>;
}

export function MonthView({ tasks, onOpenTask, onEditTask }: Props) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const first = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = Array.from({ length: Math.ceil((first + daysInMonth) / 7) * 7 }, (_, index) => index - first + 1);
  const monthName = now.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  return <div className="min-h-dvh bg-[#f4f4f4] dark:bg-zinc-950 pb-20"><PlannerHeader title="Month" /><div className="p-3"><section className="bg-white dark:bg-zinc-900 material-shadow-soft"><div className="px-4 py-4 flex items-center justify-between"><button aria-label="Mês anterior"><ChevronLeft size={22} /></button><h2 className="capitalize text-lg text-zinc-800 dark:text-white">{monthName}</h2><button aria-label="Próximo mês"><ChevronRight size={22} /></button></div><div className="grid grid-cols-7 text-center text-xs text-[#168bea] border-y border-zinc-100 dark:border-zinc-800">{['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((day, index) => <span key={`${day}-${index}`} className="py-2">{day}</span>)}</div><div className="grid grid-cols-7">{cells.map((day, index) => { const date = day > 0 && day <= daysInMonth ? `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}` : ''; const dayTasks = date ? tasks.filter((task) => task.date === date) : []; return <button key={index} disabled={!date} onClick={() => dayTasks[0] && onOpenTask(dayTasks[0])} className={`min-h-[66px] border-r border-b border-zinc-100 dark:border-zinc-800 p-1 text-left ${date === todayISO() ? 'bg-blue-50 dark:bg-blue-950/30' : ''}`}><span className={`text-xs ${date === todayISO() ? 'text-[#168bea] font-bold' : 'text-zinc-500'}`}>{day > 0 && day <= daysInMonth ? day : ''}</span><span className="block space-y-1 mt-1">{dayTasks.slice(0, 2).map((task) => <span key={task.id} onClick={(event) => { event.stopPropagation(); onEditTask(task); }} className={`block h-1.5 ${CATEGORIES[task.category].dot}`} />)}</span></button>; })}</div></section><p className="text-xs text-zinc-500 mt-4 flex items-center gap-2"><CalendarDays size={15} /> Toque em um dia com tarefas para abrir o primeiro compromisso.</p></div></div>;
}

function PlannerHeader({ title }: { title: string }) {
  return <header className="sticky top-0 z-30 h-14 bg-[#2196f3] dark:bg-[#1565c0] text-white px-4 flex items-center material-shadow"><CalendarDays size={24} /><h1 className="ml-3 text-[21px] font-medium">{title}</h1><MoreVertical size={23} className="ml-auto" /></header>;
}

function PlannerTask({ task, onOpen, onEdit }: { task: Task; onOpen: (task: Task) => void; onEdit: (task: Task) => void }) {
  const category = CATEGORIES[task.category];
  return <div className="flex items-center gap-3 px-4 py-3 border-b border-zinc-100 dark:border-zinc-800"><button onClick={() => onOpen(task)} style={!task.completed && task.color ? { backgroundColor: task.color } : undefined} className={`w-9 h-9 rounded-full ${task.completed ? 'bg-[#4caf50]' : task.color ? '' : category.dot} text-white flex items-center justify-center`}><Check size={20} /></button><button onClick={() => onOpen(task)} className="flex-1 text-left min-w-0"><p className={`truncate text-[15px] ${task.completed ? 'line-through text-zinc-400' : 'text-zinc-800 dark:text-zinc-100'}`}>{task.title}</p><p className="text-xs text-zinc-500">{formatPeriod(task.startTime)} · {formatTimeRange(task.startTime, task.duration)}</p></button><button onClick={() => onEdit(task)} aria-label="Editar tarefa"><List size={19} className="text-zinc-500" /></button></div>;
}

function Empty() { return <div className="bg-white dark:bg-zinc-900 mt-3 p-8 text-center text-zinc-500">Nenhuma tarefa neste dia.</div>; }
