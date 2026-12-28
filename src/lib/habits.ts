import { Bath, BookOpen, BriefcaseBusiness, CheckCircle2, Coffee, Droplets, Dumbbell, Flower2, Gamepad2, Heart, Moon, Pill, Smile, Sparkles, Star, Utensils, type LucideIcon } from 'lucide-react';
import type { Habit } from '@/types';

export const HABIT_ICONS = {
  heart: Heart,
  smile: Smile,
  water: Droplets,
  book: BookOpen,
  exercise: Dumbbell,
  moon: Moon,
  sparkles: Sparkles,
  food: Utensils,
  flower: Flower2,
  star: Star,
  bath: Bath,
  check: CheckCircle2,
  coffee: Coffee,
  medicine: Pill,
  work: BriefcaseBusiness,
  game: Gamepad2,
} satisfies Record<string, LucideIcon>;

export const HABIT_ICON_OPTIONS = Object.keys(HABIT_ICONS);
export const HABIT_COLORS = ['#4caf50', '#2196f3', '#9c27b0', '#ff5722', '#3f51b5', '#ff9800', '#e91e63', '#607d8b', '#009688'];
export const DEFAULT_HABIT_COLOR = HABIT_COLORS[0];

export function habitTarget(habit: Habit): number {
  return Math.min(12, Math.max(1, habit.dailyTarget ?? 1));
}

export function habitCompleted(habit: Habit, date: string): number {
  const saved = habit.completions?.[date];
  if (typeof saved === 'number') return Math.min(habitTarget(habit), Math.max(0, saved));
  return habit.doneDates.includes(date) ? habitTarget(habit) : 0;
}

export function habitIcon(name?: string): LucideIcon {
  return HABIT_ICONS[name as keyof typeof HABIT_ICONS] ?? Heart;
}

export function habitColor(color?: string): string {
  return color || DEFAULT_HABIT_COLOR;
}
