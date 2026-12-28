export type CategoryId = 'trabalho' | 'saude' | 'estudos' | 'lazer' | 'pessoal';
export type Difficulty = 'facil' | 'medio' | 'dificil';
export type AttributeId = 'strength' | 'intelligence' | 'wellBeing' | 'willpower' | 'expertise' | 'charisma';
export type TaskTag = 'learning' | 'wellness' | 'personal' | 'work' | 'fun' | 'chores';

export interface Task {
  id: string;
  title: string;
  date: string;
  startTime: string;
  duration: number;
  category: CategoryId;
  difficulty: Difficulty;
  color?: string;
  tags?: TaskTag[];
  completed: boolean;
  dailyChallenge?: boolean;
  focusCompleted?: number;
}

export interface Habit {
  id: string;
  name: string;
  doneDates: string[];
  dailyTarget?: number;
  completions?: Record<string, number>;
  color?: string;
  icon?: string;
  positive?: boolean;
  repeatDays?: number[];
}

export interface HabitInput {
  name: string;
  dailyTarget: number;
  color: string;
  icon: string;
  positive: boolean;
  repeatDays: number[];
}

export interface PlayerProfile {
  coins: number;
  diamonds: number;
  health: number;
  maxHealth: number;
  level: number;
  xp: number;
  xpToNext: number;
  attributes: Record<AttributeId, number>;
  attributeXp: Record<AttributeId, number>;
  attributeTags: Record<AttributeId, TaskTag[]>;
  petName: string;
  displayName: string;
  bio: string;
}

export interface CategoryStyle {
  id: CategoryId;
  label: string;
  block: string;
  blockText: string;
  border: string;
  dot: string;
  chip: string;
  soft: string;
}

export const CATEGORIES: Record<CategoryId, CategoryStyle> = {
  trabalho: { id: 'trabalho', label: 'Trabalho', block: 'bg-blue-500', blockText: 'text-white', border: 'border-blue-500', dot: 'bg-blue-500', chip: 'text-blue-600 dark:text-blue-300', soft: 'bg-blue-500/10' },
  saude: { id: 'saude', label: 'Saúde', block: 'bg-emerald-500', blockText: 'text-white', border: 'border-emerald-500', dot: 'bg-emerald-500', chip: 'text-emerald-600 dark:text-emerald-300', soft: 'bg-emerald-500/10' },
  estudos: { id: 'estudos', label: 'Estudos', block: 'bg-amber-500', blockText: 'text-white', border: 'border-amber-500', dot: 'bg-amber-500', chip: 'text-amber-600 dark:text-amber-300', soft: 'bg-amber-500/10' },
  lazer: { id: 'lazer', label: 'Lazer', block: 'bg-rose-500', blockText: 'text-white', border: 'border-rose-500', dot: 'bg-rose-500', chip: 'text-rose-600 dark:text-rose-300', soft: 'bg-rose-500/10' },
  pessoal: { id: 'pessoal', label: 'Pessoal', block: 'bg-cyan-500', blockText: 'text-white', border: 'border-cyan-500', dot: 'bg-cyan-500', chip: 'text-cyan-600 dark:text-cyan-300', soft: 'bg-cyan-500/10' },
};

export const CATEGORY_LIST = Object.values(CATEGORIES);
export const DIFFICULTIES: { id: Difficulty; label: string }[] = [
  { id: 'facil', label: 'Fácil' },
  { id: 'medio', label: 'Médio' },
  { id: 'dificil', label: 'Difícil' },
];

export const TASK_TAGS: { id: TaskTag; label: string; color: string }[] = [
  { id: 'learning', label: 'Learning', color: '#42a5f5' },
  { id: 'wellness', label: 'Wellness', color: '#66bb6a' },
  { id: 'personal', label: 'Personal', color: '#26a69a' },
  { id: 'work', label: 'Work', color: '#ffa726' },
  { id: 'fun', label: 'Fun', color: '#ef5350' },
  { id: 'chores', label: 'Chores', color: '#ab47bc' },
];

export const ATTRIBUTE_LIST: { id: AttributeId; label: string; description: string; color: string }[] = [
  { id: 'strength', label: 'Strength', description: 'A measure of how physically powerful you are. Associate your wellness and movement tasks with this attribute.', color: '#ef5350' },
  { id: 'intelligence', label: 'Intelligence', description: 'A measure of how quickly you learn and solve problems. Associate your learning tasks with this attribute.', color: '#42a5f5' },
  { id: 'wellBeing', label: 'Well-being', description: 'A measure of how well you care for your body, mind, and energy throughout the day.', color: '#66bb6a' },
  { id: 'willpower', label: 'Willpower', description: 'A measure of your consistency and ability to finish the tasks you start.', color: '#ab47bc' },
  { id: 'expertise', label: 'Expertise', description: 'A measure of your practical skills and progress in work and challenging tasks.', color: '#ffa726' },
  { id: 'charisma', label: 'Charisma', description: 'A measure of your social energy, confidence, and ability to connect with people.', color: '#26a69a' },
];

export const DEFAULT_ATTRIBUTE_TAGS: Record<AttributeId, TaskTag[]> = {
  strength: ['wellness'],
  intelligence: ['work', 'learning', 'fun'],
  wellBeing: ['wellness', 'personal'],
  willpower: ['learning', 'work', 'chores'],
  expertise: ['work', 'learning'],
  charisma: ['personal'],
};

export const DEFAULT_PROFILE: PlayerProfile = {
  coins: 0,
  diamonds: 0,
  health: 100,
  maxHealth: 100,
  level: 1,
  xp: 0,
  xpToNext: 100,
  attributes: { strength: 1, intelligence: 1, wellBeing: 1, willpower: 1, expertise: 1, charisma: 1 },
  attributeXp: { strength: 0, intelligence: 0, wellBeing: 0, willpower: 0, expertise: 0, charisma: 0 },
  attributeTags: DEFAULT_ATTRIBUTE_TAGS,
  petName: '',
  displayName: 'Novice',
  bio: '',
};

export function attributeXpToNext(level: number): number {
  return 25 + Math.max(0, level - 1) * 10;
}
