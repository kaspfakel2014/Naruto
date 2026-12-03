import { GearInstance, GearQuality, GearSlot, NinjaInstance } from '../types/game';

export interface GearTemplate {
  id: string;
  name: string;
  ukName?: string;
  slot: GearSlot;
  quality: GearQuality;
  tierStars?: number;
  icon: string;
  baseAtk: number;
  baseHp: number;
  baseDef: number;
  baseSpd: number;
  rating?: number;
  atkPct?: number;
  hpPct?: number;
  defPct?: number;
  skillDmgBonus?: number;
  desc?: string;
  ukDesc?: string;
  nextTemplateId?: string; // 3 identical items upgrade into this template
}

/**
 * 8 Official Equipment Slots:
 * Left 4: Weapon, Armor, Amulet, Magatama I
 * Right 4: Hat, Shoes, Necklace, Magatama II
 */
export const GEAR_SLOTS_ORDER: GearSlot[] = [
  'weapon',
  'armor',
  'amulet',
  'magatama1',
  'hat',
  'shoes',
  'necklace',
  'magatama2',
];

export const GEAR_SLOT_META: Record<
  GearSlot,
  { label: string; ukLabel: string; icon: string; desc: string; ukDesc: string }
> = {
  weapon: {
    label: 'Weapon',
    ukLabel: 'Зброя',
    icon: '🗡️',
    desc: 'Primary weapon granting ATK and Rating',
    ukDesc: 'Основна зброя, що дає атаку та рейтинг',
  },
  armor: {
    label: 'Armor',
    ukLabel: 'Броня',
    icon: '🥋',
    desc: 'Body armor granting HP and DEF',
    ukDesc: 'Обладунок тіла, що дає здоров’я та захист',
  },
  amulet: {
    label: 'Amulet',
    ukLabel: 'Амулет',
    icon: '📿',
    desc: 'Mystic talisman granting HP and SPD',
    ukDesc: 'Містичний амулет, що дає здоров’я та швидкість',
  },
  magatama1: {
    label: 'Magatama I',
    ukLabel: 'Маґатама I',
    icon: '🔮',
    desc: 'Skill scroll enhancer boosting active skills & ATK%',
    ukDesc: 'Підсилювач сувоїв навичок, що збільшує активні техніки та % АТАКИ',
  },
  hat: {
    label: 'Hat',
    ukLabel: 'Головний убір',
    icon: '🪖',
    desc: 'Shinobi headgear granting DEF and HP',
    ukDesc: 'Головний убір шинобі, що дає захист та здоров’я',
  },
  shoes: {
    label: 'Shoes',
    ukLabel: 'Взуття',
    icon: '👢',
    desc: 'Battle footwear granting SPD and ATK',
    ukDesc: 'Бойове взуття, що дає швидкість та атаку',
  },
  necklace: {
    label: 'Necklace',
    ukLabel: 'Намисто',
    icon: '💎',
    desc: 'Chakra accessory granting All Attributes',
    ukDesc: 'Чакрове намисто, що дає посилення всіх характеристик',
  },
  magatama2: {
    label: 'Magatama II',
    ukLabel: 'Маґатама II',
    icon: '🧿',
    desc: 'Skill scroll enhancer boosting passive skills, DEF% & HP%',
    ukDesc: 'Підсилювач сувоїв навичок, що збільшує пасивні навички, % ЗАХИСТУ та % HP',
  },
  charm: {
    label: 'Amulet',
    ukLabel: 'Амулет',
    icon: '📿',
    desc: 'Mystic talisman granting HP and SPD',
    ukDesc: 'Містичний амулет, що дає здоров’я та швидкість',
  },
};

export const GEAR_QUALITY_STYLE: Record<
  GearQuality,
  { border: string; badge: string; label: string; ukLabel: string; mult: number }
> = {
  Common: {
    border: 'border-emerald-500',
    badge: 'bg-emerald-700 text-emerald-100',
    label: 'Common',
    ukLabel: 'Звичайний',
    mult: 1.0,
  },
  Rare: {
    border: 'border-sky-500',
    badge: 'bg-sky-700 text-sky-100',
    label: 'Rare',
    ukLabel: 'Рідкісний',
    mult: 1.35,
  },
  Epic: {
    border: 'border-purple-500',
    badge: 'bg-purple-700 text-purple-100',
    label: 'Epic',
    ukLabel: 'Епічний',
    mult: 1.75,
  },
  Legendary: {
    border: 'border-amber-400',
    badge: 'bg-gradient-to-r from-amber-600 to-orange-600 text-amber-100',
    label: 'Legendary',
    ukLabel: 'Легендарний',
    mult: 2.25,
  },
};

/**
 * EXACT WEAPONS FROM SCREENSHOTS (11-Tier Progression):
 * 1★ Academy Kunai (80 CP, 40 ATK) -> 2★ Academy Kunai (98 CP, 49 ATK)
 * -> 1★ Genin Chakra Blade (190 CP, 95 ATK) -> 2★ Genin Chakra Blade (235 CP, 118 ATK)
 * -> 1★ Chunin Fuma Shuriken (460 CP, 230 ATK) -> 2★ Chunin Fuma Shuriken (580 CP, 290 ATK) -> 3★ Chunin Fuma Shuriken (730 CP, 365 ATK)
 * -> 1★ Jonin Flying Kunai (1150 CP, 575 ATK) -> 2★ Jonin Flying Kunai (1420 CP, 710 ATK) -> 3★ Jonin Flying Kunai (1750 CP, 875 ATK) -> 4★ Jonin Flying Kunai (2080 CP, 1040 ATK)
 */
export const GEAR_TEMPLATES: GearTemplate[] = [
  // =================== WEAPONS ===================
  {
    id: 'academy_kunai_1',
    name: '1-star Academy Kunai',
    ukName: '1★ Кунай Академії',
    slot: 'weapon',
    quality: 'Common',
    tierStars: 1,
    icon: '/assets/aistudio/IMG_9124_e8e78a06.jpeg',
    baseAtk: 40,
    baseHp: 0,
    baseDef: 0,
    baseSpd: 2,
    rating: 80,
    desc: 'Basic throwing knife issued to Academy students.',
    ukDesc: 'Базовий метальний ніж для учнів Академії.',
    nextTemplateId: 'academy_kunai_2',
  },
  {
    id: 'academy_kunai_2',
    name: '2-star Academy Kunai',
    ukName: '2★ Кунай Академії',
    slot: 'weapon',
    quality: 'Common',
    tierStars: 2,
    icon: '/assets/aistudio/IMG_9127_52d64f6f.jpeg',
    baseAtk: 49,
    baseHp: 0,
    baseDef: 0,
    baseSpd: 4,
    rating: 98,
    desc: 'Slightly refined kunai for promising Academy students.',
    ukDesc: 'Покращений кунай для перспективних учнів Академії.',
    nextTemplateId: 'genin_blade_1',
  },
  {
    id: 'genin_blade_1',
    name: '1-star Genin Chakra Blade',
    ukName: '1★ Клинок чакри Ґеніна',
    slot: 'weapon',
    quality: 'Rare',
    tierStars: 1,
    icon: '/assets/aistudio/IMG_9125_dea47c80.jpeg',
    baseAtk: 95,
    baseHp: 0,
    baseDef: 0,
    baseSpd: 8,
    rating: 190,
    desc: 'A specialized knuckle blade that responds well to chakra.',
    ukDesc: 'Спеціальний кастет-клинок, що чудово проводить чакру.',
    nextTemplateId: 'genin_blade_2',
  },
  {
    id: 'genin_blade_2',
    name: '2-star Genin Chakra Blade',
    ukName: '2★ Клинок чакри Ґеніна',
    slot: 'weapon',
    quality: 'Rare',
    tierStars: 2,
    icon: '/assets/aistudio/IMG_9126_495948cd.jpeg',
    baseAtk: 118,
    baseHp: 0,
    baseDef: 0,
    baseSpd: 12,
    rating: 235,
    desc: 'A specialized knuckle blade that responds well to chakra.',
    ukDesc: 'Спеціальний кастет-клинок, що чудово проводить чакру.',
    nextTemplateId: 'chunin_shuriken_1',
  },
  {
    id: 'chunin_shuriken_1',
    name: '1-star Chunin Fuma Shuriken',
    ukName: '1★ Сюрікен Фума Чуніна',
    slot: 'weapon',
    quality: 'Epic',
    tierStars: 1,
    icon: '/assets/aistudio/IMG_9128_cc5184a8.jpeg',
    baseAtk: 230,
    baseHp: 0,
    baseDef: 0,
    baseSpd: 18,
    rating: 460,
    desc: 'A massive, collapsible four-bladed shuriken renowned among Chunin for long-range lethal force.',
    ukDesc: 'Масивний складаний чотирилезовий сюрікен Чунінів для смертоносних ударів.',
    nextTemplateId: 'chunin_shuriken_2',
  },
  {
    id: 'chunin_shuriken_2',
    name: '2-star Chunin Fuma Shuriken',
    ukName: '2★ Сюрікен Фума Чуніна',
    slot: 'weapon',
    quality: 'Epic',
    tierStars: 2,
    icon: '/assets/aistudio/IMG_9129_84c55ae2.jpeg',
    baseAtk: 290,
    baseHp: 0,
    baseDef: 0,
    baseSpd: 24,
    rating: 580,
    desc: 'A massive, collapsible four-bladed shuriken renowned among Chunin for long-range lethal force.',
    ukDesc: 'Масивний складаний чотирилезовий сюрікен Чунінів для смертоносних ударів.',
    nextTemplateId: 'chunin_shuriken_3',
  },
  {
    id: 'chunin_shuriken_3',
    name: '3-star Chunin Fuma Shuriken',
    ukName: '3★ Сюрікен Фума Чуніна',
    slot: 'weapon',
    quality: 'Epic',
    tierStars: 3,
    icon: '/assets/aistudio/IMG_9130_958cae21.jpeg',
    baseAtk: 365,
    baseHp: 0,
    baseDef: 0,
    baseSpd: 30,
    rating: 730,
    desc: 'A massive, collapsible four-bladed shuriken renowned among Chunin for long-range lethal force.',
    ukDesc: 'Масивний складаний чотирилезовий сюрікен Чунінів для смертоносних ударів.',
    nextTemplateId: 'jonin_kunai_1',
  },
  {
    id: 'jonin_kunai_1',
    name: '1-star Jonin Flying Kunai',
    ukName: '1★ Летючий кунай Джоніна',
    slot: 'weapon',
    quality: 'Legendary',
    tierStars: 1,
    icon: '/assets/aistudio/IMG_9131_08e9895d.jpeg',
    baseAtk: 575,
    baseHp: 0,
    baseDef: 0,
    baseSpd: 38,
    rating: 1150,
    desc: 'A custom three-pronged kunai favored by elite Jonin for swift, unpredictable strikes.',
    ukDesc: 'Тризубий кунай елітних Джонінів для блискавичних непередбачуваних атак.',
    nextTemplateId: 'jonin_kunai_2',
  },
  {
    id: 'jonin_kunai_2',
    name: '2-star Jonin Flying Kunai',
    ukName: '2★ Летючий кунай Джоніна',
    slot: 'weapon',
    quality: 'Legendary',
    tierStars: 2,
    icon: '/assets/aistudio/IMG_9132_ce2c0f4c.jpeg',
    baseAtk: 710,
    baseHp: 0,
    baseDef: 0,
    baseSpd: 48,
    rating: 1420,
    desc: 'A custom three-pronged kunai favored by elite Jonin for swift, unpredictable strikes.',
    ukDesc: 'Тризубий кунай елітних Джонінів для блискавичних непередбачуваних атак.',
    nextTemplateId: 'jonin_kunai_3',
  },
  {
    id: 'jonin_kunai_3',
    name: '3-star Jonin Flying Kunai',
    ukName: '3★ Летючий кунай Джоніна',
    slot: 'weapon',
    quality: 'Legendary',
    tierStars: 3,
    icon: '/assets/aistudio/IMG_9133_1988ff8e.jpeg',
    baseAtk: 875,
    baseHp: 0,
    baseDef: 0,
    baseSpd: 58,
    rating: 1750,
    desc: 'A custom three-pronged kunai favored by elite Jonin for swift, unpredictable strikes.',
    ukDesc: 'Тризубий кунай елітних Джонінів для блискавичних непередбачуваних атак.',
    nextTemplateId: 'jonin_kunai_4',
  },
  {
    id: 'jonin_kunai_4',
    name: '4-star Jonin Flying Kunai',
    ukName: '4★ Летючий кунай Джоніна',
    slot: 'weapon',
    quality: 'Legendary',
    tierStars: 4,
    icon: '/assets/aistudio/IMG_9134_a9d75f49.jpeg',
    baseAtk: 1040,
    baseHp: 0,
    baseDef: 0,
    baseSpd: 70,
    rating: 2080,
    desc: 'A custom three-pronged kunai favored by elite Jonin for swift, unpredictable strikes.',
    ukDesc: 'Тризубий кунай елітних Джонінів для блискавичних непередбачуваних атак.',
  },

  // =================== ARMOR ===================
  {
    id: 'academy_vest_1',
    name: '1-star Academy Vest',
    ukName: '1★ Жилет Академії',
    slot: 'armor',
    quality: 'Common',
    tierStars: 1,
    icon: '🥋',
    baseAtk: 0,
    baseHp: 800,
    baseDef: 30,
    baseSpd: 0,
    rating: 100,
    desc: 'Simple padded training jacket for academy students.',
    ukDesc: 'Простий тренувальний жилет для учнів Академії.',
    nextTemplateId: 'academy_vest_2',
  },
  {
    id: 'academy_vest_2',
    name: '2-star Academy Vest',
    ukName: '2★ Жилет Академії',
    slot: 'armor',
    quality: 'Common',
    tierStars: 2,
    icon: '🥋',
    baseAtk: 0,
    baseHp: 1200,
    baseDef: 45,
    baseSpd: 0,
    rating: 150,
    desc: 'Reinforced vest with light armor mesh.',
    ukDesc: 'Посилений жилет з легкою сітчастою бронею.',
    nextTemplateId: 'leaf_flak_1',
  },
  {
    id: 'leaf_flak_1',
    name: '1-star Chunin Flak Jacket',
    ukName: '1★ Жилет Чуніна',
    slot: 'armor',
    quality: 'Epic',
    tierStars: 1,
    icon: '🦺',
    baseAtk: 0,
    baseHp: 4200,
    baseDef: 120,
    baseSpd: 4,
    rating: 520,
    desc: 'Standard-issue Konoha shinobi tactical flak jacket.',
    ukDesc: 'Стандартний тактичний жилет шинобі Конохи.',
    nextTemplateId: 'jonin_armor_1',
  },
  {
    id: 'jonin_armor_1',
    name: '1-star Jonin Battle Armor',
    ukName: '1★ Бойові лати Джоніна',
    slot: 'armor',
    quality: 'Legendary',
    tierStars: 1,
    icon: '🛡️',
    baseAtk: 0,
    baseHp: 11500,
    baseDef: 320,
    baseSpd: 8,
    rating: 1380,
    desc: 'Heavy-duty chakra infused plate worn by clan champions.',
    ukDesc: 'Важкі лати з просоченням чакрою для чемпіонів кланів.',
  },

  // =================== HAT / HEADGEAR ===================
  {
    id: 'academy_band_1',
    name: '1-star Academy Headband',
    ukName: '1★ Пов’язка Академії',
    slot: 'hat',
    quality: 'Common',
    tierStars: 1,
    icon: '🪖',
    baseAtk: 10,
    baseHp: 500,
    baseDef: 20,
    baseSpd: 2,
    rating: 80,
    desc: 'Cloth headband symbolizing entry into the ninja world.',
    ukDesc: 'Тканинна пов’язка, символ початку шляху ніндзя.',
    nextTemplateId: 'leaf_band_2',
  },
  {
    id: 'leaf_band_2',
    name: '2-star Konoha Headband',
    ukName: '2★ Пов’язка Конохи',
    slot: 'hat',
    quality: 'Rare',
    tierStars: 2,
    icon: '🪖',
    baseAtk: 25,
    baseHp: 1100,
    baseDef: 40,
    baseSpd: 6,
    rating: 200,
    desc: 'Steel-plated headband engraved with the Leaf crest.',
    ukDesc: 'Сталева пластина з викарбуваним гербом Листа.',
    nextTemplateId: 'anbu_mask_1',
  },
  {
    id: 'anbu_mask_1',
    name: '1-star ANBU Mask',
    ukName: '1★ Маска Анбу',
    slot: 'hat',
    quality: 'Epic',
    tierStars: 1,
    icon: '🎭',
    baseAtk: 60,
    baseHp: 2800,
    baseDef: 95,
    baseSpd: 14,
    rating: 500,
    desc: 'Animal-shaped porcelain mask used for stealth ops.',
    ukDesc: 'Порцелянова маска для таємних операцій Анбу.',
    nextTemplateId: 'kage_hat_1',
  },
  {
    id: 'kage_hat_1',
    name: '1-star Five Kage Hat',
    ukName: '1★ Капелюх П’яти Каґе',
    slot: 'hat',
    quality: 'Legendary',
    tierStars: 1,
    icon: '🎩',
    baseAtk: 160,
    baseHp: 7500,
    baseDef: 240,
    baseSpd: 26,
    rating: 1250,
    desc: 'Ceremonial headpiece of the Village leader.',
    ukDesc: 'Церемонійний убір лідера селища.',
  },

  // =================== SHOES ===================
  {
    id: 'academy_sandals_1',
    name: '1-star Academy Sandals',
    ukName: '1★ Сандалі Академії',
    slot: 'shoes',
    quality: 'Common',
    tierStars: 1,
    icon: '👢',
    baseAtk: 5,
    baseHp: 400,
    baseDef: 15,
    baseSpd: 10,
    rating: 75,
    desc: 'Open-toed shinobi sandals designed for running.',
    ukDesc: 'Класичні сандалі шинобі для тренувального бігу.',
    nextTemplateId: 'shinobi_sandals_2',
  },
  {
    id: 'shinobi_sandals_2',
    name: '2-star Shinobi Field Sandals',
    ukName: '2★ Польові сандалі шинобі',
    slot: 'shoes',
    quality: 'Rare',
    tierStars: 2,
    icon: '🥾',
    baseAtk: 18,
    baseHp: 950,
    baseDef: 35,
    baseSpd: 22,
    rating: 180,
    desc: 'Toughened soles providing friction on water and trees.',
    ukDesc: 'Загартована підошва для бігу по воді та деревах.',
    nextTemplateId: 'shadow_boots_1',
  },
  {
    id: 'shadow_boots_1',
    name: '1-star Shadow Step Boots',
    ukName: '1★ Чоботи Тіньового Кроку',
    slot: 'shoes',
    quality: 'Epic',
    tierStars: 1,
    icon: '👟',
    baseAtk: 45,
    baseHp: 2400,
    baseDef: 75,
    baseSpd: 46,
    rating: 480,
    desc: 'Lightweight boots silencing footfalls in combat.',
    ukDesc: 'Легкі чоботи, що повністю глушать кроки в бою.',
    nextTemplateId: 'raijin_sandals_1',
  },
  {
    id: 'raijin_sandals_1',
    name: '1-star Raijin Shunpo Sandals',
    ukName: '1★ Сандалі Райджіна',
    slot: 'shoes',
    quality: 'Legendary',
    tierStars: 1,
    icon: '⚡',
    baseAtk: 120,
    baseHp: 6200,
    baseDef: 190,
    baseSpd: 88,
    rating: 1200,
    desc: 'Legendary greaves granting lightning-quick movement.',
    ukDesc: 'Легендарні сандалі блискавичного переміщення.',
  },

  // =================== AMULET ===================
  {
    id: 'paper_talisman_1',
    name: '1-star Chakra Talisman',
    ukName: '1★ Оберіг чакри',
    slot: 'amulet',
    quality: 'Common',
    tierStars: 1,
    icon: '📿',
    baseAtk: 12,
    baseHp: 600,
    baseDef: 20,
    baseSpd: 6,
    rating: 85,
    desc: 'Simple sealing paper inscribed with protective kanji.',
    ukDesc: 'Простий захисний сувій з захисними кандзі.',
    nextTemplateId: 'uzumaki_beads_1',
  },
  {
    id: 'uzumaki_beads_1',
    name: '1-star Uzumaki Spirit Beads',
    ukName: '1★ Духовні намистини Удзумакі',
    slot: 'amulet',
    quality: 'Rare',
    tierStars: 1,
    icon: '🧿',
    baseAtk: 32,
    baseHp: 1600,
    baseDef: 50,
    baseSpd: 14,
    rating: 220,
    desc: 'Ancestral prayer beads containing vital longevity.',
    ukDesc: 'Родові намистини клану Удзумакі з великою життєвою силою.',
    nextTemplateId: 'sage_jade_1',
  },
  {
    id: 'sage_jade_1',
    name: '1-star Hermit Sage Jade',
    ukName: '1★ Нефрит Мудреця',
    slot: 'amulet',
    quality: 'Epic',
    tierStars: 1,
    icon: '💠',
    baseAtk: 75,
    baseHp: 3800,
    baseDef: 110,
    baseSpd: 28,
    rating: 560,
    desc: 'Sacred mountain jade gathering natural senjutsu energy.',
    ukDesc: 'Священний нефрит гори Мьобоку, що збирає природну енергію.',
    nextTemplateId: 'bijuu_seal_1',
  },
  {
    id: 'bijuu_seal_1',
    name: '1-star Tailed Beast Seal Amulet',
    ukName: '1★ Амулет печатки Хвостатого',
    slot: 'amulet',
    quality: 'Legendary',
    tierStars: 1,
    icon: '🔮',
    baseAtk: 210,
    baseHp: 9600,
    baseDef: 290,
    baseSpd: 55,
    rating: 1350,
    desc: 'Ancient seal relic holding dense beast chakra.',
    ukDesc: 'Стародавня печатка, що вміщує нестримну чакру хвостатого.',
  },

  // =================== NECKLACE ===================
  {
    id: 'genin_beads_1',
    name: '1-star Genin Wood Beads',
    ukName: '1★ Дерев’яне намисто Ґеніна',
    slot: 'necklace',
    quality: 'Common',
    tierStars: 1,
    icon: '📿',
    baseAtk: 15,
    baseHp: 550,
    baseDef: 15,
    baseSpd: 5,
    rating: 80,
    desc: 'Smooth wooden beads balancing chakra circulation.',
    ukDesc: 'Гладкі дерев’яні намистини, що вирівнюють потік чакри.',
    nextTemplateId: 'first_hokage_necklace_1',
  },
  {
    id: 'first_hokage_necklace_1',
    name: '1-star First Hokage Necklace',
    ukName: '1★ Намисто Першого Хокаґе',
    slot: 'necklace',
    quality: 'Rare',
    tierStars: 1,
    icon: '💎',
    baseAtk: 40,
    baseHp: 1800,
    baseDef: 45,
    baseSpd: 15,
    rating: 240,
    desc: 'Crystalline heirloom resonant with wood release chakra.',
    ukDesc: 'Кришталеве родове намисто зі стихією Дерева.',
    nextTemplateId: 'sage_agate_1',
  },
  {
    id: 'sage_agate_1',
    name: '1-star Six Paths Agate',
    ukName: '1★ Агатове намисто Шести Шляхів',
    slot: 'necklace',
    quality: 'Epic',
    tierStars: 1,
    icon: '✨',
    baseAtk: 88,
    baseHp: 4100,
    baseDef: 120,
    baseSpd: 30,
    rating: 610,
    desc: 'Six carved agate beads reflecting the paths of reincarnation.',
    ukDesc: 'Шість різьблених агатів, що втілюють шляхи переродження.',
    nextTemplateId: 'rinnegan_pendant_1',
  },
  {
    id: 'rinnegan_pendant_1',
    name: '1-star Rinnegan Astral Pendant',
    ukName: '1★ Астральний кулон Ріннеґана',
    slot: 'necklace',
    quality: 'Legendary',
    tierStars: 1,
    icon: '🌌',
    baseAtk: 240,
    baseHp: 10500,
    baseDef: 310,
    baseSpd: 60,
    rating: 1450,
    desc: 'Cosmic jewel amplifying jutsu output beyond mortal limits.',
    ukDesc: 'Космічний коштовний камінь, що розширює межі технік.',
  },

  // =================== MAGATAMA I (Active Skill & ATK% Booster) ===================
  {
    id: 'magatama_burst_1',
    name: '1-star Crimson Fire Magatama',
    ukName: '1★ Багряна маґатама вогню',
    slot: 'magatama1',
    quality: 'Rare',
    tierStars: 1,
    icon: '🔮',
    baseAtk: 60,
    baseHp: 800,
    baseDef: 20,
    baseSpd: 10,
    rating: 260,
    atkPct: 5,
    skillDmgBonus: 12,
    desc: 'Boosts Skill Scrolls & Jutsu DMG by +12% and ATK +5%.',
    ukDesc: 'Посилює сувої навичок і техніки на +12%, АТАКА +5%.',
    nextTemplateId: 'magatama_burst_2',
  },
  {
    id: 'magatama_burst_2',
    name: '2-star Violet Thunder Magatama',
    ukName: '2★ Фіолетова маґатама блискавки',
    slot: 'magatama1',
    quality: 'Epic',
    tierStars: 2,
    icon: '🔮',
    baseAtk: 140,
    baseHp: 2200,
    baseDef: 60,
    baseSpd: 22,
    rating: 650,
    atkPct: 10,
    skillDmgBonus: 22,
    desc: 'Boosts Skill Scrolls & Jutsu DMG by +22% and ATK +10%.',
    ukDesc: 'Посилює сувої навичок і техніки на +22%, АТАКА +10%.',
    nextTemplateId: 'magatama_burst_3',
  },
  {
    id: 'magatama_burst_3',
    name: '3-star Divine Sun Magatama',
    ukName: '3★ Божественна сонячна маґатама',
    slot: 'magatama1',
    quality: 'Legendary',
    tierStars: 3,
    icon: '🔮',
    baseAtk: 320,
    baseHp: 5800,
    baseDef: 150,
    baseSpd: 45,
    rating: 1500,
    atkPct: 18,
    skillDmgBonus: 35,
    desc: 'Boosts Skill Scrolls & Jutsu DMG by +35% and ATK +18%.',
    ukDesc: 'Посилює сувої навичок і техніки на +35%, АТАКА +18%.',
  },

  // =================== MAGATAMA II (Passive Skill, DEF% & HP% Booster) ===================
  {
    id: 'magatama_vitality_1',
    name: '1-star Emerald Jade Magatama',
    ukName: '1★ Смарагдова маґатама життя',
    slot: 'magatama2',
    quality: 'Rare',
    tierStars: 1,
    icon: '🧿',
    baseAtk: 20,
    baseHp: 1800,
    baseDef: 50,
    baseSpd: 8,
    rating: 260,
    hpPct: 6,
    defPct: 5,
    skillDmgBonus: 8,
    desc: 'Boosts Passive Skill potency, HP +6%, DEF +5%.',
    ukDesc: 'Посилює пасивні техніки, ЗДОРОВ’Я +6%, ЗАХИСТ +5%.',
    nextTemplateId: 'magatama_vitality_2',
  },
  {
    id: 'magatama_vitality_2',
    name: '2-star Azure Ocean Magatama',
    ukName: '2★ Лазурна маґатама океану',
    slot: 'magatama2',
    quality: 'Epic',
    tierStars: 2,
    icon: '🧿',
    baseAtk: 50,
    baseHp: 4600,
    baseDef: 130,
    baseSpd: 18,
    rating: 650,
    hpPct: 12,
    defPct: 10,
    skillDmgBonus: 16,
    desc: 'Boosts Passive Skill potency, HP +12%, DEF +10%.',
    ukDesc: 'Посилює пасивні техніки, ЗДОРОВ’Я +12%, ЗАХИСТ +10%.',
    nextTemplateId: 'magatama_vitality_3',
  },
  {
    id: 'magatama_vitality_3',
    name: '3-star Golden Six Paths Magatama',
    ukName: '3★ Золота маґатама Шести Шляхів',
    slot: 'magatama2',
    quality: 'Legendary',
    tierStars: 3,
    icon: '🧿',
    baseAtk: 110,
    baseHp: 11000,
    baseDef: 310,
    baseSpd: 38,
    rating: 1500,
    hpPct: 20,
    defPct: 18,
    skillDmgBonus: 28,
    desc: 'Boosts Passive Skill potency, HP +20%, DEF +18%.',
    ukDesc: 'Посилює пасивні техніки, ЗДОРОВ’Я +20%, ЗАХИСТ +18%.',
  },
];

export function createGearFromTemplate(tplId: string, gid: number, level = 1): GearInstance {
  const tpl = GEAR_TEMPLATES.find((g) => g.id === tplId) || GEAR_TEMPLATES[0];
  const qMult = GEAR_QUALITY_STYLE[tpl.quality]?.mult || 1;
  return {
    gid,
    templateId: tpl.id,
    name: tpl.name,
    slot: tpl.slot,
    quality: tpl.quality,
    level,
    icon: tpl.icon,
    baseAtk: tpl.baseAtk,
    baseHp: tpl.baseHp,
    baseDef: tpl.baseDef,
    baseSpd: tpl.baseSpd,
    rating: tpl.rating || Math.round(tpl.baseAtk * 2 * qMult),
    atkPct: tpl.atkPct,
    hpPct: tpl.hpPct,
    defPct: tpl.defPct,
    skillDmgBonus: tpl.skillDmgBonus,
  };
}

export function calcGearItemStats(item: GearInstance) {
  const tpl = GEAR_TEMPLATES.find((g) => g.id === item.templateId);
  const lvScale = 1 + (Math.max(1, item.level) - 1) * 0.12;

  const baseAtk = item.baseAtk || tpl?.baseAtk || 40;
  const baseHp = item.baseHp || tpl?.baseHp || 0;
  const baseDef = item.baseDef || tpl?.baseDef || 0;
  const baseSpd = item.baseSpd || tpl?.baseSpd || 0;
  const baseRating = item.rating || tpl?.rating || baseAtk * 2;

  const atk = Math.round(baseAtk * lvScale);
  const hp = Math.round(baseHp * lvScale);
  const def = Math.round(baseDef * lvScale);
  const spd = Math.round(baseSpd + (Math.max(1, item.level) - 1) * 2);
  const rating = Math.round(baseRating * lvScale);
  const cp = rating;

  return {
    atk,
    hp,
    def,
    spd,
    rating,
    cp,
    atkPct: item.atkPct || tpl?.atkPct || 0,
    hpPct: item.hpPct || tpl?.hpPct || 0,
    defPct: item.defPct || tpl?.defPct || 0,
    skillDmgBonus: item.skillDmgBonus || tpl?.skillDmgBonus || 0,
  };
}

export function calcGearUpgradeCost(level: number) {
  return {
    copper: 12000 + level * 8000,
    stones: 1 + Math.floor(level * 0.8),
  };
}

export function calcEquippedGearBonus(equippedGear?: Partial<Record<GearSlot, GearInstance>>) {
  const total = {
    atk: 0,
    hp: 0,
    def: 0,
    spd: 0,
    cp: 0,
    count: 0,
    atkPct: 0,
    hpPct: 0,
    defPct: 0,
    skillDmgBonus: 0,
  };
  if (!equippedGear) return total;

  for (const slot of GEAR_SLOTS_ORDER) {
    const item = equippedGear[slot];
    if (item) {
      const s = calcGearItemStats(item);
      total.atk += s.atk;
      total.hp += s.hp;
      total.def += s.def;
      total.spd += s.spd;
      total.cp += s.cp;
      total.count += 1;
      total.atkPct += s.atkPct;
      total.hpPct += s.hpPct;
      total.defPct += s.defPct;
      total.skillDmgBonus += s.skillDmgBonus;
    }
  }
  return total;
}

/**
 * 3-in-1 Gear Synthesis System:
 * 3 identical items merge to become 1 item of the next star/tier.
 */
export function canSynthesize3to1(
  templateId: string,
  inventory: GearInstance[]
): {
  canSynth: boolean;
  count: number;
  nextTemplate?: GearTemplate;
  matchingItems: GearInstance[];
} {
  const tpl = GEAR_TEMPLATES.find((g) => g.id === templateId);
  if (!tpl || !tpl.nextTemplateId) {
    return { canSynth: false, count: 0, matchingItems: [] };
  }
  const nextTpl = GEAR_TEMPLATES.find((g) => g.id === tpl.nextTemplateId);
  const matchingItems = inventory.filter((item) => item.templateId === templateId);
  return {
    canSynth: matchingItems.length >= 3 && Boolean(nextTpl),
    count: matchingItems.length,
    nextTemplate: nextTpl,
    matchingItems,
  };
}

export function synthesize3to1(
  templateId: string,
  inventory: GearInstance[],
  nextGid: number
): {
  success: boolean;
  nextInventory: GearInstance[];
  nextGid: number;
  createdItem?: GearInstance;
  targetTemplate?: GearTemplate;
} {
  const check = canSynthesize3to1(templateId, inventory);
  if (!check.canSynth || !check.nextTemplate) {
    return { success: false, nextInventory: inventory, nextGid };
  }

  let removed = 0;
  const nextInventory = inventory.filter((item) => {
    if (removed < 3 && item.templateId === templateId) {
      removed++;
      return false;
    }
    return true;
  });

  const createdItem = createGearFromTemplate(check.nextTemplate.id, nextGid, 1);
  nextInventory.unshift(createdItem);

  return {
    success: true,
    nextInventory,
    nextGid: nextGid + 1,
    createdItem,
    targetTemplate: check.nextTemplate,
  };
}

export function quickSynthesizeAll3to1(
  inventory: GearInstance[],
  startGid: number
): {
  nextInventory: GearInstance[];
  nextGid: number;
  synthesizedCount: number;
  createdItems: GearInstance[];
} {
  let curInv = [...inventory];
  let curGid = startGid;
  let synthesizedCount = 0;
  const createdItems: GearInstance[] = [];

  let changed = true;
  while (changed) {
    changed = false;
    const counts: Record<string, number> = {};
    for (const it of curInv) {
      counts[it.templateId] = (counts[it.templateId] || 0) + 1;
    }
    for (const [tplId, cnt] of Object.entries(counts)) {
      if (cnt >= 3) {
        const res = synthesize3to1(tplId, curInv, curGid);
        if (res.success && res.createdItem) {
          curInv = res.nextInventory;
          curGid = res.nextGid;
          synthesizedCount++;
          createdItems.push(res.createdItem);
          changed = true;
          break;
        }
      }
    }
  }

  return {
    nextInventory: curInv,
    nextGid: curGid,
    synthesizedCount,
    createdItems,
  };
}

export function createStarterEquippedGear(startGid: number): {
  byUid: Record<number, Partial<Record<GearSlot, GearInstance>>>;
  nextGid: number;
} {
  let gid = startGid;
  const make = (tplId: string, lv = 1) => createGearFromTemplate(tplId, gid++, lv);

  // Naruto, Sasuke, Kakashi, Madara equipped with 8-slot canonical gear
  const byUid: Record<number, Partial<Record<GearSlot, GearInstance>>> = {
    // Naruto (uid 1)
    1: {
      weapon: make('academy_kunai_1', 1),
      armor: make('academy_vest_1', 1),
      hat: make('academy_band_1', 1),
      shoes: make('academy_sandals_1', 1),
      amulet: make('paper_talisman_1', 1),
      necklace: make('genin_beads_1', 1),
      magatama1: make('magatama_burst_1', 1),
      magatama2: make('magatama_vitality_1', 1),
    },
    // Sasuke (uid 2)
    2: {
      weapon: make('genin_blade_1', 1),
      armor: make('academy_vest_2', 1),
      hat: make('leaf_band_2', 1),
      shoes: make('shinobi_sandals_2', 1),
      amulet: make('uzumaki_beads_1', 1),
      necklace: make('first_hokage_necklace_1', 1),
      magatama1: make('magatama_burst_1', 1),
      magatama2: make('magatama_vitality_1', 1),
    },
    // Kakashi (uid 3)
    3: {
      weapon: make('chunin_shuriken_1', 1),
      armor: make('leaf_flak_1', 1),
      hat: make('anbu_mask_1', 1),
      shoes: make('shadow_boots_1', 1),
      amulet: make('sage_jade_1', 1),
      necklace: make('sage_agate_1', 1),
      magatama1: make('magatama_burst_2', 1),
      magatama2: make('magatama_vitality_2', 1),
    },
    // Madara (uid 4)
    4: {
      weapon: make('jonin_kunai_1', 1),
      armor: make('jonin_armor_1', 1),
      hat: make('kage_hat_1', 1),
      shoes: make('raijin_sandals_1', 1),
      amulet: make('bijuu_seal_1', 1),
      necklace: make('rinnegan_pendant_1', 1),
      magatama1: make('magatama_burst_3', 1),
      magatama2: make('magatama_vitality_3', 1),
    },
  };
  return { byUid, nextGid: gid };
}

export const STARTER_GEAR_INVENTORY: GearInstance[] = [
  // 3 copies of 1-star Academy Kunai so player can immediately test 3-in-1 synthesis upgrade!
  createGearFromTemplate('academy_kunai_1', 101, 1),
  createGearFromTemplate('academy_kunai_1', 102, 1),
  createGearFromTemplate('academy_kunai_1', 103, 1),
  // Additional gear pieces to equip or forge
  createGearFromTemplate('academy_kunai_2', 104, 1),
  createGearFromTemplate('academy_vest_1', 105, 1),
  createGearFromTemplate('academy_vest_1', 106, 1),
  createGearFromTemplate('academy_band_1', 107, 1),
  createGearFromTemplate('academy_sandals_1', 108, 1),
  createGearFromTemplate('paper_talisman_1', 109, 1),
  createGearFromTemplate('genin_beads_1', 110, 1),
  createGearFromTemplate('magatama_burst_1', 111, 1),
  createGearFromTemplate('magatama_vitality_1', 112, 1),
];

/**
 * Stage / Training drop logic:
 * Weapons from screenshots drop from training stages and idle income!
 */
export function rollStageGearDrop(
  stage: number,
  nextGid: number,
  guaranteed = false
): GearInstance | null {
  const chance = guaranteed ? 1 : Math.min(0.95, 0.6 + stage * 0.03);
  if (Math.random() > chance) return null;

  // 70% chance to drop weapons from the new canonical weapon progression
  const isWeapon = Math.random() < 0.7;

  if (isWeapon) {
    let weaponId = 'academy_kunai_1';
    const roll = Math.random();
    if (stage >= 10) {
      const joninPool = ['jonin_kunai_1', 'jonin_kunai_2', 'jonin_kunai_3', 'jonin_kunai_4'];
      weaponId = joninPool[Math.floor(roll * joninPool.length)];
    } else if (stage >= 7) {
      const chuninPool = ['chunin_shuriken_1', 'chunin_shuriken_2', 'chunin_shuriken_3'];
      weaponId = chuninPool[Math.floor(roll * chuninPool.length)];
    } else if (stage >= 4) {
      const geninPool = ['genin_blade_1', 'genin_blade_2'];
      weaponId = geninPool[Math.floor(roll * geninPool.length)];
    } else {
      weaponId = roll < 0.65 ? 'academy_kunai_1' : 'academy_kunai_2';
    }
    return createGearFromTemplate(weaponId, nextGid, 1);
  }

  // Otherwise drop non-weapon gear pieces (Armor, Hat, Shoes, Amulet, Necklace, Magatama)
  const nonWeapons = GEAR_TEMPLATES.filter((g) => g.slot !== 'weapon');
  const picked = nonWeapons[Math.floor(Math.random() * nonWeapons.length)] || nonWeapons[0];
  return createGearFromTemplate(picked.id, nextGid, 1);
}

export function getHeroGearRating(item: GearInstance): number {
  return calcGearItemStats(item).cp;
}

export function hasBetterGearAvailable(ninja: NinjaInstance, inventory: GearInstance[]): boolean {
  for (const slot of GEAR_SLOTS_ORDER) {
    const cur = ninja.equippedGear?.[slot];
    const curCp = cur ? getHeroGearRating(cur) : 0;
    const bestInv = inventory
      .filter((g) => g.slot === slot)
      .sort((a, b) => getHeroGearRating(b) - getHeroGearRating(a))[0];
    if (bestInv && getHeroGearRating(bestInv) > curCp) return true;
  }
  return false;
}
