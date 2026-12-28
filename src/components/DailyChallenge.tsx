import { ArrowLeft, Info, Star, Check, MoreVertical } from 'lucide-react';
import type { PlayerProfile, Task } from '@/types';
import { TASK_TAGS } from '@/types';
import { getTaskIcon } from '@/lib/taskIcons';
import { formatTimeRange } from '@/lib/date';

interface Props {
  tasks: Task[];
  challengeIds: string[];
  profile: PlayerProfile;
  onChange: (ids: string[]) => void;
  onBack: () => void;
  onToggleTask: (id: string) => void;
}

export default function DailyChallenge({ tasks, challengeIds, profile, onChange, onBack, onToggleTask }: Props) {
  const toggle = (id: string) => {
    if (challengeIds.includes(id)) {
      onChange(challengeIds.filter((taskId) => taskId !== id));
    } else if (challengeIds.length < 3) {
      onChange([...challengeIds, id]);
    }
  };
  const active = challengeIds.length === 3;
  const completed = challengeIds.filter((id) => tasks.find((task) => task.id === id)?.completed).length;

  return (
    <div className="min-h-dvh bg-[#f4f4f4] dark:bg-zinc-950 pb-8">
      <header className="sticky top-0 z-30 bg-[#2196f3] dark:bg-[#1565c0] text-white material-shadow">
        <div className="h-14 px-4 flex items-center gap-3"><button onClick={onBack} className="p-2 -ml-2" aria-label="Voltar"><ArrowLeft size={28} /></button><h1 className="text-[23px] font-medium flex-1">Daily Challenge</h1><button className="font-bold text-sm mr-2">SAVE</button><MoreVertical size={24} /></div>
        <div className="px-5 py-7 flex items-center gap-5"><div className="w-24 h-24 rounded-full bg-white flex items-center justify-center overflow-hidden"><img src="/mypoli-owl.png" alt="" className="w-full h-full object-cover" /></div><div className="flex-1 bg-white text-zinc-800 p-4 relative before:absolute before:left-[-12px] before:top-8 before:border-y-[12px] before:border-y-transparent before:border-r-[12px] before:border-r-white"><h2 className="text-[18px] font-medium">Daily Challenge Progress</h2><div className="flex items-center justify-center gap-2 my-3"><ProgressDot done={completed > 0} /><span className="h-1 w-8 bg-[#2196f3]" /><ProgressDot done={completed > 1} /><span className="h-1 w-8 bg-[#2196f3]" /><ProgressDot done={completed > 2} /></div><p className="text-center text-[#168bea] text-sm">{active ? 'Daily Challenge is active' : 'Choose 3 quests to activate'}</p></div></div>
      </header>

      <div className="p-4 space-y-4">
        <div className="bg-white dark:bg-zinc-900 material-shadow-soft p-4 flex gap-3 text-zinc-500 dark:text-zinc-300"><Info size={31} className="text-[#ff1744] shrink-0" /><p className="text-[15px] leading-5">The Daily Challenge should include your 3 most important Quests for the day. Tap a star to add a Quest for it.</p></div>
        <section className="bg-white dark:bg-zinc-900 material-shadow-soft p-4"><h2 className="text-[17px] text-[#168bea] mb-3">DAILY CHALLENGE QUESTS</h2>{tasks.length === 0 ? <p className="text-sm text-zinc-500 py-5">Você ainda não tem tarefas para escolher.</p> : tasks.map((task) => { const selected = challengeIds.includes(task.id); const tag = TASK_TAGS.find((item) => item.id === task.tags?.[0]); const Icon = getTaskIcon(task.icon); return <div key={task.id} className="flex items-center gap-3 border-b border-zinc-100 py-3 last:border-0 dark:border-zinc-800"><button onClick={() => onToggleTask(task.id)} style={!task.completed ? { backgroundColor: task.color ?? tag?.color ?? '#607d8b' } : undefined} className={`flex h-10 w-10 items-center justify-center rounded-full text-white ${task.completed ? 'bg-[#4caf50]' : ''}`} aria-label="Concluir tarefa">{task.completed ? <Check size={23} /> : <Icon size={21} />}</button><div className="min-w-0 flex-1"><p className={`truncate text-[16px] ${task.completed ? 'text-zinc-500 line-through' : 'text-zinc-900 dark:text-white'}`}>{task.title}</p><p className="text-sm text-zinc-500">{formatTimeRange(task.startTime, task.duration)} · {tag?.label ?? 'Sem tag'}</p></div><button onClick={() => toggle(task.id)} className={`p-1 ${selected ? 'text-[#ff1744]' : 'text-zinc-400'}`} aria-label={selected ? 'Remover do desafio' : 'Adicionar ao desafio'}><Star size={36} fill={selected ? 'currentColor' : 'none'} /></button></div>; })}</section>
        <section className="bg-white dark:bg-zinc-900 material-shadow-soft p-4"><h2 className="text-[17px] text-[#168bea]">MY DAY</h2><p className="mt-3 text-sm text-zinc-500">{challengeIds.length}/3 tarefas selecionadas · {profile.coins} moedas disponíveis</p></section>
      </div>
    </div>
  );
}

function ProgressDot({ done }: { done: boolean }) {
  return <span className={`w-9 h-9 rounded-full border-4 border-[#2196f3] flex items-center justify-center ${done ? 'bg-[#2196f3]' : 'bg-white'}`}>{done && <Check size={19} className="text-white" />}</span>;
}
