import { Briefcase, Dumbbell, GraduationCap, Gamepad2, User, CheckSquare, Square } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { CategoryId, Task } from '@/types';
import { CATEGORIES } from '@/types';
import { timeToMinutes, minutesToTime, formatDuration } from '@/lib/date';

export const DAY_START = 6 * 60;
export const DAY_END = 23 * 60;
const PIXELS_PER_MIN = 1.05;

const CATEGORY_ICONS: Record<CategoryId, LucideIcon> = {
  trabalho: Briefcase,
  saude: Dumbbell,
  estudos: GraduationCap,
  lazer: Gamepad2,
  pessoal: User,
};

interface Props {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  onToggle: (id: string) => void;
}

const CATEGORY_BACKGROUND: Record<CategoryId, string> = {
  trabalho: 'bg-red-50 dark:bg-red-950/30',
  saude: 'bg-green-50 dark:bg-green-950/30',
  estudos: 'bg-blue-50 dark:bg-blue-950/30',
  lazer: 'bg-purple-50 dark:bg-purple-950/30',
  pessoal: 'bg-yellow-50 dark:bg-yellow-950/30',
};

const CATEGORY_LINE: Record<CategoryId, string> = {
  trabalho: 'border-red-400',
  saude: 'border-green-400',
  estudos: 'border-blue-400',
  lazer: 'border-purple-400',
  pessoal: 'border-yellow-400',
};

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

  return (
    <div className="relative" style={{ height: (DAY_END - DAY_START) * PIXELS_PER_MIN }}>
      <div className="absolute inset-0 pointer-events-none">
        {hours.map((m) => (
          <div
            key={m}
            className="absolute left-14 right-0 border-t border-zinc-300 dark:border-zinc-700"
            style={{ top: (m - DAY_START) * PIXELS_PER_MIN }}
          />
        ))}
      </div>

      {hours.map((m) => (
        <div
          key={m}
          className="absolute left-0 w-12 text-right text-[13px] text-zinc-500 dark:text-zinc-400 -translate-y-1/2"
          style={{ top: (m - DAY_START) * PIXELS_PER_MIN }}
        >
          {minutesToTime(m)}
        </div>
      ))}

      <div className="absolute left-14 right-0 top-0 bottom-0">
        {items.map(({ task, start, end, col }) => {
          const Icon = CATEGORY_ICONS[task.category];
          const category = CATEGORIES[task.category];
          const top = (start - DAY_START) * PIXELS_PER_MIN;
          const height = Math.max((end - start) * PIXELS_PER_MIN - 2, 44);
          const width = 100 / columnCount;
          return (
            <div
              key={task.id}
              className={`absolute border-l-[6px] ${CATEGORY_LINE[task.category]} ${CATEGORY_BACKGROUND[task.category]} text-zinc-900 dark:text-zinc-100 text-left overflow-hidden transition-opacity ${task.completed ? 'opacity-50' : ''}`}
              style={{ top, height, left: `calc(${col * width}% + 2px)`, width: `calc(${width}% - 4px)` }}
            >
              <div className="h-full px-3 py-2 flex flex-col">
                <div className="flex items-start gap-2 min-w-0">
                  <button
                    onClick={() => onToggle(task.id)}
                    className="mt-0.5 shrink-0 text-zinc-500 dark:text-zinc-400"
                    aria-label={task.completed ? 'Desmarcar tarefa' : 'Concluir tarefa'}
                  >
                    {task.completed ? <CheckSquare size={25} className="text-red-500" /> : <Square size={25} />}
                  </button>
                  <button onClick={() => onTaskClick(task)} className="min-w-0 flex-1 text-left">
                    <p className={`text-[16px] leading-tight font-normal truncate ${task.completed ? 'line-through' : ''}`}>
                      {task.title}
                    </p>
                    <p className="mt-1 text-[12px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
                      <Icon size={12} /> {minutesToTime(start)} · {formatDuration(task.duration)}
                    </p>
                  </button>
                  <span className="w-2.5 h-2.5 mt-1 rounded-full bg-red-500 shrink-0" title={category.label} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {tasks.length === 0 && (
        <div className="absolute left-16 right-4 top-20 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 p-4 text-center shadow-sm">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Nenhuma tarefa agendada.</p>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">Use o botão vermelho para adicionar uma.</p>
        </div>
      )}
    </div>
  );
}
