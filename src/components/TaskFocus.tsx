import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, MoreVertical, Play, Square, Check } from 'lucide-react';
import type { Task } from '@/types';
import { formatDuration } from '@/lib/date';

type FocusMode = 'pomodoro' | 'countdown';

interface Props {
  task: Task;
  onBack: () => void;
  onComplete: (id: string, focusCount: number) => void;
}

export default function TaskFocus({ task, onBack, onComplete }: Props) {
  const [mode, setMode] = useState<FocusMode>('pomodoro');
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState(0);
  const [seconds, setSeconds] = useState(25 * 60);
  const pomodoros = Math.max(1, Math.ceil(task.duration / 30));
  const [countdownSeconds, setCountdownSeconds] = useState(task.duration * 60);
  const phases = useMemo(() => {
    const values: number[] = [];
    for (let i = 0; i < pomodoros; i += 1) {
      values.push(25 * 60);
      if (i < pomodoros - 1) values.push((i + 1) % 4 === 0 ? 15 * 60 : 5 * 60);
    }
    return values;
  }, [pomodoros]);

  useEffect(() => {
    if (!running) return undefined;
    const interval = window.setInterval(() => {
      if (mode === 'countdown') {
        setCountdownSeconds((current) => {
          if (current <= 1) {
            setRunning(false);
            onComplete(task.id, 0);
            return 0;
          }
          return current - 1;
        });
        return;
      }
      setSeconds((current) => {
        if (current > 1) return current - 1;
        if (phase >= phases.length - 1) {
          setRunning(false);
          onComplete(task.id, pomodoros);
          return 0;
        }
        setPhase((currentPhase) => currentPhase + 1);
        return phases[phase + 1];
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [running, mode, phase, phases, task.id, pomodoros, onComplete]);

  const setFocusMode = (next: FocusMode) => {
    setMode(next);
    setRunning(false);
    setPhase(0);
    setSeconds(25 * 60);
    setCountdownSeconds(task.duration * 60);
  };

  const resetCurrent = () => {
    setRunning(false);
    if (mode === 'countdown') setCountdownSeconds(task.duration * 60);
    else setSeconds(phases[phase] ?? 25 * 60);
  };

  const completedFocus = mode === 'pomodoro' ? Math.floor(phase / 2) : 0;
  const isBreak = mode === 'pomodoro' && phase % 2 === 1;
  const displaySeconds = mode === 'countdown' ? countdownSeconds : seconds;

  return (
    <div className={`min-h-dvh pb-8 ${mode === 'countdown' ? 'bg-[#ff9800]' : 'bg-[#2196f3]'} text-white`}>
      <header className="sticky top-0 z-30 h-14 px-4 flex items-center gap-3 bg-inherit"><button onClick={onBack} className="p-2 -ml-2" aria-label="Voltar"><ArrowLeft size={28} /></button><h1 className="flex-1 text-right font-bold text-[16px]">{!running && 'MARK DONE'}</h1><button className="p-2 -mr-2" aria-label="Mais opções"><MoreVertical size={24} /></button></header>
      <section className="px-6 pt-6 pb-10 text-center"><h2 className="text-[28px] leading-9 font-medium max-w-lg mx-auto">{task.title}</h2><p className="mt-5 text-[20px] font-medium">{mode === 'pomodoro' ? `For ${pomodoros} Pomodoros` : `Countdown for ${formatDuration(task.duration)}`}</p><div className="mt-6 flex justify-center gap-8 text-[20px] font-medium"><button onClick={() => setFocusMode('pomodoro')} className={`px-3 py-2 border-2 ${mode === 'pomodoro' ? 'border-white' : 'border-transparent text-white/60'}`}>POMODORO</button><button onClick={() => setFocusMode('countdown')} className={`px-3 py-2 border-2 ${mode === 'countdown' ? 'border-white' : 'border-transparent text-white/60'}`}>COUNTDOWN</button></div><button onClick={() => setRunning(!running)} className="mt-7 w-20 h-20 rounded-full bg-[#ff1744] shadow-xl flex items-center justify-center mx-auto" aria-label={running ? 'Parar' : 'Iniciar'}>{running ? <Square size={28} fill="currentColor" /> : <Play size={34} fill="currentColor" className="ml-1" />}</button></section>

      <section className="bg-white dark:bg-zinc-900 text-zinc-800 dark:text-white min-h-[430px] px-7 pt-7 -mx-0">
        {mode === 'pomodoro' && <div className="flex justify-center gap-1.5 mb-7">{phases.map((_, index) => <span key={index} className={`rounded-full ${index % 2 === 0 ? 'w-4 h-4' : 'w-2 h-2 mt-1'} ${index < phase ? 'bg-[#ff1744]' : index === phase ? 'bg-[#2196f3]' : 'bg-zinc-300 dark:bg-zinc-600'}`} />)}</div>}
        <h3 className="text-[#168bea] text-[18px]">SUB QUESTS</h3>
        <div className="mt-8 flex items-center gap-4 text-zinc-500 dark:text-zinc-300"><span className="w-10 h-10 rounded-full border-4 border-[#ff1744] text-[#ff1744] flex items-center justify-center font-bold">i</span><p className="text-[18px]">Dividing your Quest into Sub Quests will help you to complete it faster</p></div>
        <button className="mt-8 text-[18px] text-zinc-600 dark:text-zinc-300">+ Add Sub Quest</button>
        <h3 className="text-[#168bea] text-[18px] mt-7">NOTE</h3><p className="mt-5 text-[18px] text-zinc-500">Tap to add a note</p>
        <div className="mt-10 flex flex-wrap gap-3 items-center"><button onClick={resetCurrent} className="border border-zinc-400 px-4 py-2 text-sm text-zinc-600 dark:text-zinc-300">RESTART {isBreak ? 'BREAK' : 'TIMER'}</button><span className="text-sm text-zinc-500">{mode === 'pomodoro' ? (isBreak ? 'Pausa' : `${completedFocus}/${pomodoros} focos`) : `${Math.floor(displaySeconds / 60)} min restantes`}</span></div>
      </section>
      <div className="fixed top-[205px] right-6 text-[42px] font-light tracking-wider">{formatTimer(displaySeconds)}</div>
      {mode === 'countdown' && <button onClick={() => onComplete(task.id, 0)} className="fixed bottom-8 right-6 w-14 h-14 rounded-full bg-[#ff1744] text-white flex items-center justify-center"><Check size={28} /></button>}
    </div>
  );
}

function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
