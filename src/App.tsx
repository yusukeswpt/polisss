import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import Today from '@/components/Today';
import BucketList from '@/components/BucketList';
import Pet from '@/components/Pet';
import Profile from '@/components/Profile';
import Habits from '@/components/Habits';
import BottomNav, { type TabId } from '@/components/BottomNav';
import TaskForm from '@/components/TaskForm';
import DailyChallenge from '@/components/DailyChallenge';
import TaskFocus from '@/components/TaskFocus';
import Attributes from '@/components/Attributes';
import SideMenu from '@/components/SideMenu';
import { DayView, AgendaView, MonthView } from '@/components/PlannerViews';
import { useLocalStorage } from '@/lib/useLocalStorage';
import { supabase } from '@/lib/supabase';
import { ATTRIBUTE_LIST, DEFAULT_ATTRIBUTE_TAGS, DEFAULT_PROFILE, type AttributeId, type Habit, type HabitInput, type PlayerProfile, type Task, type TaskTag } from '@/types';
import { todayISO } from '@/lib/date';

type Screen = 'main' | 'bucket' | 'challenge' | 'focus' | 'attributes' | 'pet' | 'habits' | 'profile';
type CloudState = { tasks: Task[]; habits: Habit[]; profile: PlayerProfile; challengeIds: string[]; dark: boolean };

const LEGACY_CATEGORY_TAG: Record<string, TaskTag> = {
  trabalho: 'work',
  saude: 'wellness',
  estudos: 'learning',
  lazer: 'fun',
  pessoal: 'personal',
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isTaskTag(value: unknown): value is TaskTag {
  return value === 'learning' || value === 'wellness' || value === 'personal' || value === 'work' || value === 'fun' || value === 'chores';
}

function normalizeTasks(value: unknown): Task[] {
  if (!Array.isArray(value)) return [];
  return value.filter(isRecord).map((candidate) => {
    const legacyTag = typeof candidate.category === 'string' ? LEGACY_CATEGORY_TAG[candidate.category] : undefined;
    const storedTags = Array.isArray(candidate.tags) ? candidate.tags.filter(isTaskTag) : [];
    const tags = legacyTag ? [legacyTag, ...storedTags] : storedTags;
    return { ...candidate, date: typeof candidate.date === 'string' ? candidate.date : '', tags: Array.from(new Set(tags.length ? tags : ['work'])) } as Task;
  });
}

function normalizeProfile(value: unknown): PlayerProfile {
  const candidate = isRecord(value) ? value : {};
  const attributes = isRecord(candidate.attributes) ? candidate.attributes : {};
  const attributeXp = isRecord(candidate.attributeXp) ? candidate.attributeXp : {};
  const storedAttributeTags = isRecord(candidate.attributeTags) ? candidate.attributeTags : {};
  const attributeTags = Object.fromEntries(ATTRIBUTE_LIST.map((attribute) => {
    const savedTags = storedAttributeTags[attribute.id];
    return [attribute.id, Array.isArray(savedTags) ? savedTags : DEFAULT_ATTRIBUTE_TAGS[attribute.id]];
  }));
  return {
    ...DEFAULT_PROFILE,
    ...candidate,
    attributes: { ...DEFAULT_PROFILE.attributes, ...attributes },
    attributeXp: { ...DEFAULT_PROFILE.attributeXp, ...attributeXp },
    attributeTags,
  } as PlayerProfile;
}

function App() {
  const [tab, setTab] = useState<TabId>('today');
  const [screen, setScreen] = useState<Screen>('main');
  const [tasks, setTasks] = useLocalStorage<Task[]>('mypoli.tasks', []);
  const [habits, setHabits] = useLocalStorage<Habit[]>('mypoli.habits', []);
  const [profile, setProfile] = useLocalStorage<PlayerProfile>('mypoli.profile', DEFAULT_PROFILE);
  const [challengeIds, setChallengeIds] = useLocalStorage<string[]>('mypoli.challengeIds', []);
  const [dark, setDark] = useLocalStorage<boolean>('mypoli.dark', false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [selectedHabitId, setSelectedHabitId] = useState<string | undefined>();
  const [selectedAttribute, setSelectedAttribute] = useState<AttributeId>('strength');
  const [cloudReady, setCloudReady] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  useEffect(() => {
    const currentProfile = normalizeProfile(profile);
    const hadDemoProgress = currentProfile.coins === 180 && currentProfile.diamonds === 0 && currentProfile.health === 94 && currentProfile.maxHealth === 100 && currentProfile.level === 4 && currentProfile.xp === 173 && currentProfile.xpToNext === 200 && Object.values(currentProfile.attributes).every((value) => value > 1);
    if (hadDemoProgress) setProfile({ ...DEFAULT_PROFILE, petName: currentProfile.petName === 'Nugget' ? '' : currentProfile.petName, displayName: currentProfile.displayName || DEFAULT_PROFILE.displayName, bio: currentProfile.bio || '' });
    else if (currentProfile.petName === 'Nugget') setProfile({ ...currentProfile, petName: '' });
    else if (!currentProfile.displayName || currentProfile.bio === undefined || !profile.attributeXp || !profile.attributeTags) setProfile(currentProfile);
  }, [profile, setProfile]);

  useEffect(() => {
    const normalizedTasks = normalizeTasks(tasks);
    if (JSON.stringify(normalizedTasks) !== JSON.stringify(tasks)) setTasks(normalizedTasks);
  }, [tasks, setTasks]);

  useEffect(() => {
    const client = supabase;
    if (!client) {
      setCloudReady(true);
      return undefined;
    }
    let active = true;
    const loadCloudState = async () => {
      const { data, error } = await client.from('mypoli_app_state').select('payload').eq('id', 'default').maybeSingle();
      if (active && !error && data?.payload && isRecord(data.payload)) {
        const payload = data.payload;
        if (Array.isArray(payload.tasks)) setTasks(normalizeTasks(payload.tasks));
        if (Array.isArray(payload.habits)) setHabits(payload.habits as Habit[]);
        if (Array.isArray(payload.challengeIds)) setChallengeIds(payload.challengeIds as string[]);
        if (typeof payload.dark === 'boolean') setDark(payload.dark);
        if (payload.profile) setProfile(normalizeProfile(payload.profile));
      }
      if (active) setCloudReady(true);
    };
    void loadCloudState();
    return () => { active = false; };
  }, [setTasks, setHabits, setChallengeIds, setDark, setProfile]);

  useEffect(() => {
    const client = supabase;
    if (!client || !cloudReady) return;
    const payload: CloudState = { tasks, habits, profile: normalizeProfile(profile), challengeIds, dark };
    void client.from('mypoli_app_state').upsert({ id: 'default', payload, updated_at: new Date().toISOString() });
  }, [cloudReady, tasks, habits, profile, challengeIds, dark]);

  const openNew = () => { setEditing(null); setFormOpen(true); };
  const openEdit = (task: Task) => { setEditing(task); setFormOpen(true); };
  const openFocus = (task: Task) => { setSelectedTask(task); setScreen('focus'); };
  const scheduleTask = (id: string, date: string, startTime: string) => {
    setTasks(tasks.map((task) => task.id === id ? { ...task, date, startTime } : task));
  };
  const openAttribute = (id: AttributeId) => { setSelectedAttribute(id); setScreen('attributes'); };
  const openHabitCalendar = (id: string) => { setSelectedHabitId(id); setScreen('habits'); };
  const updateAttributeTags = (id: AttributeId, tags: TaskTag[]) => {
    const currentProfile = normalizeProfile(profile);
    setProfile({ ...currentProfile, attributeTags: { ...currentProfile.attributeTags, [id]: tags } });
  };

  const saveTask = (data: Omit<Task, 'id' | 'completed'> & { id?: string }) => {
    const tags: TaskTag[] = data.tags?.length ? data.tags : ['work'];
    const taskData = { ...data, tags };
    if (data.id) setTasks(tasks.map((task) => task.id === data.id ? { ...task, ...taskData, id: task.id } : task));
    else setTasks([...tasks, { ...taskData, id: crypto.randomUUID(), completed: false, focusCompleted: 0 }]);
    setFormOpen(false);
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter((task) => task.id !== id));
    setChallengeIds(challengeIds.filter((taskId) => taskId !== id));
    setFormOpen(false);
  };

  const duplicateTask = (task: Task) => {
    setTasks([...tasks, { ...task, id: crypto.randomUUID(), title: `${task.title} (copy)`, completed: false, dailyChallenge: false, focusCompleted: 0 }]);
  };

  const createHabit = (input: HabitInput) => {
    setHabits([...habits, { ...input, id: crypto.randomUUID(), doneDates: [], completions: {} }]);
  };

  const updateHabit = (id: string, input: HabitInput) => {
    setHabits(habits.map((habit) => habit.id === id ? { ...habit, ...input } : habit));
  };

  const deleteHabit = (id: string) => {
    setHabits(habits.filter((habit) => habit.id !== id));
  };

  const awardFor = (task: Task) => {
    const currentProfile = normalizeProfile(profile);
    const multiplier = task.difficulty === 'dificil' ? 1.5 : task.difficulty === 'medio' ? 1.2 : 1;
    const xpGain = Math.max(10, Math.round(task.duration * multiplier));
    let xp = currentProfile.xp + xpGain;
    let level = currentProfile.level;
    let xpToNext = currentProfile.xpToNext;
    while (xp >= xpToNext) { xp -= xpToNext; level += 1; xpToNext = Math.round(100 + (level - 1) * 50); }

    const attributeLevels = { ...currentProfile.attributes };
    const attributeProgress = { ...currentProfile.attributeXp };
    const tags: TaskTag[] = task.tags?.length ? task.tags : ['work'];
    const attributeGain = xpGain;
    ATTRIBUTE_LIST.forEach((attribute) => {
      const linkedTags = currentProfile.attributeTags[attribute.id] ?? [];
      if (!tags.some((tag) => linkedTags.includes(tag))) return;
      let attributeXp = (attributeProgress[attribute.id] ?? 0) + attributeGain;
      let attributeLevel = attributeLevels[attribute.id] ?? 1;
      let nextAttributeXp = 25 + Math.max(0, attributeLevel - 1) * 10;
      while (attributeXp >= nextAttributeXp) {
        attributeXp -= nextAttributeXp;
        attributeLevel += 1;
        nextAttributeXp = 25 + (attributeLevel - 1) * 10;
      }
      attributeProgress[attribute.id] = attributeXp;
      attributeLevels[attribute.id] = attributeLevel;
    });

    setProfile({ ...currentProfile, xp, level, xpToNext, attributes: attributeLevels, attributeXp: attributeProgress, coins: currentProfile.coins + Math.max(5, Math.round(task.duration / 10)) });
  };

  const toggleTask = (id: string) => {
    const task = tasks.find((item) => item.id === id);
    if (!task) return;
    const completed = !task.completed;
    setTasks(tasks.map((item) => item.id === id ? { ...item, completed } : item));
    if (completed) awardFor(task);
  };

  const completeWithFocus = (id: string, focusCount: number) => {
    const task = tasks.find((item) => item.id === id);
    if (!task) return;
    if (!task.completed) awardFor(task);
    setTasks(tasks.map((item) => item.id === id ? { ...item, completed: true, focusCompleted: focusCount || item.focusCompleted || 0 } : item));
    setScreen('main');
    setSelectedTask(null);
  };

  const incrementHabit = (id: string) => {
    const today = todayISO();
    setHabits(habits.map((habit) => {
      if (habit.id !== id) return habit;
      const target = Math.min(12, Math.max(1, habit.dailyTarget ?? 1));
      const current = habit.completions?.[today] ?? (habit.doneDates.includes(today) ? 1 : 0);
      const next = Math.min(target, current + 1);
      return { ...habit, dailyTarget: target, completions: { ...(habit.completions ?? {}), [today]: next }, doneDates: next >= target && !habit.doneDates.includes(today) ? [...habit.doneDates, today] : habit.doneDates };
    }));
  };

  const mainContent = tab === 'today'
    ? <Today tasks={tasks} habits={habits} profile={profile} challengeIds={challengeIds} onToggleTask={toggleTask} onScheduleTask={scheduleTask} onOpenTask={openFocus} onEditTask={openEdit} onDeleteTask={deleteTask} onDuplicateTask={duplicateTask} onOpenChallenge={() => setScreen('challenge')} onOpenPet={() => setScreen('pet')} onOpenProfile={() => setScreen('profile')} onOpenMenu={() => setMenuOpen(true)} onOpenAttribute={openAttribute} onHabitIncrement={incrementHabit} onOpenHabit={openHabitCalendar} />
    : tab === 'day'
      ? <DayView tasks={tasks} onOpenTask={openFocus} onEditTask={openEdit} />
      : tab === 'agenda'
        ? <AgendaView tasks={tasks} onOpenTask={openFocus} onEditTask={openEdit} />
        : <MonthView tasks={tasks} onOpenTask={openFocus} onEditTask={openEdit} />;

  return <div className="min-h-dvh bg-[#f4f4f4] font-sans text-zinc-900 dark:bg-zinc-950 dark:text-white">
    <div className="mx-auto max-w-md">
      {screen === 'main' && mainContent}
      {screen === 'bucket' && <BucketList tasks={tasks.filter((task) => !task.date)} onToggleTask={toggleTask} onOpenTask={openFocus} onEditTask={openEdit} onDeleteTask={deleteTask} onDuplicateTask={duplicateTask} onOpenMenu={() => setMenuOpen(true)} onAddTask={openNew} />}
      {screen === 'challenge' && <DailyChallenge tasks={tasks.filter((task) => task.date === todayISO())} challengeIds={challengeIds} profile={profile} onChange={setChallengeIds} onBack={() => setScreen('main')} onToggleTask={toggleTask} />}
      {screen === 'focus' && selectedTask && <TaskFocus task={selectedTask} onBack={() => setScreen('main')} onComplete={completeWithFocus} />}
      {screen === 'attributes' && <Attributes profile={normalizeProfile(profile)} selected={selectedAttribute} onSelect={setSelectedAttribute} onUpdateTags={updateAttributeTags} onBack={() => setScreen('main')} />}
      {screen === 'pet' && <Pet petName={profile.petName} onPetNameChange={(petName) => setProfile({ ...profile, petName })} onBack={() => setScreen('main')} />}
      {screen === 'habits' && <Habits habits={habits} onBack={() => { setSelectedHabitId(undefined); setScreen('main'); }} onCreate={createHabit} onUpdate={updateHabit} onDelete={deleteHabit} onToggleToday={incrementHabit} initialHabitId={selectedHabitId} />}
      {screen === 'profile' && <Profile profile={profile} onBack={() => setScreen('main')} onSave={(displayName, bio) => setProfile({ ...profile, displayName, bio })} />}
    </div>

    {screen === 'main' && <><button onClick={openNew} className="fixed bottom-[76px] right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#ff1744] text-white material-shadow transition-all active:scale-90 sm:right-[calc(50%-208px)]" aria-label="Adicionar tarefa"><Plus size={29} /></button><BottomNav active={tab} onChange={setTab} /></>}
    {(screen === 'main' || screen === 'bucket') && <SideMenu open={menuOpen} dark={dark} profile={profile} activeTab={tab} bucketActive={screen === 'bucket'} onClose={() => setMenuOpen(false)} onSelectTab={(nextTab) => { setTab(nextTab); setScreen('main'); }} onOpenBucketList={() => setScreen('bucket')} onOpenHabits={() => setScreen('habits')} onOpenProfile={() => setScreen('profile')} onOpenChallenge={() => setScreen('challenge')} onOpenAttributes={() => setScreen('attributes')} onOpenPet={() => setScreen('pet')} onToggleDark={() => setDark((current) => !current)} />}
    <TaskForm open={formOpen} editing={editing} defaultDate={screen === 'bucket' ? '' : todayISO()} onClose={() => setFormOpen(false)} onSave={saveTask} onDelete={deleteTask} />
  </div>;
}

export default App;
