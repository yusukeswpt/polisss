import { Accessibility, Apple, Bike, BookOpen, Briefcase, Brush, Bus, Cake, Camera, Car, Circle, Cloud, Coffee, Compass, Dumbbell, Feather, Fish, Flower2, Gamepad2, GraduationCap, Hammer, Headphones, Heart, Home, Lightbulb, Mail, Map, Music, PawPrint, Phone, Pizza, Plane, Scissors, ShoppingCart, Smile, Star, Sun, Trophy, Umbrella, Utensils, Wrench } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface TaskIconOption {
  id: string;
  label: string;
  color: string;
  icon: LucideIcon;
}

export const DEFAULT_TASK_ICON = 'list';

export const TASK_ICON_OPTIONS: TaskIconOption[] = [
  { id: 'list', label: 'Lista', color: '#42a5f5', icon: Circle },
  { id: 'home', label: 'Casa', color: '#4caf50', icon: Home },
  { id: 'users', label: 'Pessoas', color: '#ab47bc', icon: Accessibility },
  { id: 'food', label: 'Refeição', color: '#ef5350', icon: Utensils },
  { id: 'pet', label: 'Pet', color: '#ff9800', icon: PawPrint },
  { id: 'work', label: 'Trabalho', color: '#ffa726', icon: Briefcase },
  { id: 'book', label: 'Leitura', color: '#42a5f5', icon: BookOpen },
  { id: 'heart', label: 'Cuidado', color: '#ec407a', icon: Heart },
  { id: 'movement', label: 'Movimento', color: '#4caf50', icon: Accessibility },
  { id: 'medicine', label: 'Saúde', color: '#ef5350', icon: Heart },
  { id: 'tree', label: 'Natureza', color: '#43a047', icon: Feather },
  { id: 'coffee', label: 'Café', color: '#ff9800', icon: Coffee },
  { id: 'travel', label: 'Viagem', color: '#29b6f6', icon: Plane },
  { id: 'compass', label: 'Explorar', color: '#42a5f5', icon: Compass },
  { id: 'idea', label: 'Ideia', color: '#fbc02d', icon: Lightbulb },
  { id: 'car', label: 'Carro', color: '#42a5f5', icon: Car },
  { id: 'tools', label: 'Ferramentas', color: '#f57c00', icon: Wrench },
  { id: 'star', label: 'Favorito', color: '#fdd835', icon: Star },
  { id: 'game', label: 'Jogo', color: '#ab47bc', icon: Gamepad2 },
  { id: 'school', label: 'Estudos', color: '#42a5f5', icon: GraduationCap },
  { id: 'waves', label: 'Água', color: '#29b6f6', icon: Cloud },
  { id: 'music', label: 'Música', color: '#ab47bc', icon: Music },
  { id: 'headphones', label: 'Áudio', color: '#ab47bc', icon: Headphones },
  { id: 'phone', label: 'Ligação', color: '#ef5350', icon: Phone },
  { id: 'mail', label: 'Mensagem', color: '#ef5350', icon: Mail },
  { id: 'shop', label: 'Compras', color: '#f06292', icon: ShoppingCart },
  { id: 'map', label: 'Mapa', color: '#42a5f5', icon: Map },
  { id: 'bike', label: 'Bicicleta', color: '#4caf50', icon: Bike },
  { id: 'bus', label: 'Transporte', color: '#42a5f5', icon: Bus },
  { id: 'camera', label: 'Foto', color: '#ff9800', icon: Camera },
  { id: 'cake', label: 'Comemorar', color: '#ec407a', icon: Cake },
  { id: 'fish', label: 'Lazer', color: '#29b6f6', icon: Fish },
  { id: 'umbrella', label: 'Passeio', color: '#fdd835', icon: Umbrella },
  { id: 'scissors', label: 'Corte', color: '#ec407a', icon: Scissors },
  { id: 'brush', label: 'Criar', color: '#ff9800', icon: Brush },
  { id: 'trophy', label: 'Meta', color: '#fbc02d', icon: Trophy },
  { id: 'hammer', label: 'Projeto', color: '#ff9800', icon: Hammer },
  { id: 'smile', label: 'Bem-estar', color: '#4caf50', icon: Smile },
];

export function getTaskIcon(id?: string): LucideIcon {
  return TASK_ICON_OPTIONS.find((option) => option.id === id)?.icon ?? Circle;
}
