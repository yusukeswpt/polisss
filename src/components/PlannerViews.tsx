import { CalendarDays, ChevronLeft, ChevronRight, List, Check, MoreVertical } from 'lucide-react';
import type { Task } from '@/types';
import { TASK_TAGS } from '@/types';
import { addDays, formatLong, formatPeriod, formatTimeRange, todayISO } from '@/lib/date';
import { getTaskIcon } from '@/lib/taskIcons';

interface Props { tasks: Task[]; onOpenTask: (task: Task) => void; onEditTask: (task: Task) => void; }

export function DayView({ tasks, onOpenTask, onEditTask }: Props) {
  const today = todayISO();
  const dayTasks = tasks.filter((task) => task.date === today);
  return <div className="min-h-dvh bg-[#f4f4f4] pb-20 dark:bg-zinc-950"><PlannerHeader title="Day" /><div className="px-4 py-4"><div className="bg-white p-4 material-shadow-soft dark:bg-zinc-900"><p className="text-sm text-[#168bea]">TODAY</p><h2 className="mt-1 text-xl capitalize text-zinc-800 dark:text-white">{formatLong(today)}</h2></div>{dayTasks.length === 0 ? <Empty /> : <div className="mt-3">{dayTasks.map((task) => <PlannerTask key={task.id} task={task} onOpen={onOpenTask} onEdit={onEditTask} />)}</div>}</div></div>;
}

export function AgendaView({ tasks, onOpenTask, onEditTask }: Props) {
  const today = todayISO();
  const days = Array.from({ length: 7 }, (_, index) => addDays(today, index));
  return <div className="min-h-dvh bg-[#f4f4f4] pb-20 dark:bg-zinc-950"><PlannerHeader title="Agenda" /><div className="space-y-3 p-4">{days.map((date) => { const dayTasks = tasks.filter((task) => task.date === date); return <section key={date} className="bg-white material-shadow-soft dark:bg-zinc-900"><h2 className="border-b border-zinc-100 px-4 py-3 text-sm capitalize text-[#168bea] dark:border-zinc-800">{formatLong(date)}</h2>{dayTasks.length ? dayTasks.map((task) => <PlannerTask key={task.id} task={task} onOpen={onOpenTask} onEdit={onEditTask} />) : <p className="px-4 py-4 text-sm text-zinc-400">Nenhuma tarefa</p>}</section>; })}</div></div>;
}

export function MonthView({ tasks, onOpenTask, onEditTask }: Props) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const first = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = Array.from({ length: Math.ceil((first + daysInMonth) / 7) * 7 }, (_, index) => index - first + 1);
  const monthName = now.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  return <div className="min-h-dvh bg-[#f4f4f4] pb-20 dark:bg-zinc-950"><PlannerHeader title="Month" /><div className="p-3"><section className="bg-white material-shadow-soft dark:bg-zinc-900"><div className="flex items-center justify-between px-4 py-4"><button type="button" aria-label="Mês anterior"><ChevronLeft size={22} /></button><h2 className="text-lg capitalize text-zinc-800 dark:text-white">{monthName}</h2><button type="button" aria-label="Próximo mês"><ChevronRight size={22} /></button></div><div className="grid grid-cols-7 border-y border-zinc-100 text-center text-xs text-[#168bea] dark:border-zinc-800">{['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((day, index) => <span key={`${day}-${index}`} className="py-2">{day}</span>)}</div><div className="grid grid-cols-7">{cells.map((day, index) => { const date = day > 0 && day <= daysInMonth ? `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}` : ''; const dayTasks = date ? tasks.filter((task) => task.date === date) : []; return <button type="button" key={index} disabled={!date} onClick={() => dayTasks[0] && onOpenTask(dayTasks[0])} className={`min-h-[66px] border-b border-r border-zinc-100 p-1 text-left dark:border-zinc-800 ${date === todayISO() ? 'bg-blue-50 dark:bg-blue-950/30' : ''}`}><span className={`text-xs ${date === todayISO() ? 'font-bold text-[#168bea]' : 'text-zinc-500'}`}>{day > 0 && day <= daysInMonth ? day : ''}</span><span className="mt-1 block space-y-1">{dayTasks.slice(0, 2).map((task) => { const tag = TASK_TAGS.find((item) => item.id === task.tags?.[0]); return <span key={task.id} onClick={(event) => { event.stopPropagation(); onEditTask(task); }} className="block h-1.5" style={{ backgroundColor: task.color ?? tag?.color ?? '#607d8b' }} />; })}</span></button>; })}</div></section><p className="mt-4 flex items-center gap-2 text-xs text-zinc-500"><CalendarDays size={15} /> Toque em um dia com tarefas para abrir o primeiro compromisso.</p></div></div>;
}

function PlannerHeader({ title }: { title: string }) {
  return <header className="sticky top-0 z-30 flex h-14 items-center bg-[#2196f3] px-4 text-white material-shadow dark:bg-[#1565c0]"><CalendarDays size={24} /><h1 className="ml-3 text-[21px] font-medium">{title}</h1><MoreVertical size={23} className="ml-auto" /></header>;
}

function PlannerTask({ task, onOpen, onEdit }: { task: Task; onOpen: (task: Task) => void; onEdit: (task: Task) => void }) {
  const tag = TASK_TAGS.find((item) => item.id === task.tags?.[0]);
  const taskColor = task.color ?? tag?.color ?? '#607d8b';
  const Icon = getTaskIcon(task.icon);
  return <div className="flex items-center gap-3 border-b border-zinc-100 px-4 py-3 dark:border-zinc-800"><button type="button" onClick={() => onOpen(task)} style={!task.completed ? { backgroundColor: taskColor } : undefined} className={`flex h-9 w-9 items-center justify-center rounded-full text-white ${task.completed ? 'bg-[#4caf50]' : ''}`}>{task.completed ? <Check size={20} /> : <Icon size={18} />}</button><button type="button" onClick={() => onOpen(task)} className="min-w-0 flex-1 text-left"><p className={`truncate text-[15px] ${task.completed ? 'text-zinc-400 line-through' : 'text-zinc-800 dark:text-zinc-100'}`}>{task.title}</p><p className="text-xs text-zinc-500">{formatPeriod(task.startTime)} · {formatTimeRange(task.startTime, task.duration)}</p></button><button type="button" onClick={() => onEdit(task)} aria-label="Editar tarefa"><List size={19} className="text-zinc-500" /></button></div>;
}

function Empty() {
  return <div className="mt-3 bg-white p-8 text-center text-zinc-500 dark:bg-zinc-900">Nenhuma tarefa neste dia.</div>;
}
