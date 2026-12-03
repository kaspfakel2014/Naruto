import { GearQuality, StageConfig } from '../types/game';

/**
 * Clean Stage & Campaign Configuration Table.
 * Edit or extend any stage here (enemy squads, boss level, rewards, gear drop rate)
 * without touching battle or screen rendering code.
 */
export const CAMPAIGN_STAGES: StageConfig[] = [
  {
    stage: 1,
    name: 'Konoha Outskirts',
    bossLv: 6,
    enemyIds: ['zabuza', 'suigetsu', 'karin', 'tenten'],
    rewardGold: 150000,
    rewardGems: 120,
    rewardPills: 35,
    rewardForgeStones: 4,
    shardTid: 'naruto',
    shardQty: 5,
    gearDropChance: 1.0,
    gearDropQuality: 'Common',
  },
  {
    stage: 2,
    name: 'Land of Waves Bridge',
    bossLv: 10,
    enemyIds: ['zabuza', 'kimimaro', 'suigetsu', 'kankuro', 'kabuto'],
    rewardGold: 185000,
    rewardGems: 140,
    rewardPills: 45,
    rewardForgeStones: 5,
    shardTid: 'sasuke',
    shardQty: 5,
    gearDropChance: 0.85,
    gearDropQuality: 'Rare',
  },
  {
    stage: 3,
    name: 'Forest of Death',
    bossLv: 14,
    enemyIds: ['orochimaru', 'kimimaro', 'kabuto', 'karin', 'jugo'],
    rewardGold: 220000,
    rewardGems: 160,
    rewardPills: 55,
    rewardForgeStones: 6,
    shardTid: 'sakura',
    shardQty: 6,
    gearDropChance: 0.85,
    gearDropQuality: 'Rare',
  },
  {
    stage: 4,
    name: 'Chunin Exam Arena',
    bossLv: 18,
    enemyIds: ['gaara', 'temari', 'kankuro', 'neji', 'lee'],
    rewardGold: 260000,
    rewardGems: 180,
    rewardPills: 70,
    rewardForgeStones: 7,
    shardTid: 'gaara',
    shardQty: 6,
    gearDropChance: 0.9,
    gearDropQuality: 'Rare',
  },
  {
    stage: 5,
    name: 'Akatsuki Ambush',
    bossLv: 24,
    enemyIds: ['itachi', 'kisame', 'deidara', 'kakuzu', 'konan'],
    rewardGold: 320000,
    rewardGems: 220,
    rewardPills: 90,
    rewardForgeStones: 9,
    shardTid: 'kakashi',
    shardQty: 8,
    gearDropChance: 1.0,
    gearDropQuality: 'Epic',
  },
  {
    stage: 6,
    name: 'Hidden Rain Tower',
    bossLv: 30,
    enemyIds: ['pain', 'konan', 'nagato', 'itachi', 'kisame', 'kakuzu'],
    rewardGold: 380000,
    rewardGems: 250,
    rewardPills: 110,
    rewardForgeStones: 11,
    shardTid: 'naruto_sage',
    shardQty: 8,
    gearDropChance: 1.0,
    gearDropQuality: 'Epic',
  },
  {
    stage: 7,
    name: 'Five Kage Summit',
    bossLv: 36,
    enemyIds: ['ay', 'mei', 'onoki', 'gaara_war', 'sasuke', 'suigetsu'],
    rewardGold: 450000,
    rewardGems: 290,
    rewardPills: 135,
    rewardForgeStones: 13,
    shardTid: 'minato',
    shardQty: 10,
    gearDropChance: 1.0,
    gearDropQuality: 'Epic',
  },
  {
    stage: 8,
    name: 'Great Shinobi War',
    bossLv: 45,
    enemyIds: ['madara', 'obito', 'nagato', 'itachi', 'kisame', 'deidara'],
    rewardGold: 540000,
    rewardGems: 340,
    rewardPills: 165,
    rewardForgeStones: 16,
    shardTid: 'madara',
    shardQty: 10,
    gearDropChance: 1.0,
    gearDropQuality: 'Legendary',
  },
];

const ROTATING_ENEMY_POOLS: string[][] = [
  ['zabuza', 'kimimaro', 'suigetsu', 'kankuro', 'kabuto', 'karin'],
  ['orochimaru', 'kabuto', 'kimimaro', 'jugo', 'karin', 'sasuke'],
  ['itachi', 'kisame', 'deidara', 'kakuzu', 'konan', 'pain'],
  ['ay', 'mei', 'onoki', 'gaara_war', 'killer_bee', 'tobirama'],
  ['madara', 'obito', 'pain', 'nagato', 'hashirama', 'sasuke_rinne'],
];

const ROTATING_SHARDS = ['naruto', 'sasuke', 'kakashi', 'gaara', 'tsunade', 'itachi', 'minato', 'madara'];

export function getStageConfig(stageNum: number): StageConfig {
  const safeStage = Math.max(1, Math.floor(stageNum));
  const preset = CAMPAIGN_STAGES.find((s) => s.stage === safeStage);
  if (preset) return preset;

  const poolIdx = (safeStage - 1) % ROTATING_ENEMY_POOLS.length;
  const gearQuality: GearQuality = safeStage >= 12 ? 'Legendary' : safeStage >= 6 ? 'Epic' : 'Rare';
  return {
    stage: safeStage,
    name: `Stage ${safeStage}`,
    bossLv: 8 + safeStage * 5,
    enemyIds: ROTATING_ENEMY_POOLS[poolIdx],
    rewardGold: 130000 + safeStage * 45000,
    rewardGems: 110 + safeStage * 22,
    rewardPills: 30 + safeStage * 12,
    rewardForgeStones: 3 + safeStage * 2,
    shardTid: ROTATING_SHARDS[(safeStage - 1) % ROTATING_SHARDS.length],
    shardQty: 5 + Math.min(10, Math.floor(safeStage / 2)),
    gearDropChance: 0.9,
    gearDropQuality: gearQuality,
  };
}

export const CLAN_WAR_RIVALS = [
  { id: 'mist', name: 'Hidden Mist Syndicate', leader: 'ZabuzaDemon', cpLabel: '180K', enemyIds: ['zabuza', 'suigetsu', 'itachi', 'deidara'] },
  { id: 'sand', name: 'Sand Puppet Legion', leader: 'KazekageGaara', cpLabel: '340K', enemyIds: ['gaara_war', 'temari', 'kankuro', 'gaara'] },
  { id: 'rain', name: 'Akatsuki Rain Guard', leader: 'GodPain', cpLabel: '620K', enemyIds: ['pain', 'konan', 'itachi', 'kakuzu'] },
  { id: 'root', name: 'Sound & Root Alliance', leader: 'SnakeSannin', cpLabel: '950K', enemyIds: ['orochimaru', 'kimimaro', 'karin', 'jugo'] },
];
