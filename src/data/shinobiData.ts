import { AnimalSummon, FactionType, GameState, GearInstance, GearSlot, NinjaInstance, NinjaTemplate, TailedBeast } from '../types/game';
import {
  GEAR_TEMPLATES,
  GEAR_SLOTS_ORDER,
  GEAR_SLOT_META,
  GEAR_QUALITY_STYLE,
  STARTER_GEAR_INVENTORY,
  calcEquippedGearBonus,
  calcGearItemStats,
  calcGearUpgradeCost,
  canSynthesize3to1,
  createGearFromTemplate,
  createStarterEquippedGear,
  hasBetterGearAvailable,
  quickSynthesizeAll3to1,
  rollStageGearDrop,
  synthesize3to1,
} from './equipment';
import {
  AVATAR_IMAGES,
  DEFAULT_NINJA_SHARDS,
  HERO_MODEL_IMAGES,
  NON_PAID_GUILD_BOSS_IDS,
  SPRITE_MODEL_IMAGES,
  TEMPLATES,
} from './heroes';
import { CAMPAIGN_STAGES, CLAN_WAR_RIVALS, getStageConfig } from './stages';

export {
  AVATAR_IMAGES,
  CAMPAIGN_STAGES,
  CLAN_WAR_RIVALS,
  DEFAULT_NINJA_SHARDS,
  GEAR_QUALITY_STYLE,
  GEAR_SLOTS_ORDER,
  GEAR_SLOT_META,
  GEAR_TEMPLATES,
  HERO_MODEL_IMAGES,
  NON_PAID_GUILD_BOSS_IDS,
  SPRITE_MODEL_IMAGES,
  STARTER_GEAR_INVENTORY,
  TEMPLATES,
  calcEquippedGearBonus,
  calcGearItemStats,
  calcGearUpgradeCost,
  canSynthesize3to1,
  createGearFromTemplate,
  createStarterEquippedGear,
  getStageConfig,
  hasBetterGearAvailable,
  quickSynthesizeAll3to1,
  rollStageGearDrop,
  synthesize3to1,
};

export const APP_ICON_URL = '/assets/aistudio/IMG_8942_a98eda7e.jpeg';
export const KONOHA_BG_URL = '/src/assets/images/konoha_village_panorama_1796124144828.jpg';
export const TITLE_BG_URL = '/src/assets/images/title_shinobi_splash_1796124855631.jpg';
export const LOADING_SPLASH_URL = '/src/assets/images/loading_squad_splash_1796129737498.jpg';
export const BATTLE_BG_URL = '/src/assets/images/battle_dojo_backdrop_1796124145279.jpg';
export const ALTAR_BG_URL = '/src/assets/images/ninja_altar_backdrop_1796124145525.jpg';
export const EMBLEM_ICON_URL = '/src/assets/images/shinobi_emblem_badge_1796124146339.jpg';

export const BEAST_IMAGES: Record<string, string> = {
  kurama: '/src/assets/images/beast_kurama_1796127775682.jpg',
  shukaku: '/src/assets/images/beast_shukaku_1796127775971.jpg',
  songoku: '/src/assets/images/beast_songoku_1796127776858.jpg',
  saiken: '/src/assets/images/beast_saiken_1796127776896.jpg',
  gyuki: '/src/assets/images/beast_gyuki_1796127777260.jpg',
};

export const SUMMON_IMAGES: Record<string, string> = {
  shark: '/src/assets/images/summon_shark_1796127832525.jpg',
  gamabunta: '/src/assets/images/summon_gamabunta_1796127833007.jpg',
  clam: '/src/assets/images/summon_clam_1796127833014.jpg',
  katsuyu: '/src/assets/images/summon_katsuyu_1796127832529.jpg',
  gamakichi: '/src/assets/images/summon_gamakichi_1796127833899.jpg',
};

export const FACTIONS: Record<FactionType, { color: string; icon: string; badge: string }> = {
  Union: { color: '#e04f3e', icon: '🔴', badge: 'bg-red-600/30 border-red-400 text-red-200' },
  Shippu: { color: '#38b249', icon: '🟢', badge: 'bg-emerald-600/30 border-emerald-400 text-emerald-200' },
  Rogue: { color: '#2f80ed', icon: '🔵', badge: 'bg-blue-600/30 border-blue-400 text-blue-200' },
  Kage: { color: '#f7c948', icon: '🟡', badge: 'bg-amber-600/30 border-amber-400 text-amber-200' },
  Awakened: { color: '#9b51e0', icon: '🟣', badge: 'bg-purple-600/30 border-purple-400 text-purple-200' },
  Super: { color: '#ff9f1c', icon: '🟠', badge: 'bg-orange-600/30 border-orange-400 text-orange-200' },
};

export const FORMATIONS = [
  { id: 'Dragon Formation', desc: 'Balanced ATK & HP bonus for front/back rows.' },
  { id: 'Rosefinch Formation', desc: 'Boosts Ninjutsu & Crit Rate (+12%).' },
  { id: 'Tiger Formation', desc: 'Boosts Taijutsu & Front Row ATK (+15%).' },
  { id: 'Turtle Formation', desc: 'Boosts DEF & Damage Reduction (+14%).' },
  { id: 'Storm Formation', desc: 'Increases Squad SPD (+60) & Dodge.' },
  { id: 'Kylin Formation', desc: 'Boosts Control Hit & True DMG.' },
];

export const ANIMAL_SUMMONS: AnimalSummon[] = [
  {
    id: 'shark',
    name: 'Shark',
    icon: '🦈',
    stars: 3,
    spd: 21,
    hp: 9789,
    def: 51,
    atk: 2646,
    skillDesc: 'Grants [Water Release Ward] for 3 allies with highest ATK. DEF +15%, Crit RES +7%.',
  },
  {
    id: 'gamabunta',
    name: 'Gamabunta',
    icon: '🐸',
    stars: 4,
    spd: 97,
    hp: 38591,
    def: 211,
    atk: 10396,
    skillDesc: 'Deals Taijutsu DMG equal to 442% of Summoning Array ATK + 4.5% target HP to lowest HP enemy.',
  },
  {
    id: 'clam',
    name: 'Giant Clam',
    icon: '🐚',
    stars: 4,
    spd: 65,
    hp: 29400,
    def: 185,
    atk: 8200,
    skillDesc: 'Casts Mirage Mist across ally formation, increasing Dodge +16% for 2 turns.',
  },
  {
    id: 'katsuyu',
    name: 'Katsuyu',
    icon: '🐌',
    stars: 4,
    spd: 72,
    hp: 34200,
    def: 195,
    atk: 9100,
    skillDesc: 'Sprays Healing Acid to restore 180% Array ATK HP to all allies and cleanse 1 debuff.',
  },
  {
    id: 'gamakichi',
    name: 'Gamakichi',
    icon: '🟠',
    stars: 4,
    spd: 97,
    hp: 38591,
    def: 211,
    atk: 10396,
    skillDesc: 'Deals Taijutsu DMG equal to 442% Array ATK + restores HP equal to 100% of damage.',
  },
];

// Hero TEMPLATES loaded & re-exported cleanly from ./heroes.ts
export const TAILED_BEASTS: TailedBeast[] = [
  { id: 'kurama', name: 'Nine-Tails Kurama', art: '🦊', plus: 19, hp: 115655, atk: 13304, potentialLv: 41, skill: 'Tailed Beast Ball+9: Deals 34902 True DMG to 3 random enemies and has a 26% chance to [Stun] up to 2 enemies for 2 turns (stun ignores CC RES).' },
  { id: 'shukaku', name: 'One-Tail Shukaku', art: '🦝', plus: 12, hp: 64200, atk: 8100, potentialLv: 24, skill: 'Wind Sand Bullet: Deals 22000 True DMG to 3 enemies + SPD Down.' },
  { id: 'songoku', name: 'Four-Tails Son Goku', art: '🦍', plus: 10, hp: 58000, atk: 7900, potentialLv: 20, skill: 'Lava Release: Burns 3 random enemies for 2 turns.' },
  { id: 'saiken', name: 'Six-Tails Saiken', art: '🫧', plus: 19, hp: 92000, atk: 10800, potentialLv: 30, skill: 'Corrosive Mist: Deals 31100 True DMG to 3 random enemies and lowers DEF 18%.' },
  { id: 'gyuki', name: 'Eight-Tails Gyuki', art: '🐙', plus: 19, hp: 98000, atk: 11200, potentialLv: 35, skill: 'Ink Vortex: Deals 32955 True DMG to 3 random enemies and inflicts [Blind].' },
];

export const VIP_DATA: Record<number, { req: number; perks: string[]; pack: string }> = {
  0: { req: 0, perks: ['Arena Purchase Attempt: 3', 'Quick Training Attempt: 3', 'Road to Ninja Purchase Attempt: 3', 'Mystic Merchant Refresh Attempt: 100'], pack: '238 Gems' },
  1: { req: 60, perks: ['Unlock 2x battle speed in advance', 'Character Idle EXP +10%', 'Copper Coin Idle Income +10%', 'Chakra Idle Income +10%'], pack: '888 Gems' },
  2: { req: 300, perks: ['80% off Kinjutsu Ninja Scrolls in Item Shop', 'Unlock Lucky House draw x15', 'Character Idle EXP +15%', 'Ninja Bag Slot +60'], pack: '2880 Gems' },
  3: { req: 1000, perks: ['Unlock Ninja Point Recruit', 'Character Idle EXP +20%', 'Max Offline Idle Length +4h', 'Golden Touch Extra Copper +40%', 'Ninja Bag Slot +90'], pack: '4288 Gems' },
  4: { req: 2000, perks: ['Activate exclusive avatar frame', 'Character Idle EXP +30%', 'Max Offline Idle Length +5h', 'Golden Touch +60%', 'Ninja Bag Slot +120'], pack: '8888 Gems' },
  5: { req: 5000, perks: ['Activate exclusive avatar frame', 'Unlock Kinjutsu Talisman Recruit', 'Idle EXP/Copper/Chakra +40%', 'Max Offline +6h', 'Bag Slot +150 · Daily Dungeon +3'], pack: '10880 Gems' },
  6: { req: 10000, perks: ['Idle EXP/Copper/Chakra +50%', 'Max Offline +8h', 'Bag Slot +180 · Daily Dungeon +3'], pack: '15880 Gems' },
  7: { req: 15000, perks: ['Activate exclusive avatar', 'Idle EXP/Copper/Chakra +60%', 'Max Offline +10h', 'Bag Slot +210 · Daily Dungeon +4'], pack: '4188 Gems' },
  8: { req: 20000, perks: ['Idle EXP/Copper/Chakra +70%', 'Max Offline +12h', 'Golden Touch +140%', 'Bag Slot +240 · Daily Dungeon +4'], pack: '4688 Gems' },
  9: { req: 30000, perks: ['Idle EXP/Copper/Chakra +80%', 'Max Offline +14h', 'Golden Touch +160%', 'Bag Slot +270 · Daily Dungeon +5'], pack: '4888 Gems' },
  10: { req: 50000, perks: ['Activate exclusive avatar frame', 'Idle EXP/Copper/Chakra +90%', 'Max Offline +16h', 'Bag Slot +300 · Daily Dungeon +5'], pack: '6888 Gems' },
};

// Shards loaded from ./heroes.ts

export const DEFAULT_STATE: GameState = {
  server: 'S1 · Konoha',
  lang: 'uk',
  player: {
    name: 'Kasper',
    level: 1,
    exp: 0,
    maxExp: 1000,
    vip: 0,
    gold: 180000,
    gems: 1800,
    scrolls: 25,
    friendHearts: 600,
    basicScrolls: 20,
    kinjutsuScrolls: 3,
    kinjutsuPts: 150,
    kinjutsuEmblems: 5,
    wishCoins: 5,
    soulCoins: 1500,
    pointCoins: 1200,
    skillCoins: 4800,
    skillEssence: 13005,
    pills: 350,
    forgeStones: 28,
    reincarnationScrolls: 2,
    summonOrbs: 35,
    stage: 1,
    pity: 0,
    floorRoad: 1,
    floorPaths: 1,
    attempts: 2,
    kageRank: 'Genin III',
  },
  ninjas: (() => {
    const { byUid } = createStarterEquippedGear(1);
    return [
      {
        uid: 1,
        tid: 'naruto',
        level: 10,
        stars: 5,
        adv: 2,
        gearLevel: 1,
        equippedGear: byUid[1],
        talents: ['Senior Lethal', 'Senior Rampage'],
        skillLevels: [1, 1, 1, 1],
        astrolabeLv: 1,
        secretSkill: 'Tough Will',
      },
      {
        uid: 2,
        tid: 'sasuke',
        level: 10,
        stars: 5,
        adv: 2,
        gearLevel: 1,
        equippedGear: byUid[2],
        talents: ['Senior Lethal', 'Senior Armor Pen'],
        skillLevels: [2, 2, 2, 2],
        astrolabeLv: 2,
        secretSkill: 'Tough Will',
      },
      {
        uid: 3,
        tid: 'kakashi',
        level: 10,
        stars: 5,
        adv: 2,
        gearLevel: 1,
        equippedGear: byUid[3],
        talents: ['Senior Rampage', 'Senior Swift'],
        skillLevels: [2, 2, 2, 2],
        astrolabeLv: 2,
        secretSkill: 'Stunned Soul',
      },
      {
        uid: 4,
        tid: 'madara',
        level: 15,
        stars: 10,
        adv: 3,
        gearLevel: 1,
        equippedGear: byUid[4],
        talents: ['Senior Rampage', 'Senior Lethal'],
        skillLevels: [4, 5, 4, 5],
        astrolabeLv: 3,
        secretSkill: 'Tough Will',
      },
    ];
  })(),
  lineup: {
    mode: 'Main Story',
    formation: 'Dragon Formation',
    beast: 'kurama',
    slots: [null, 4, null, 2, null, 3, 1, null, null],
  },
  ninjaShards: DEFAULT_NINJA_SHARDS,
  souls: { Rogue: 3, Union: 4, Shippu: 6, Kage: 2, Awakened: 1, Super: 1 },
  summonArray: ['shark', 'gamabunta', 'clam', 'katsuyu'],
  summonSupportLv: 12,
  summonPoints: 4,
  activeBeast: 'kurama',
  beastPlus: { kurama: 1, shukaku: 1, songoku: 1, saiken: 1, gyuki: 1 },
  beastTransmog: 'Nine-Tails Kurama',
  guild: {
    name: 'Leaf Vanguard',
    leader: 'Shisui007',
    level: 1,
    exp: 180,
    maxExp: 1000,
    members: 12,
    maxMembers: 22,
    announcement: 'Lv.1+ Guild Boss open daily! Defend Konoha in Clan Wars!',
    donatePts: 0,
    skillLevel: 1,
    bossLv: 1,
    selectedBossTid: 'madara',
    warPoints: 240,
  },
  bag: [
    { id: 'opt_3', name: 'Starter Supply Chest', cat: 'item', icon: '🎁', qty: 2, use: true, desc: 'Open for +250K Copper Coins.' },
    { id: 'opt_8', name: 'Ninja Recruit Crate', cat: 'item', icon: '🎁', qty: 2, use: true, desc: 'Open for +300 Gems & +5 Adv. Scrolls.' },
    { id: 'adv_scroll', name: 'Adv. Ninja Scroll', cat: 'summons', icon: '📜', qty: 5, use: true, desc: 'Grants +10 Advanced Recruit Scrolls.' },
    { id: 'kin_scroll', name: 'Kinjutsu Scroll', cat: 'summons', icon: '🔮', qty: 2, use: true, desc: 'Grants +5 Kinjutsu Scrolls.' },
    { id: 'reinc_scr', name: 'Reincarnation Scripture', cat: 'item', icon: '🪙', qty: 4, use: false, desc: 'Used in Ninja Altar for Roll Back and Reincarnation.' },
    { id: 'wish_coin', name: 'Wish Coin', cat: 'item', icon: '🏅', qty: 5, use: true, desc: 'Use in Lucky House or redeem for +300 Gems.' },
    { id: 'mag_core', name: 'Magatama Essence', cat: 'special', icon: '🔥', qty: 60, use: false, desc: 'Used for Star-Up and Talent Level Up.' },
    { id: 'shard_5', name: '5★ Ninja Shard', cat: 'shard', icon: '🧩', qty: 50, use: true, desc: 'Combine 50 Shards to summon a random 5★ Ninja.' },
    { id: 'kage_kunai', name: 'Jonin Kunai', cat: 'gear', icon: '🗡️', qty: 2, use: true, desc: 'Upgrades squad weapon power (+15K CP).' },
    { id: 'sage_ring', name: 'Ascension Vial', cat: 'acc', icon: '🟣', qty: 2, use: true, desc: 'Grants +800 Ascension Pills.' },
  ],
  gearInventory: STARTER_GEAR_INVENTORY,
  nextGearId: 200,
  quests: [
    { id: 1, title: 'Patrol Konoha Gates', stars: 3, reward: '40 Pills + 120 Gems', gems: 120, cost: 500, done: false },
    { id: 2, title: 'Secret of Senjutsu', stars: 4, reward: '3 Scrolls + 120 Gems', gems: 120, cost: 800, done: false },
    { id: 3, title: 'Hunt Down Rogue Ninjas', stars: 5, reward: '150 Gems', gems: 150, cost: 1000, done: false },
    { id: 4, title: 'Escort Village Caravan', stars: 3, reward: '100K Copper + 120 Gems', gems: 120, cost: 500, done: false },
  ],
  chat: [
    { channel: 'World', user: 'Shisui007', level: 84, serverTag: 'S1', msg: 'Tips for new Genin: claim Free 10,000 Draws and clear Stage 1 first!' },
    { channel: 'World', user: 'SakuraHeal', level: 42, serverTag: 'S1', msg: 'Just unlocked Gamabunta summon in Ninja -> Summons!', reportTitle: 'Stage 12 Boss · Victory' },
    { channel: 'Cross', user: 'RaikageX', level: 112, serverTag: 'S147', msg: 'Cross-Server Clan War matchmaking starts tonight!', reportTitle: 'Clan War · Leaf vs Cloud' },
    { channel: 'Local', user: 'KonohaGuide', level: 15, serverTag: 'Local', msg: 'Check Daily Sale in Shop for a free daily Ninja Upgrade bundle.' },
    { channel: 'Guild', user: 'Shisui007', level: 84, serverTag: 'Guild', msg: 'Welcome to Leaf Vanguard! Start Guild Boss from Lv.1 and donate daily.' },
    { channel: 'Private', user: 'KakashiSensei', level: 60, serverTag: 'PM', msg: 'Remember to open Buff Overview during battle to inspect Bleed & Crit buffs.' },
    { channel: 'System', user: 'System', serverTag: 'SYS', msg: 'Welcome to Server 1 Konoha! Your shinobi journey begins at Level 1.' },
  ],
  seekingRecords: [
    'Shisui007 got 3-star Kage Blade',
    'SakuraHeal got 5-star Naruto Shard',
  ],
  idleGold: 24500,
  idlePills: 18,
  idleExp: 650,
  questRallyProgress: 400,
  luckyLuck: 120,
  luckySuper: false,
  wheelAngle: 0,
  nextUid: 20,
  workshopPower: 0,
  tutorialStep: 0,
  tutorialDone: false,
  dailyActivity: 25,
  dailyClaimedChests: [],
  dailyDoneQuests: [],
  dailySaleClaimed: false,
  claimed10kDraws: [],
  skillShopBought: [],
  skillShopFreeRefresh: 3,
  skillShopPaidRefresh: 0,
  skillShopRotation: 0,
};

export function calcNinjaCP(
  tpl: NinjaTemplate,
  level: number,
  stars: number,
  adv = 1,
  gearLevel = 1,
  astrolabeLv = 1,
  skillLevels?: number[],
  talents?: string[],
  equippedGear?: Partial<Record<GearSlot, GearInstance>>,
  skillBonusLevels?: number[],
  ultimateAwakened?: boolean
): number {
  const mult = Math.max(0.16, level / 255) * (1 + Math.max(0, stars - 5) * 0.1) * (1 + gearLevel * 0.02);
  const eq = calcEquippedGearBonus(equippedGear);
  const curHp = Math.round(tpl.hp * mult) + eq.hp;
  const curAtk = Math.round(tpl.atk * mult) + eq.atk;
  const curDef = Math.round(tpl.def * mult) + eq.def;
  const curSpd = Math.round(tpl.spd + astrolabeLv * 3) + eq.spd;
  const skillSum = skillLevels ? skillLevels.reduce((s, lv) => s + lv, 0) : 4;
  const bonusSkillSum = skillBonusLevels ? skillBonusLevels.reduce((s, lv) => s + lv, 0) : 0;
  const talentCount = talents ? talents.length : 0;
  const statPower = curHp * 0.44 + curAtk * 1.655 + curDef * 4.2 + curSpd * 3.1;
  const extra =
    adv * 2400 +
    gearLevel * 1000 +
    astrolabeLv * 1055 +
    Math.max(0, skillSum - 4) * 3200 +
    bonusSkillSum * 4200 +
    (ultimateAwakened ? 28000 : 0) +
    talentCount * 4500;
  return Math.max(4500, Math.round(statPower + extra));
}

export function calcNinjaCombatStats(tpl: NinjaTemplate, ninja: NinjaInstance) {
  const mult = Math.max(0.16, ninja.level / 255) * (1 + Math.max(0, ninja.stars - 5) * 0.1) * (1 + (ninja.gearLevel || 1) * 0.02);
  const eq = calcEquippedGearBonus(ninja.equippedGear);
  return {
    atk: Math.round(tpl.atk * mult) + eq.atk,
    hp: Math.round(tpl.hp * mult) + eq.hp,
    def: Math.round(tpl.def * mult) + eq.def,
    spd: Math.round(tpl.spd + (ninja.astrolabeLv || 1) * 3) + eq.spd,
    eq,
  };
}

export function calcTemplateStatsAtLevel(
  tpl: NinjaTemplate,
  targetLevel: number,
  targetStars?: number,
  gearLevel = 1
) {
  const stars = targetStars ?? (targetLevel >= 255 ? Math.max(10, tpl.stars) : targetLevel >= 175 ? Math.max(9, tpl.stars) : tpl.stars);
  const mult = Math.max(0.18, targetLevel / 255);
  const starScale = 1 + Math.max(0, stars - 5) * 0.12;
  const gearScale = 1 + gearLevel * 0.04;
  return {
    stars,
    hp: Math.round(tpl.hp * mult * starScale * gearScale),
    atk: Math.round(tpl.atk * mult * starScale * gearScale),
    def: Math.round(tpl.def * mult * starScale),
    spd: Math.round(tpl.spd + Math.max(0, stars - 5) * 28 + Math.floor(targetLevel * 0.65)),
    cp: calcNinjaCP(tpl, targetLevel, stars, Math.max(1, Math.floor(targetLevel / 40)), gearLevel, Math.min(15, Math.max(1, Math.floor(targetLevel / 20)))),
  };
}

export interface LibraryEquipmentItem {
  id: string;
  name: string;
  slot: 'Weapon' | 'Armor' | 'Hat' | 'Shoes' | 'Accessory';
  rarity: string;
  icon: string;
  baseAtk: number;
  baseHp: number;
  baseDef: number;
  baseSpd: number;
  perk: string;
}

export const LIBRARY_ITEMS: LibraryEquipmentItem[] = [
  { id: 'eq_crimson_kunai', name: 'Crimson Kage Kunai', slot: 'Weapon', rarity: 'Red 5★', icon: '🗡️', baseAtk: 4200, baseHp: 18000, baseDef: 180, baseSpd: 18, perk: 'Crit Rate +8%, Armor Pen +10%' },
  { id: 'eq_samehada', name: 'Samehada Greatsword', slot: 'Weapon', rarity: 'Red 6★', icon: '⚔️', baseAtk: 5100, baseHp: 24000, baseDef: 240, baseSpd: 12, perk: 'Lifesteal +12% on Basic & Active Skills' },
  { id: 'eq_raijin_kunai', name: 'Flying Raijin Kunai', slot: 'Weapon', rarity: 'Mythic 6★', icon: '⚡', baseAtk: 4850, baseHp: 20500, baseDef: 190, baseSpd: 45, perk: 'SPD +45 & First-Turn Crit DMG +18%' },
  { id: 'eq_kage_vest', name: 'Hokage Battle Vest', slot: 'Armor', rarity: 'Red 5★', icon: '🦺', baseAtk: 1100, baseHp: 46000, baseDef: 620, baseSpd: 10, perk: 'DMG Reduction +10%' },
  { id: 'eq_uchiha_plate', name: 'Uchiha Clan Armor', slot: 'Armor', rarity: 'Red 6★', icon: '🛡️', baseAtk: 1650, baseHp: 58000, baseDef: 780, baseSpd: 14, perk: 'Reflects 15% Taijutsu DMG taken' },
  { id: 'eq_hokage_hat', name: 'Five Kage Hat', slot: 'Hat', rarity: 'Red 5★', icon: '🎩', baseAtk: 1400, baseHp: 39000, baseDef: 510, baseSpd: 16, perk: 'Control RES +14%' },
  { id: 'eq_anbu_mask', name: 'Anbu Porcelain Mask', slot: 'Hat', rarity: 'Orange 4★', icon: '🎭', baseAtk: 2100, baseHp: 29000, baseDef: 360, baseSpd: 26, perk: 'Crit Rate +9%, Dodge +6%' },
  { id: 'eq_raijin_sandals', name: 'Raijin Swift Sandals', slot: 'Shoes', rarity: 'Red 5★', icon: '👢', baseAtk: 1800, baseHp: 31000, baseDef: 340, baseSpd: 52, perk: 'Squad Opening SPD +52' },
  { id: 'acc_exq_ring', name: 'Exquisite Uzumaki Ring', slot: 'Accessory', rarity: 'Purple 6★', icon: '💍', baseAtk: 3400, baseHp: 42000, baseDef: 380, baseSpd: 24, perk: 'Healing & Shield Power +15%' },
  { id: 'acc_exq_jade', name: 'Exquisite Sage Jade', slot: 'Accessory', rarity: 'Mythic 6★', icon: '🟢', baseAtk: 3900, baseHp: 52000, baseDef: 490, baseSpd: 30, perk: 'True DMG +12% & Crit RES +12%' },
  { id: 'acc_bijuu_seal', name: 'Nine-Tails Magatama Seal', slot: 'Accessory', rarity: 'Mythic 6★', icon: '🔮', baseAtk: 4600, baseHp: 64000, baseDef: 540, baseSpd: 36, perk: 'Start Combat with +25% Chakra Bar' },
];

export function calcLibraryItemStats(item: LibraryEquipmentItem, level: number) {
  const scale = 1 + (level - 1) * 0.085;
  const atk = Math.round(item.baseAtk * scale);
  const hp = Math.round(item.baseHp * scale);
  const def = Math.round(item.baseDef * scale);
  const spd = Math.round(item.baseSpd + Math.floor(level * 0.35));
  const cp = Math.round(atk * 1.45 + hp * 0.14 + def * 3.2 + spd * 18);
  return { atk, hp, def, spd, cp };
}

export function fmtNum(n: number): string {
  if (n >= 1e6) return (n / 1e6).toFixed(2) + 'm';
  if (n >= 1e4) return (n / 1e3).toFixed(1) + 'K';
  return Math.floor(n).toLocaleString('en-US');
}

export function calcCP(state: GameState): number {
  let cp = state.player.vip * 120000 + state.player.level * 5000 + (state.workshopPower || 0);
  state.ninjas.forEach((n) => {
    const t = TEMPLATES.find((x) => x.id === n.tid);
    if (t) {
      cp += calcNinjaCP(
        t,
        n.level,
        n.stars,
        n.adv,
        n.gearLevel || 1,
        n.astrolabeLv || 1,
        n.skillLevels,
        n.talents,
        n.equippedGear,
        n.skillBonusLevels,
        n.ultimateAwakened
      );
    }
  });
  return cp;
}

export function getFactionAdvantage(attacker: FactionType, defender: FactionType): number {
  if (
    (attacker === 'Shippu' && defender === 'Union') ||
    (attacker === 'Union' && defender === 'Rogue') ||
    (attacker === 'Rogue' && defender === 'Kage') ||
    (attacker === 'Kage' && defender === 'Shippu') ||
    (attacker === 'Awakened' && defender === 'Super') ||
    (attacker === 'Super' && defender === 'Awakened')
  ) {
    return 1.25;
  }
  return 1.0;
}

export type TalentRoleCategory = 'DPS' | 'Healer' | 'CC' | 'Tank';

export interface SeniorTalentDef {
  name: string;
  roles: TalentRoleCategory[];
  desc: string;
}

export const SENIOR_TALENTS: SeniorTalentDef[] = [
  { name: 'Senior M.Combo', roles: ['DPS', 'CC'], desc: 'M.Attack has a 40% chance to trigger combo and launch again with 50% DMG, CC Rate, and Healing.' },
  { name: 'Senior P.Combo', roles: ['DPS', 'CC'], desc: 'P.Attack has a 40% chance to trigger combo and launch again with 50% DMG and CC Rate.' },
  { name: 'Senior Bloodlust', roles: ['DPS'], desc: 'Restores HP equal to 30% of Taijutsu (Physical) DMG dealt.' },
  { name: 'Senior M.Absorb', roles: ['DPS'], desc: 'Restores self HP equal to 20% of M.DMG dealt when casting M.DMG skills.' },
  { name: 'Senior P.Soul', roles: ['DPS'], desc: 'Taijutsu (Physical) DMG +15%, ATK +300.' },
  { name: 'Senior M.Soul', roles: ['DPS'], desc: 'Mage (Ninjutsu) DMG +15%, ATK +300.' },
  { name: 'Senior Armor Pen', roles: ['DPS'], desc: "DMG ignores 20% of the target's DEF." },
  { name: 'Senior Rampage', roles: ['DPS'], desc: 'Crit Rate +12%.' },
  { name: 'Senior Lethal', roles: ['DPS'], desc: 'Crit DMG +20%.' },
  { name: 'Senior Swift', roles: ['Healer', 'CC'], desc: 'SPD +15% + 30.' },
  { name: 'Senior Mercy', roles: ['Healer'], desc: 'Healing and healing received +12%.' },
  { name: 'Senior Serenity', roles: ['Healer'], desc: '60% chance to remove all debuffs on a random ally when casting healing/reviving skills.' },
  { name: 'Senior Purification', roles: ['Healer', 'Tank'], desc: 'Start of turn: 60% chance to remove all self debuffs.' },
  { name: 'Senior Rejuvenation', roles: ['Healer', 'Tank'], desc: 'Restores 6% Max HP at start of turn.' },
  { name: 'Senior Despair', roles: ['Healer', 'Tank'], desc: 'DMG taken from Rampage / P.Combo / M.Combo reduced by 30%.' },
  { name: 'Senior Control', roles: ['CC'], desc: 'CC Rate +11%, Crit Rate -10%.' },
  { name: 'Senior Taunt', roles: ['Tank'], desc: '12% chance on attack to force normal attack on bearer for 1 turn.' },
  { name: 'Senior Reflection', roles: ['Tank'], desc: 'When attacked, 40% chance to reflect 40% DMG taken.' },
  { name: 'Senior Safeguard', roles: ['Tank'], desc: 'Start of battle: spend 15% HP to shield all allies for 2 turns (undispellable).' },
];

export const STAR_UP_COPY_COSTS: { stars: number; normalCopies: number; superCopies: number }[] = [
  { stars: 9, normalCopies: 3, superCopies: 5 },
  { stars: 10, normalCopies: 5, superCopies: 7 },
  { stars: 11, normalCopies: 7, superCopies: 9 },
  { stars: 12, normalCopies: 9, superCopies: 11 },
  { stars: 13, normalCopies: 11, superCopies: 13 },
  { stars: 14, normalCopies: 16, superCopies: 19 },
];

// Guild Boss IDs & Clan War Rivals imported from ./heroes and ./stages

export interface TutorialStepDef {
  title: string;
  subtitle: string;
  body: string;
  resourceTip: string;
  rewardText: string;
  targetScreen?: 'konoha' | 'recruit' | 'lineup' | 'challenge' | 'guild' | 'shop';
}

export const TUTORIAL_STEPS: TutorialStepDef[] = [
  {
    title: 'Welcome to Konoha (Lv.1 Start)',
    subtitle: 'Step 1 of 4 · Village Basics',
    body: 'You start your Shinobi journey at Level 1 with a 5-hero starter squad. Drag the Konoha village map left and right to access Recruit, Shop, Workshop, Altar, and Arena.',
    resourceTip: 'Tap "10k Draws" or "Daily" on Konoha to grab milestone Scrolls, Copper, and Gems.',
    rewardText: '+50,000 Copper & +200 Gems',
    targetScreen: 'konoha',
  },
  {
    title: 'Summon & Build Your 3×3 Lineup',
    subtitle: 'Step 2 of 4 · Squad & Formations',
    body: 'Visit "Recruit Ninja" to pull 5★ Shinobi with Scrolls. Then open "Ninja -> Lineup" to place Tanks in Front, DPS in Middle, and Healers in Back, plus your Animal Summons & Tailed Beast.',
    resourceTip: 'Earn free Scrolls from Stage clears, Daily Activity chests, and Bag crates.',
    rewardText: '+5 Adv. Scrolls & +100 Pills',
    targetScreen: 'lineup',
  },
  {
    title: 'Battle Mechanics: Crits, Buffs & Beasts',
    subtitle: 'Step 3 of 4 · Active Combat',
    body: 'Fight in Stage Challenge, Road to Ninja, or Arena! Switch speed between X1 / X2 / X3, watch red Crit damage & emerald Heal numbers, and tap "Buff Overview" anytime to inspect Bleed, Shield, and ATK buffs.',
    resourceTip: 'When a ninja hits 100% Chakra or Kurama reaches 100%, tap them to unleash Ultimates!',
    rewardText: '+300 Gems & +500 Account EXP',
    targetScreen: 'challenge',
  },
  {
    title: 'Farming Resources, Guild Bosses & Clan Wars',
    subtitle: 'Step 4 of 4 · Daily Progression',
    body: 'Collect Idle Income & Quick Combat in "Challenge", claim the free pack in "Shop -> Daily Sale", and enter "Guild" to fight selectable Lv.1+ canon Bosses and Clan Wars with your guildmates.',
    resourceTip: 'Higher Guild Boss levels and Trial floors unlock huge Copper, Pills, and Gem payouts!',
    rewardText: '+5 Wish Coins & +100K Copper',
    targetScreen: 'guild',
  },
];

export interface PersonalTitleDef {
  id: string;
  name: string;
  hpBonus: string;
  atkBonus: string;
  source: string;
  color: string;
  unlocked: boolean;
}

export const PERSONAL_TITLES: PersonalTitleDef[] = [
  { id: 'red_warmth', name: 'Red-Haired Warmth', hpBonus: '+2%', atkBonus: '+2%', source: 'Obtained from Operation Events', color: 'from-red-600 to-orange-500', unlocked: true },
  { id: 'special_jonin', name: 'Special Jonin', hpBonus: '+1%', atkBonus: '+1%', source: 'Claim Special Jonin Title in Title Contest', color: 'from-amber-600 to-yellow-500', unlocked: true },
  { id: 'gold_challenger', name: 'Gold Challenger', hpBonus: '+1200', atkBonus: '+250', source: 'Challenger Match No.1', color: 'from-amber-700 to-stone-700', unlocked: false },
  { id: 'god_shinobi', name: 'God of Shinobi', hpBonus: '+4%', atkBonus: '+4%', source: 'Cross-Server Kage Top 3', color: 'from-purple-600 to-amber-500', unlocked: true },
];

export interface ExquisiteAccessoryDef {
  slot: 'Bracelet' | 'Eardrop' | 'Ring' | 'Necklace';
  name: string;
  rating: number;
  baseAttr: string;
  randomAttrs: string[];
  setEffect: string;
  icon: string;
}

export const EXQUISITE_ACCESSORIES: ExquisiteAccessoryDef[] = [
  {
    slot: 'Bracelet',
    name: '2-star Speed Bracelet',
    rating: 1050,
    baseAttr: 'HP: 5,649',
    randomAttrs: ['HP: 2,235', 'ATK: 202'],
    setEffect: 'Speed Set: 2-star Set(2) SPD +3% · 2-star Set(4) SPD +4%',
    icon: '⌚',
  },
  {
    slot: 'Eardrop',
    name: '3-star Speed Eardrop',
    rating: 1420,
    baseAttr: 'ATK: 486',
    randomAttrs: ['SPD: +38', 'Crit Rate: +1.8%'],
    setEffect: 'Speed Set: 3-star Set(2) SPD +4% · 3-star Set(4) SPD +6%',
    icon: '💎',
  },
  {
    slot: 'Ring',
    name: '3-star Speed Ring',
    rating: 1380,
    baseAttr: 'ATK: 512',
    randomAttrs: ['HP: 14,200', 'Crit DMG: +3.5%'],
    setEffect: 'Speed Set: 3-star Set(2) SPD +4% · 3-star Set(4) SPD +6%',
    icon: '💍',
  },
  {
    slot: 'Necklace',
    name: '3-star Speed Necklace',
    rating: 1510,
    baseAttr: 'HP: 18,400',
    randomAttrs: ['SPD: +42', 'DMG Bonus: +1.2%'],
    setEffect: 'Speed Set: 3-star Set(2) SPD +4% · 3-star Set(4) SPD +6%',
    icon: '📿',
  },
];



