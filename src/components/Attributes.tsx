import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Brain, BookOpen, Flame, Leaf, LockKeyhole, MoreVertical, Plus, Shield, Users, X } from 'lucide-react';
import type { AttributeId, PlayerProfile, TaskTag } from '@/types';
import { ATTRIBUTE_LIST, attributeXpToNext, TASK_TAGS } from '@/types';

interface Props {
  profile: PlayerProfile;
  selected: AttributeId;
  onSelect: (id: AttributeId) => void;
  onUpdateTags: (id: AttributeId, tags: TaskTag[]) => void;
  onBack: () => void;
}

const ICONS: Record<AttributeId, typeof Shield> = { strength: Shield, intelligence: Brain, wellBeing: Leaf, willpower: Flame, expertise: BookOpen, charisma: Users };

export default function Attributes({ profile, selected, onSelect, onUpdateTags, onBack }: Props) {
  const carouselRef = useRef<HTMLDivElement>(null);
  const selectedIndex = Math.max(0, ATTRIBUTE_LIST.findIndex((attribute) => attribute.id === selected));
  const [visibleIndex, setVisibleIndex] = useState(selectedIndex);

  useEffect(() => {
    setVisibleIndex(selectedIndex);
    const carousel = carouselRef.current;
    const card = carousel?.querySelector<HTMLElement>(`[data-attribute="${selected}"]`);
    card?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }, [selected, selectedIndex]);

  return <div className="min-h-dvh bg-white dark:bg-zinc-950 pb-8">
    <header className="sticky top-0 z-30 h-16 bg-[#ef5350] text-white flex items-center px-4 material-shadow">
      <button onClick={onBack} className="p-2 -ml-2" aria-label="Voltar"><ArrowLeft size={30} /></button>
      <h1 className="ml-4 text-[25px] font-bold">Attributes</h1>
      <button className="ml-auto p-2" aria-label="Mais opções"><MoreVertical size={26} /></button>
    </header>

    <main ref={carouselRef} onScroll={(event) => {
      const container = event.currentTarget;
      const cards = Array.from(container.querySelectorAll<HTMLElement>('[data-attribute]'));
      const closest = cards.reduce((best, card, index) => Math.abs(card.getBoundingClientRect().left - container.getBoundingClientRect().left - 16) < Math.abs(cards[best].getBoundingClientRect().left - container.getBoundingClientRect().left - 16) ? index : best, 0);
      setVisibleIndex(closest);
    }} className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 py-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {ATTRIBUTE_LIST.map((attribute, index) => <AttributeCard key={attribute.id} attribute={attribute} profile={profile} selected={visibleIndex === index} onSelect={() => onSelect(attribute.id)} onUpdateTags={onUpdateTags} />)}
    </main>
  </div>;
}

function AttributeCard({ attribute, profile, selected, onSelect, onUpdateTags }: { attribute: typeof ATTRIBUTE_LIST[number]; profile: PlayerProfile; selected: boolean; onSelect: () => void; onUpdateTags: (id: AttributeId, tags: TaskTag[]) => void }) {
  const Icon = ICONS[attribute.id];
  const level = profile.attributes[attribute.id] ?? 1;
  const xp = profile.attributeXp[attribute.id] ?? 0;
  const next = attributeXpToNext(level);
  const progress = Math.min(100, Math.round((xp / next) * 100));
  const remaining = Math.max(0, next - xp);
  const linkedTags = profile.attributeTags[attribute.id] ?? [];
  const [tagPickerOpen, setTagPickerOpen] = useState(false);

  const removeTag = (tag: TaskTag) => onUpdateTags(attribute.id, linkedTags.filter((item) => item !== tag));
  const toggleTag = (tag: TaskTag) => onUpdateTags(attribute.id, linkedTags.includes(tag) ? linkedTags.filter((item) => item !== tag) : [...linkedTags, tag]);

  return <article data-attribute={attribute.id} className={`w-[calc(100vw-48px)] max-w-[390px] shrink-0 snap-center rounded-lg bg-white px-6 pb-8 pt-7 material-shadow-soft transition-transform dark:bg-zinc-900 ${selected ? 'scale-100' : 'scale-[.98] opacity-90'}`}>
    <button onClick={onSelect} className="mx-auto block text-center" aria-label={`Selecionar ${attribute.label}`}>
      <span className="relative mx-auto flex h-[142px] w-[142px] items-center justify-center rounded-[28%] border-[7px] text-white shadow-inner" style={{ backgroundColor: attribute.color, borderColor: `${attribute.color}cc`, clipPath: 'polygon(50% 0%, 94% 25%, 94% 75%, 50% 100%, 6% 75%, 6% 25%)' }}>
        <Icon size={56} strokeWidth={2.4} />
        <span className="absolute -bottom-3 rounded-md border-4 border-white bg-[#c62828] px-4 py-1 text-2xl font-bold dark:border-zinc-900">{level}</span>
      </span>
      <h2 className="mt-10 text-[29px] font-bold text-zinc-900 dark:text-white">{attribute.label}</h2>
    </button>

    <div className="mt-7">
      <div className="h-14 overflow-hidden rounded-2xl bg-[#f05252] text-center text-white">
        <div className="flex h-full items-center rounded-2xl bg-[#c91f24] px-5 text-left text-xl font-bold transition-all" style={{ width: `${Math.max(14, progress)}%` }}>
          <span className="whitespace-nowrap">{xp}/{next} XP</span>
        </div>
      </div>
      <div className="mt-2 flex items-center justify-between text-sm font-medium text-zinc-500 dark:text-zinc-400"><span>Level {level}</span><span>{remaining} XP to level {level + 1}</span></div>
    </div>

    <p className="mt-7 text-[18px] leading-7 text-zinc-800 dark:text-zinc-200">{attribute.description}</p>

    <h3 className="mt-8 text-[18px] font-bold text-[#168bea]">TAGS</h3>
    <div className="relative mt-4 flex flex-wrap items-center gap-2">
      {linkedTags.map((tag) => {
        const tagData = TASK_TAGS.find((item) => item.id === tag);
        return <span key={tag} className="flex items-center gap-2 rounded-full border-2 border-zinc-200 px-3 py-1.5 text-[15px] text-zinc-600 dark:border-zinc-700 dark:text-zinc-300"><span className="h-3 w-3 rounded-full" style={{ backgroundColor: tagData?.color }} />{tagData?.label}<button onClick={(event) => { event.stopPropagation(); removeTag(tag); }} aria-label={`Remover ${tagData?.label}`} className="text-zinc-400 hover:text-zinc-800 dark:hover:text-white"><X size={18} /></button></span>;
      })}
      <button onClick={() => setTagPickerOpen((current) => !current)} className="flex items-center gap-1 rounded-full bg-[#ef5350] px-4 py-2 text-sm font-bold text-white material-shadow-soft"><Plus size={18} />Add</button>
      {tagPickerOpen && <div className="absolute left-0 top-full z-20 mt-2 w-full rounded-lg border border-zinc-200 bg-white p-2 material-shadow dark:border-zinc-700 dark:bg-zinc-800">{TASK_TAGS.map((tag) => <label key={tag.id} className="flex items-center justify-between rounded px-3 py-2 text-sm text-zinc-800 hover:bg-zinc-50 dark:text-zinc-100 dark:hover:bg-zinc-700"><span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full" style={{ backgroundColor: tag.color }} />{tag.label}</span><input type="checkbox" checked={linkedTags.includes(tag.id)} onChange={() => toggleTag(tag.id)} className="h-4 w-4 accent-[#ef5350]" /></label>)}</div>}
    </div>

    <h3 className="mt-8 text-[18px] font-bold text-[#168bea]">BONUSES</h3>
    <div className="mt-5 flex items-start gap-4 text-zinc-800 dark:text-zinc-100"><LockKeyhole size={30} style={{ color: attribute.color }} /><div><p className="text-[17px] font-bold">Level {level + 1}: Next milestone</p><p className="text-[16px] text-zinc-500 dark:text-zinc-400">Keep completing tagged tasks to unlock it.</p></div></div>
  </article>;
}
