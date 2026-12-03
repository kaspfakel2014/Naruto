export type FactionType = 'Union' | 'Shippu' | 'Rogue' | 'Kage' | 'Awakened' | 'Super';

export type ScreenName =
  | 'konoha'
  | 'ninja'
  | 'detail'
  | 'lineup'
  | 'bag'
  | 'challenge'
  | 'guild'
  | 'beast'
  | 'workshop'
  | 'altar'
  | 'recruit'
  | 'kinjutsu'
  | 'shop'
  | 'lucky'
  | 'tower'
  | 'war'
  | 'benefit';

export interface NinjaSkill {
  name: string;
  type: string;
  cd?: string;
  desc: string;
  buffTitle?: string;
  buffDesc?: string;
  icon?: string;
}

export interface NinjaTemplate {
  id: string;
  name: string;
  role: string;
  faction: FactionType;
  hp: number;
  atk: number;
  def: number;
  spd: number;
  stars: number;
  skills: NinjaSkill[];
}

export type GearSlot =
  | 'weapon'
  | 'armor'
  | 'hat'
  | 'shoes'
  | 'amulet'
  | 'necklace'
  | 'magatama1'
  | 'magatama2'
  | 'charm'; // kept for backward compatibility

export type GearQuality = 'Common' | 'Rare' | 'Epic' | 'Legendary';

export interface GearInstance {
  gid: number;
  templateId: string;
  name: string;
  slot: GearSlot;
  quality: GearQuality;
  level: number;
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
}

export interface StageConfig {
  stage: number;
  name: string;
  bossLv: number;
  enemyIds: string[];
  rewardGold: number;
  rewardGems: number;
  rewardPills: number;
  rewardForgeStones: number;
  shardTid: string;
  shardQty: number;
  gearDropChance: number;
  gearDropQuality: GearQuality;
}

export interface NinjaInstance {
  uid: number;
  tid: string;
  level: number;
  stars: number;
  adv: number;
  gearLevel?: number;
  equippedGear?: Partial<Record<GearSlot, GearInstance>>;
  talents?: string[];
  skillLevels?: number[];
  skillBonusLevels?: number[];
  ultimateAwakened?: boolean;
  astrolabeLv?: number;
  secretSkill?: string;
}

export interface TailedBeast {
  id: string;
  name: string;
  art: string;
  plus: number;
  hp: number;
  atk: number;
  potentialLv: number;
  skill: string;
}

export interface AnimalSummon {
  id: string;
  name: string;
  icon: string;
  stars: number;
  spd: number;
  hp: number;
  def: number;
  atk: number;
  skillDesc: string;
}

export interface BagItem {
  id: string;
  name: string;
  cat: 'gear' | 'item' | 'shard' | 'special' | 'summons' | 'acc';
  icon: string;
  qty: number;
  use: boolean;
  desc: string;
}

export interface QuestItem {
  id: number;
  title: string;
  stars: number;
  reward: string;
  gems: number;
  cost: number;
  done: boolean;
}

export type ChatChannel = 'World' | 'Cross' | 'Local' | 'Guild' | 'Private' | 'System';

export interface ChatMessage {
  channel: ChatChannel;
  user: string;
  level?: number;
  serverTag?: string;
  msg: string;
  reportTitle?: string;
}

export interface BattleConfig {
  title: string;
  stage?: number;
  enemyIds?: string[];
  bossLv?: number;
  isGuildBoss?: boolean;
  isClanWar?: boolean;
  isArena?: boolean;
  isDailyTrial?: boolean;
  requiredFaction?: FactionType;
  conditionLabel?: string;
  maxTurns?: number;
  formation?: string;
  allySlots?: (number | null)[];
}

export interface PlayerProfile {
  name: string;
  level: number;
  exp: number;
  maxExp: number;
  vip: number;
  gold: number;
  gems: number;
  scrolls: number;
  friendHearts: number;
  basicScrolls: number;
  kinjutsuScrolls: number;
  kinjutsuPts: number;
  kinjutsuEmblems: number;
  wishCoins: number;
  soulCoins: number;
  pointCoins: number;
  skillCoins: number;
  skillEssence?: number;
  pills: number;
  forgeStones: number;
  reincarnationScrolls: number;
  summonOrbs: number;
  stage: number;
  pity: number;
  floorRoad: number;
  floorPaths: number;
  attempts: number;
  kageRank: string;
}

export interface GameState {
  server: string;
  lang?: 'en' | 'uk';
  player: PlayerProfile;
  ninjas: NinjaInstance[];
  lineup: {
    mode: 'Main Story' | 'Arena-Def' | 'Challenger-Def' | 'Ladder-Def';
    formation: string;
    beast: string;
    slots: (number | null)[];
  };
  ninjaShards: Record<string, number>;
  souls: Record<FactionType, number>;
  summonArray: string[];
  summonSupportLv: number;
  summonPoints: number;
  activeBeast: string;
  beastPlus: Record<string, number>;
  beastTransmog: string;
  guild: {
    name: string;
    leader: string;
    level: number;
    exp: number;
    maxExp: number;
    members: number;
    maxMembers: number;
    announcement: string;
    donatePts: number;
    skillLevel: number;
    bossLv: number;
    selectedBossTid: string;
    warPoints: number;
  };
  bag: BagItem[];
  gearInventory: GearInstance[];
  nextGearId: number;
  quests: QuestItem[];
  chat: ChatMessage[];
  seekingRecords: string[];
  idleGold: number;
  idlePills: number;
  idleExp: number;
  questRallyProgress: number;
  luckyLuck: number;
  luckySuper: boolean;
  wheelAngle: number;
  nextUid: number;
  workshopPower: number;
  tutorialStep: number;
  tutorialDone: boolean;
  dailyActivity: number;
  dailyClaimedChests: number[];
  dailyDoneQuests: string[];
  dailySaleClaimed: boolean;
  claimed10kDraws: number[];
  skillShopBought?: number[];
  skillShopFreeRefresh?: number;
  skillShopPaidRefresh?: number;
  skillShopRotation?: number;
}
