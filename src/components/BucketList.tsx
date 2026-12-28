import { useState } from 'react';
import { Check, Filter, Inbox, Menu, MoreVertical, Plus, Tag, Trash2, Copy } from 'lucide-react';
import type { Task } from '@/types';
import { TASK_TAGS } from '@/types';
import { formatTimeRange } from '@/lib/date';
import { getTaskIcon } from '@/lib/taskIcons';

interface Props {
  tasks: Task[];
  onOpenTask: (task: Task) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onDuplicateTask: (task: Task) => void;
  onOpenMenu: () => void;
  onAddTask: () => void;
}

export default function BucketList({ tasks, onOpenTask, onEditTask, onDeleteTask, onDuplicateTask, onOpenMenu, onAddTask }: Props) {
  return <div className="min-h-dvh bg-[#fafafa] pb-24 text-zinc-900 dark:bg-zinc-950 dark:text-white">
    <header className="sticky top-0 z-30 bg-[#2196f3] text-white material-shadow dark:bg-[#1565c0]">
      <div className="flex h-16 items-center px-4">
        <button type="button" onClick={onOpenMenu} className="-ml-2 p-2" aria-label="Abrir menu"><Menu size={29} /></button>
        <h1 className="ml-4 flex-1 text-[25px] font-bold">Bucket List</h1>
        <button type="button" className="p-2" aria-label="Filtrar tarefas"><Filter size={27} /></button>
        <button type="button" className="-mr-2 p-2" aria-label="Mais opções"><MoreVertical size={27} /></button>
      </div>
      <div className="h-1 bg-zinc-300/80 dark:bg-zinc-700"><div className="h-full w-[21%] bg-[#ffb300]" /></div>
    </header>

    {tasks.length === 0 ? <EmptyBucket /> : <main><section><h2 className="bg-[#fafafa] px-5 py-7 text-[15px] font-medium text-[#168bea] dark:bg-zinc-950">SOMEDAY</h2>{tasks.map((task) => <BucketTaskRow key={task.id} task={task} onOpen={onOpenTask} onEdit={onEditTask} onDelete={onDeleteTask} onDuplicate={onDuplicateTask} />)}</section></main>}

    <button type="button" onClick={onAddTask} className="fixed bottom-[76px] right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#ff1744] text-white material-shadow transition-transform active:scale-90" aria-label="Adicionar tarefa"><Plus size={30} /></button>
  </div>;
}

function EmptyBucket() {
  return <main className="flex min-h-[calc(100dvh-68px)] flex-col items-center justify-center px-8 pb-20 text-center">
    <div className="relative flex h-56 w-72 items-center justify-center">
      <span className="absolute h-44 w-64 rotate-6 rounded-[42%] bg-[#e7e0e0] dark:bg-zinc-800" />
      <span className="absolute h-44 w-64 -rotate-6 rounded-[42%] bg-zinc-100/90 dark:bg-zinc-900" />
      <Inbox size={112} strokeWidth={1.5} className="relative text-zinc-500 dark:text-zinc-400" />
    </div>
    <h2 className="mt-6 text-[25px] font-semibold tracking-tight text-zinc-900 dark:text-white">Unscheduled Quests rest here</h2>
    <p className="mt-7 max-w-[620px] text-[18px] font-medium leading-7 text-zinc-500 dark:text-zinc-400">Tasks without a scheduled date will be put here. myPoli will help you schedule and get them done!</p>
  </main>;
}

function BucketTaskRow({ task, onOpen, onEdit, onDelete, onDuplicate }: { task: Task; onOpen: (task: Task) => void; onEdit: (task: Task) => void; onDelete: (id: string) => void; onDuplicate: (task: Task) => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const tag = TASK_TAGS.find((item) => item.id === task.tags?.[0]);
  const Icon = getTaskIcon(task.icon);
  const taskColor = task.color ?? tag?.color ?? '#607d8b';
  return <div onClick={() => onOpen(task)} className={`relative flex min-h-[76px] items-center gap-3 border-b border-zinc-100 bg-white px-5 py-2 dark:border-zinc-800 dark:bg-zinc-900 ${task.completed ? 'opacity-60' : ''}`}>
    <button type="button" onClick={(event) => { event.stopPropagation(); onOpen(task); }} style={!task.completed ? { backgroundColor: taskColor } : undefined} className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white ${task.completed ? 'bg-[#4caf50]' : ''}`} aria-label="Abrir tarefa">{task.completed ? <Check size={24} /> : <Icon size={21} />}</button>
    <button type="button" onClick={(event) => { event.stopPropagation(); onOpen(task); }} className="min-w-0 flex-1 text-left"><p className={`truncate text-[16px] text-zinc-800 dark:text-zinc-100 ${task.completed ? 'line-through' : ''}`}>{task.title}</p><div className="mt-0.5 flex items-center gap-2 overflow-hidden text-[14px] text-zinc-500 dark:text-zinc-400"><span className="flex shrink-0 items-center gap-1"><Tag size={12} style={{ color: tag?.color }} />{tag?.label ?? 'Sem tag'}</span><span className="truncate text-zinc-400">{formatTimeRange(task.startTime, task.duration).replace('for ', '')}</span></div></button>
    <button type="button" onClick={(event) => { event.stopPropagation(); setMenuOpen((current) => !current); }} className="-mr-2 p-2 text-zinc-500" aria-label="Opções da tarefa"><MoreVertical size={22} /></button>
    {menuOpen && <div onClick={(event) => event.stopPropagation()} className="absolute right-4 top-14 z-20 w-48 bg-white text-sm text-zinc-700 material-shadow dark:bg-zinc-800 dark:text-zinc-100"><button type="button" onClick={() => { setMenuOpen(false); onEdit(task); }} className="block w-full px-4 py-3 text-left">Editar</button><button type="button" onClick={() => { setMenuOpen(false); onDuplicate(task); }} className="flex w-full items-center gap-2 border-t border-zinc-100 px-4 py-3 text-left dark:border-zinc-700"><Copy size={15} />Duplicar</button><button type="button" onClick={() => { setMenuOpen(false); onDelete(task.id); }} className="flex w-full items-center gap-2 border-t border-zinc-100 px-4 py-3 text-left text-[#ff1744] dark:border-zinc-700"><Trash2 size={15} />Excluir</button></div>}
  </div>;
}
