import { CheckSquare, Square } from 'lucide-react';
import type { Task } from '@/types';
import { TASK_TAGS } from '@/types';
import { timeToMinutes, minutesToTime, formatDuration } from '@/lib/date';
import { getTaskIcon } from '@/lib/taskIcons';

export const DAY_START = 6 * 60;
export const DAY_END = 23 * 60;
const PIXELS_PER_MIN = 1.05;

interface Props {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  onToggle: (id: string) => void;
}

export default function Timeline({ tasks, onTaskClick, onToggle }: Props) {
  const hours: number[] = [];
  for (let m = DAY_START; m <= DAY_END; m += 60) hours.push(m);

  const sorted = [...tasks].sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));
  const columns: { end: number; col: number }[] = [];
  const items = sorted.map((task) => {
    const start = Math.max(timeToMinutes(task.startTime), DAY_START);
    const end = Math.min(start + task.duration, DAY_END);
    let col = 0;
    while (columns[col] && columns[col].end > start) col++;
    columns[col] = { end, col };
    return { task, start, end, col };
  });
  const columnCount = Math.max(columns.length, 1);

  return <div className="relative" style={{ height: (DAY_END - DAY_START) * PIXELS_PER_MIN }}>
    <div className="pointer-events-none absolute inset-0">{hours.map((m) => <div key={m} className="absolute left-14 right-0 border-t border-zinc-300 dark:border-zinc-700" style={{ top: (m - DAY_START) * PIXELS_PER_MIN }} />)}</div>
    {hours.map((m) => <div key={m} className="absolute left-0 w-12 -translate-y-1/2 text-right text-[13px] text-zinc-500 dark:text-zinc-400" style={{ top: (m - DAY_START) * PIXELS_PER_MIN }}>{minutesToTime(m)}</div>)}
    <div className="absolute bottom-0 left-14 right-0 top-0">{items.map(({ task, start, end, col }) => {
      const Icon = getTaskIcon(task.icon);
      const tag = TASK_TAGS.find((item) => item.id === task.tags?.[0]);
      const taskColor = task.color ?? tag?.color ?? '#607d8b';
      const top = (start - DAY_START) * PIXELS_PER_MIN;
      const height = Math.max((end - start) * PIXELS_PER_MIN - 2, 44);
      const width = 100 / columnCount;
      return <div key={task.id} className={`absolute overflow-hidden border-l-[6px] text-left text-zinc-900 transition-opacity dark:text-zinc-100 ${task.completed ? 'opacity-50' : ''}`} style={{ top, height, left: `calc(${col * width}% + 2px)`, width: `calc(${width}% - 4px)`, borderLeftColor: taskColor, backgroundColor: `${taskColor}18` }}>
        <div className="flex h-full flex-col px-3 py-2"><div className="flex min-w-0 items-start gap-2"><button onClick={() => onToggle(task.id)} className="mt-0.5 shrink-0 text-zinc-500 dark:text-zinc-400" aria-label={task.completed ? 'Desmarcar tarefa' : 'Concluir tarefa'}>{task.completed ? <CheckSquare size={25} className="text-red-500" /> : <Square size={25} />}</button><button onClick={() => onTaskClick(task)} className="min-w-0 flex-1 text-left"><p className={`truncate text-[16px] font-normal leading-tight ${task.completed ? 'line-through' : ''}`}>{task.title}</p><p className="mt-1 flex items-center gap-1 text-[12px] text-zinc-500 dark:text-zinc-400"><Icon size={12} /> {minutesToTime(start)} · {formatDuration(task.duration)}</p></button><span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: taskColor }} title={tag?.label ?? 'Sem tag'} /></div></div>
      </div>;
    })}</div>
    {tasks.length === 0 && <div className="absolute left-16 right-4 top-20 border border-zinc-200 bg-white p-4 text-center shadow-sm dark:border-zinc-700 dark:bg-zinc-900"><p className="text-sm text-zinc-500 dark:text-zinc-400">Nenhuma tarefa agendada.</p><p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">Use o botão vermelho para adicionar uma.</p></div>}
  </div>;
}
