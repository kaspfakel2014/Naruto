import { TEMPLATES, calcEquippedGearBonus, fmtNum, getFactionAdvantage, getStageConfig } from '../data/shinobiData';
import { t, tName } from '../data/translations';
import { BattleConfig, FactionType, NinjaInstance, TailedBeast } from '../types/game';

export type RowDepth = 'front' | 'mid' | 'back';
export type TargetPriority = 'front' | 'back' | 'lowest_hp' | 'row' | 'all';

export interface UnitBuff {
  id: string;
  label: string;
  short: string;
  icon: string;
  type: 'buff' | 'debuff';
  turns: number;
  desc: string;
}

export interface Fighter {
  key: string;
  tid: string;
  name: string;
  role: string;
  level: number;
  faction: FactionType;
  slotIdx: number; // 0..8 inside 3x3 tactical grid (never shifts on death)
  lane: 0 | 1 | 2; // 0=top, 1=mid, 2=bot
  row: RowDepth;
  hp: number;
  maxHp: number;
  shieldHp: number;
  atk: number;
  def: number;
  spd: number;
  critRate: number;
  critDmg: number;
  acc: number; // Hit & Effect Accuracy
  res: number; // Dodge & Control Resistance
  chakra: number; // 0..100 Energy
  skillName: string;
  isHealer: boolean;
  isTank: boolean;
  isAssassin: boolean;
  isControl: boolean;
  isMage: boolean;
  targetPriority: TargetPriority;
  ultMode: 'heal_shield' | 'tank_shield_stun' | 'assassin_back' | 'aoe_row' | 'aoe_all' | 'burst_single';
  hasArmorPen: boolean;
  hasBloodlust: boolean;
  isEnemy: boolean;
  hitFlash: boolean;
  lunging: boolean;
  buffs: UnitBuff[];
}

export interface FloatingCallout {
  text: string;
  side: 'ally' | 'enemy';
  kind: 'dmg' | 'crit' | 'heal' | 'shield' | 'dot' | 'cc' | 'dodge';
  statusTag?: string;
}

export interface HeroStatsEntry {
  tid: string;
  name: string;
  dmg: number;
  heal: number;
  shielded: number;
}

export const BUFF_CATALOG: Record<string, Omit<UnitBuff, 'turns'>> = {
  atk_up: {
    id: 'atk_up',
    label: 'ATK Boost',
    short: 'ATK+',
    icon: '⚔️',
    type: 'buff',
    desc: 'Increases Taijutsu & Ninjutsu ATK by +20% for active turns.',
  },
  atk_down: {
    id: 'atk_down',
    label: 'ATK Break',
    short: 'ATK-',
    icon: '📉',
    type: 'debuff',
    desc: 'Reduces target ATK by 20% for 2 turns.',
  },
  def_up: {
    id: 'def_up',
    label: 'Iron Defense',
    short: 'DEF+',
    icon: '🧱',
    type: 'buff',
    desc: 'Increases DEF by +25%, reducing incoming physical & skill damage.',
  },
  def_down: {
    id: 'def_down',
    label: 'Armor Break',
    short: 'DEF-',
    icon: '🔻',
    type: 'debuff',
    desc: 'Target DEF reduced by 25% for 2 turns.',
  },
  crit_up: {
    id: 'crit_up',
    label: 'Crit DMG Up',
    short: 'CRIT+',
    icon: '💥',
    type: 'buff',
    desc: 'Crit Rate +15% and Crit DMG +25% on all strikes.',
  },
  shield: {
    id: 'shield',
    label: 'Safeguard Shield',
    short: 'SHD',
    icon: '🛡️',
    type: 'buff',
    desc: 'Absorbs incoming DMG before HP is deducted.',
  },
  bloodlust: {
    id: 'bloodlust',
    label: 'Senior Bloodlust',
    short: 'LS',
    icon: '🩸',
    type: 'buff',
    desc: 'Restores HP equal to 25% of attack DMG dealt.',
  },
  bleed: {
    id: 'bleed',
    label: 'Bleed',
    short: 'BLD',
    icon: '💔',
    type: 'debuff',
    desc: 'Loses HP from physical wounds at the start of each turn.',
  },
  poison: {
    id: 'poison',
    label: 'Poison',
    short: 'PSN',
    icon: '☠️',
    type: 'debuff',
    desc: 'Takes Poison DMG at turn start and reduces Healing received by 35%.',
  },
  burn: {
    id: 'burn',
    label: 'Amaterasu Burn',
    short: 'BRN',
    icon: '🔥',
    type: 'debuff',
    desc: 'Takes continuous Fire True DMG ignoring DEF at the start of turn.',
  },
  stun: {
    id: 'stun',
    label: 'Stun',
    short: 'STN',
    icon: '💫',
    type: 'debuff',
    desc: 'Cannot act or cast skills during this turn.',
  },
  freeze: {
    id: 'freeze',
    label: 'Freeze',
    short: 'FRZ',
    icon: '❄️',
    type: 'debuff',
    desc: 'Frozen solid: skips turn and takes +12% shatter DMG.',
  },
  silence: {
    id: 'silence',
    label: 'Silence',
    short: 'SIL',
    icon: '🤐',
    type: 'debuff',
    desc: 'Blocks Ultimate Jutsu at 100 Energy; forces Basic Attack.',
  },
};

function clamp(min: number, max: number, val: number): number {
  return Math.max(min, Math.min(max, val));
}

export function upsertBuff(list: UnitBuff[], buffKey: string, turns = 2): UnitBuff[] {
  const def = BUFF_CATALOG[buffKey];
  if (!def) return list;
  const filtered = list.filter((b) => b.id !== buffKey);
  return [...filtered, { ...def, turns }].slice(-5);
}

function classifyHero(role: string, desc: string): {
  isHealer: boolean;
  isTank: boolean;
  isAssassin: boolean;
  isControl: boolean;
  isMage: boolean;
  targetPriority: TargetPriority;
  ultMode: Fighter['ultMode'];
} {
  const lower = `${role} ${desc}`.toLowerCase();
  const isHealer = lower.includes('healer') || lower.includes('medical') || lower.includes('support');
  const isTank = lower.includes('tank');
  const isAssassin = lower.includes('assassin');
  const isControl = lower.includes('control') || lower.includes('hallucination') || lower.includes('poison');
  const isMage = lower.includes('mage') || lower.includes('aoe') || lower.includes('wind') || lower.includes('burst');

  let targetPriority: TargetPriority = 'front';
  let ultMode: Fighter['ultMode'] = 'burst_single';

  if (isHealer) {
    targetPriority = 'lowest_hp';
    ultMode = 'heal_shield';
  } else if (isTank) {
    targetPriority = 'front';
    ultMode = 'tank_shield_stun';
  } else if (isAssassin) {
    targetPriority = 'back';
    ultMode = 'assassin_back';
  } else if (lower.includes('all enemies') || lower.includes('aoe')) {
    targetPriority = 'all';
    ultMode = 'aoe_all';
  } else if (isMage || isControl) {
    targetPriority = 'row';
    ultMode = 'aoe_row';
  }

  return { isHealer, isTank, isAssassin, isControl, isMage, targetPriority, ultMode };
}

function allySlotToRow(col: number): RowDepth {
  if (col === 2) return 'front';
  if (col === 1) return 'mid';
  return 'back';
}

function enemySlotToRow(col: number): RowDepth {
  if (col === 0) return 'front';
  if (col === 1) return 'mid';
  return 'back';
}

export function buildAllies(
  playerNinjas: NinjaInstance[],
  allySlots?: (number | null)[],
  formation = 'Dragon Formation'
): Fighter[] {
  const slots = allySlots && allySlots.length === 9 ? [...allySlots] : Array<number | null>(9).fill(null);

  // Map uid -> exact grid slot (0..8)
  const placed: { ninja: NinjaInstance; slotIdx: number }[] = [];
  const usedUids = new Set<number>();

  slots.forEach((uid, idx) => {
    if (uid !== null && placed.length < 6) {
      const found = playerNinjas.find((n) => n.uid === uid);
      if (found && !usedUids.has(found.uid)) {
        usedUids.add(found.uid);
        placed.push({ ninja: found, slotIdx: idx });
      }
    }
  });

  // Fallback fill if lineup slots had fewer than min(6, playerNinjas.length)
  const preferredOrder = [2, 5, 1, 4, 0, 3, 8, 7, 6]; // Front -> Mid -> Back
  for (const n of playerNinjas) {
    if (placed.length >= 6) break;
    if (usedUids.has(n.uid)) continue;
    const freeIdx = preferredOrder.find((idx) => !placed.some((p) => p.slotIdx === idx));
    if (freeIdx !== undefined) {
      usedUids.add(n.uid);
      placed.push({ ninja: n, slotIdx: freeIdx });
    }
  }

  const formIsTiger = formation.includes('Tiger');
  const formIsTurtle = formation.includes('Turtle');
  const formIsRose = formation.includes('Rosefinch');
  const formIsStorm = formation.includes('Storm');
  const formIsKylin = formation.includes('Kylin');

  const hasSquadSafeguard = placed.some(({ ninja }) =>
    ninja.talents?.some((tl) => tl.includes('Safeguard'))
  );

  return placed.map(({ ninja, slotIdx }, i) => {
    const tpl = TEMPLATES.find((x) => x.id === ninja.tid) || TEMPLATES[0];
    const col = slotIdx % 3;
    const lane = Math.floor(slotIdx / 3) as 0 | 1 | 2;
    const row = allySlotToRow(col);

    const lvMult = Math.max(0.2, ninja.level / 115);
    const starScale = 1 + Math.max(0, ninja.stars - 4) * 0.08;
    const gearScale = 1 + (ninja.gearLevel || 1) * 0.03;
    const skillAvg = ninja.skillLevels
      ? ninja.skillLevels.reduce((s, v) => s + v, 0) / ninja.skillLevels.length
      : 1;
    const bonusAvg = ninja.skillBonusLevels
      ? ninja.skillBonusLevels.reduce((s, v) => s + v, 0) / ninja.skillBonusLevels.length
      : 0;
    const skillScale =
      1 + Math.max(0, skillAvg - 1) * 0.03 + bonusAvg * 0.06 + (ninja.ultimateAwakened ? 0.25 : 0);

    const eqBonus = calcEquippedGearBonus(ninja.equippedGear);
    const baseHp = Math.round(tpl.hp * lvMult * starScale * gearScale * (formIsTurtle ? 1.1 : 1)) + eqBonus.hp;
    const atkRowBonus = formIsTiger && row === 'front' ? 1.15 : 1.0;
    const baseAtk = Math.round(tpl.atk * lvMult * starScale * gearScale * skillScale * atkRowBonus) + eqBonus.atk;
    const baseDef = Math.round(tpl.def * lvMult * starScale * (formIsTurtle ? 1.14 : 1)) + eqBonus.def;

    const swiftBonus = ninja.talents?.some((tl) => tl.includes('Swift')) ? Math.round(tpl.spd * 0.15) + 30 : 0;
    const spd = Math.round(tpl.spd + swiftBonus + (formIsStorm ? 60 : 0) + (ninja.astrolabeLv || 1) * 3) + eqBonus.spd;

    const hasRampage = Boolean(ninja.talents?.some((tl) => tl.includes('Rampage')));
    const hasLethal = Boolean(ninja.talents?.some((tl) => tl.includes('Lethal')));
    const hasArmorPen = Boolean(ninja.talents?.some((tl) => tl.includes('Armor Pen')));
    const hasBloodlust = Boolean(ninja.talents?.some((tl) => tl.includes('Bloodlust') || tl.includes('Absorb')));

    const cls = classifyHero(tpl.role, tpl.skills[0]?.desc || '');

    const starterShield = hasSquadSafeguard || cls.isTank ? Math.round(baseHp * 0.14) : 0;
    const starterBuffs: UnitBuff[] = [
      { ...BUFF_CATALOG.atk_up, turns: 2 },
      ...(starterShield > 0 ? [{ ...BUFF_CATALOG.shield, turns: 2 }] : []),
      ...(hasRampage || hasLethal ? [{ ...BUFF_CATALOG.crit_up, turns: 3 }] : []),
      ...(cls.isTank ? [{ ...BUFF_CATALOG.def_up, turns: 2 }] : []),
    ];

    return {
      key: `ally_${ninja.uid}_${i}`,
      tid: tpl.id,
      name: tpl.name,
      role: tpl.role,
      level: ninja.level,
      faction: tpl.faction,
      slotIdx,
      lane,
      row,
      hp: baseHp,
      maxHp: baseHp,
      shieldHp: starterShield,
      atk: baseAtk,
      def: baseDef,
      spd,
      critRate: clamp(0.1, 0.75, 0.16 + (hasRampage ? 0.12 : 0) + (formIsRose ? 0.12 : 0) + Math.max(0, ninja.stars - 5) * 0.015),
      critDmg: 1.65 + (hasLethal ? 0.25 : 0),
      acc: 0.94 + (formIsKylin ? 0.08 : 0) + (cls.isControl ? 0.06 : 0),
      res: 0.08 + (formIsStorm ? 0.08 : 0) + (cls.isTank ? 0.08 : 0),
      chakra: 50 + (row === 'back' ? 15 : 0),
      skillName: tpl.skills[0]?.name || 'Shinobi Secret Art',
      ...cls,
      hasArmorPen,
      hasBloodlust,
      isEnemy: false,
      hitFlash: false,
      lunging: false,
      buffs: starterBuffs,
    };
  });
}

export function buildEnemies(battle: BattleConfig, playerNinjas: NinjaInstance[]): Fighter[] {
  const stageCfg = battle.stage ? getStageConfig(battle.stage) : undefined;
  const defaultIds = battle.enemyIds?.length
    ? battle.enemyIds
    : stageCfg?.enemyIds?.length
      ? stageCfg.enemyIds
      : ['madara', 'pain', 'itachi', 'obito', 'zabuza', 'kisame'];
  const fallbackPool = [
    'sasuke',
    'nagato',
    'deidara',
    'kakuzu',
    'orochimaru',
    'kimimaro',
    'gaara',
    'kakashi',
    'guy',
    'tobirama',
  ];
  const fullIds = [...defaultIds];
  while (fullIds.length < 6) {
    fullIds.push(fallbackPool[fullIds.length % fallbackPool.length]);
  }

  // Place 6 enemies cleanly across Enemy 3x3 Grid:
  // Front col (0, 3), Mid col (1, 4), Back col (2, 5) so tanks take Front slots and mages/supports sit behind
  const enemySlotOrder = [0, 3, 1, 4, 2, 5];

  const avgLevel =
    playerNinjas.reduce((sum, n) => sum + n.level, 0) / Math.max(1, playerNinjas.length);
  const resolvedBossLv = battle.bossLv ?? stageCfg?.bossLv;
  const bossFactor = resolvedBossLv
    ? 0.14 + resolvedBossLv * 0.045
    : 0.14 + (avgLevel / 150) * 0.72;

  return fullIds.slice(0, 6).map((eid, idx) => {
    const tpl = TEMPLATES.find((x) => x.id === eid) || TEMPLATES[0];
    const slotIdx = enemySlotOrder[idx];
    const col = slotIdx % 3;
    const lane = Math.floor(slotIdx / 3) as 0 | 1 | 2;
    const row = enemySlotToRow(col);

    const isMainBoss = idx === 0 && (battle.isGuildBoss || battle.title.includes('Boss'));
    const maxHp = Math.round(tpl.hp * bossFactor * (isMainBoss ? 1.52 : 0.86));
    const enemyLv = resolvedBossLv ? resolvedBossLv : Math.max(1, Math.round(avgLevel));
    const cls = classifyHero(tpl.role, tpl.skills[0]?.desc || '');

    return {
      key: `enemy_${eid}_${idx}`,
      tid: tpl.id,
      name: isMainBoss ? `${tpl.name} [Boss]` : tpl.name,
      role: tpl.role,
      level: enemyLv,
      faction: tpl.faction,
      slotIdx,
      lane,
      row,
      hp: maxHp,
      maxHp,
      shieldHp: isMainBoss || cls.isTank ? Math.round(maxHp * 0.1) : 0,
      atk: Math.round(tpl.atk * bossFactor * 0.68),
      def: Math.round(tpl.def * bossFactor * 0.72),
      spd: Math.max(520, tpl.spd - 70),
      critRate: 0.14,
      critDmg: 1.55,
      acc: 0.90,
      res: 0.07,
      chakra: 25 + (idx % 3) * 15,
      skillName: tpl.skills[0]?.name || 'Forbidden Jutsu',
      ...cls,
      hasArmorPen: false,
      hasBloodlust: false,
      isEnemy: true,
      hitFlash: false,
      lunging: false,
      buffs: isMainBoss || cls.isTank
        ? [{ ...BUFF_CATALOG.shield, turns: 2 }, { ...BUFF_CATALOG.atk_up, turns: 2 }]
        : idx === 0
          ? [{ ...BUFF_CATALOG.atk_up, turns: 2 }]
          : [],
    };
  });
}

export function selectTargets(
  attacker: Fighter,
  foes: Fighter[],
  mode: TargetPriority
): Fighter[] {
  const living = foes.filter((f) => f.hp > 0);
  if (!living.length) return [];

  if (mode === 'all') return living;

  if (mode === 'lowest_hp') {
    const sorted = [...living].sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp);
    return [sorted[0]];
  }

  const rowOrder: RowDepth[] = mode === 'back' ? ['back', 'mid', 'front'] : ['front', 'mid', 'back'];

  for (const r of rowOrder) {
    const inRow = living.filter((f) => f.row === r);
    if (inRow.length) {
      if (mode === 'row') return inRow;
      // Pick same lane first, or nearest lane
      const sorted = [...inRow].sort((a, b) => {
        const diff = Math.abs(a.lane - attacker.lane) - Math.abs(b.lane - attacker.lane);
        return diff !== 0 ? diff : a.lane - b.lane;
      });
      return [sorted[0]];
    }
  }

  return [living[0]];
}

export function computeTurnOrderKeys(allies: Fighter[], enemies: Fighter[]): string[] {
  const allLiving = [...allies.filter((a) => a.hp > 0), ...enemies.filter((e) => e.hp > 0)];
  allLiving.sort((a, b) => {
    if (b.spd !== a.spd) return b.spd - a.spd;
    if (a.isEnemy !== b.isEnemy) return a.isEnemy ? 1 : -1;
    return a.slotIdx - b.slotIdx;
  });
  return allLiving.map((f) => f.key);
}

export interface TurnExecutionResult {
  allies: Fighter[];
  enemies: Fighter[];
  logs: string[];
  floats: FloatingCallout[];
  dmgDealtByAllies: number;
  beastGaugeDelta: number;
  heroStatUpdates: Record<string, Partial<HeroStatsEntry>>;
  jutsuBanner?: {
    tid: string;
    casterName: string;
    skillName: string;
    isEnemy: boolean;
  };
  shake?: boolean;
  sound?: 'slash' | 'hit' | 'heal' | 'ultimate';
  lungeKey?: string;
  hitKeys: string[];
}

function applyDamageToUnit(
  target: Fighter,
  rawDamage: number
): { updated: Fighter; shieldAbsorbed: number; hpLost: number; killed: boolean } {
  let rem = Math.max(1, Math.round(rawDamage));
  let shieldAbsorbed = 0;
  let nextShield = target.shieldHp;

  if (nextShield > 0) {
    shieldAbsorbed = Math.min(nextShield, rem);
    nextShield -= shieldAbsorbed;
    rem -= shieldAbsorbed;
  }

  const prevHp = target.hp;
  const nextHp = Math.max(0, prevHp - rem);
  const hpLost = prevHp - nextHp;
  const nextBuffs = nextShield <= 0 ? target.buffs.filter((b) => b.id !== 'shield') : target.buffs;
  const nextChakra = nextHp > 0 ? Math.min(100, target.chakra + 15) : 0; // +15 Energy when taking damage

  return {
    updated: {
      ...target,
      hp: nextHp,
      shieldHp: nextShield,
      chakra: nextChakra,
      buffs: nextBuffs,
      hitFlash: true,
    },
    shieldAbsorbed,
    hpLost,
    killed: prevHp > 0 && nextHp === 0,
  };
}

function tickUnitEndBuffs(unit: Fighter): Fighter {
  if (unit.hp <= 0) return { ...unit, buffs: [], shieldHp: 0 };
  const nextBuffs = unit.buffs
    .map((b) => ({ ...b, turns: b.turns - 1 }))
    .filter((b) => b.turns > 0);
  const stillHasShield = nextBuffs.some((b) => b.id === 'shield');
  return {
    ...unit,
    buffs: nextBuffs,
    shieldHp: stillHasShield ? unit.shieldHp : 0,
  };
}

export function executeUnitTurn(
  actorKey: string,
  curAllies: Fighter[],
  curEnemies: Fighter[],
  lang: 'en' | 'uk' = 'uk',
  allowAutoUltimate = true,
  manualTap = false
): TurnExecutionResult {
  let allies = curAllies.map((a) => ({ ...a, buffs: [...a.buffs], lunging: false, hitFlash: false }));
  let enemies = curEnemies.map((e) => ({ ...e, buffs: [...e.buffs], lunging: false, hitFlash: false }));

  const logs: string[] = [];
  const floats: FloatingCallout[] = [];
  const hitKeys: string[] = [];
  const heroStatUpdates: Record<string, Partial<HeroStatsEntry>> = {};
  let dmgDealtByAllies = 0;
  let beastGaugeDelta = 0;
  let jutsuBanner: TurnExecutionResult['jutsuBanner'];
  let shake = false;
  let sound: TurnExecutionResult['sound'] = 'slash';

  const isAlly = allies.some((a) => a.key === actorKey);
  const getActor = () => (isAlly ? allies.find((a) => a.key === actorKey) : enemies.find((e) => e.key === actorKey));
  const setActor = (fn: (u: Fighter) => Fighter) => {
    if (isAlly) allies = allies.map((a) => (a.key === actorKey ? fn(a) : a));
    else enemies = enemies.map((e) => (e.key === actorKey ? fn(e) : e));
  };

  let actor = getActor();
  if (!actor || actor.hp <= 0) {
    return { allies, enemies, logs, floats, dmgDealtByAllies, beastGaugeDelta, heroStatUpdates, hitKeys };
  }

  const actorSide: 'ally' | 'enemy' = isAlly ? 'ally' : 'enemy';
  const foeSide: 'ally' | 'enemy' = isAlly ? 'enemy' : 'ally';
  const actorLocName = tName(actor.tid, actor.name, lang);

  // STEP A: Start-of-Turn DoTs (Bleed / Poison / Burn)
  const hasBleed = !manualTap && actor.buffs.some((b) => b.id === 'bleed');
  const hasPoison = !manualTap && actor.buffs.some((b) => b.id === 'poison');
  const hasBurn = !manualTap && actor.buffs.some((b) => b.id === 'burn');

  if (hasBleed || hasPoison || hasBurn) {
    let dotTotal = 0;
    const tags: string[] = [];
    if (hasBleed) {
      dotTotal += Math.round(actor.maxHp * 0.055);
      tags.push(lang === 'uk' ? 'Кровотеча' : 'Bleed');
    }
    if (hasPoison) {
      dotTotal += Math.round(actor.maxHp * 0.06);
      tags.push(lang === 'uk' ? 'Отрута' : 'Poison');
    }
    if (hasBurn) {
      dotTotal += Math.round(actor.maxHp * 0.07);
      tags.push(lang === 'uk' ? 'Горіння' : 'Burn');
    }
    const nextHp = Math.max(0, actor.hp - dotTotal);
    setActor((u) => ({ ...u, hp: nextHp, hitFlash: true }));
    hitKeys.push(actor.key);
    floats.push({
      text: `-${fmtNum(dotTotal)}`,
      side: actorSide,
      kind: 'dot',
      statusTag: tags.join('·'),
    });
    if (!isAlly) dmgDealtByAllies += dotTotal;
    logs.push(
      lang === 'uk'
        ? `${actorLocName} отримує ${fmtNum(dotTotal)} шкоди від [${tags.join(', ')}].`
        : `${actorLocName} takes ${fmtNum(dotTotal)} DoT from [${tags.join(', ')}].`
    );
    actor = getActor()!;
    if (actor.hp <= 0) {
      setActor(tickUnitEndBuffs);
      return { allies, enemies, logs, floats, dmgDealtByAllies, beastGaugeDelta, heroStatUpdates, hitKeys };
    }
  }

  // STEP B: Check Crowd Control (Stun / Freeze)
  const isStunned = actor.buffs.some((b) => b.id === 'stun');
  const isFrozen = actor.buffs.some((b) => b.id === 'freeze');
  if (isStunned || isFrozen) {
    const ccText = isFrozen
      ? lang === 'uk' ? '❄️ ЗАМОРОЗКА!' : '❄️ FROZEN!'
      : lang === 'uk' ? '💫 СТАН!' : '💫 STUNNED!';
    floats.push({ text: ccText, side: actorSide, kind: 'cc' });
    logs.push(
      lang === 'uk'
        ? `${actorLocName} пропускає хід (${isFrozen ? 'Заморозка' : 'Стан'}).`
        : `${actorLocName} is unable to act (${isFrozen ? 'Freeze' : 'Stun'}).`
    );
    setActor(tickUnitEndBuffs);
    return { allies, enemies, logs, floats, dmgDealtByAllies, beastGaugeDelta, heroStatUpdates, hitKeys };
  }

  // STEP C: Determine Ultimate vs Basic Attack (Check Silence!)
  const isSilenced = actor.buffs.some((b) => b.id === 'silence');
  const canCastUlt = actor.chakra >= 100 && (!isAlly || allowAutoUltimate);
  const usingUltimate = canCastUlt && !isSilenced;

  if (canCastUlt && isSilenced) {
    floats.push({
      text: lang === 'uk' ? '🤐 МОВЧАННЯ!' : '🤐 SILENCED!',
      side: actorSide,
      kind: 'cc',
    });
  }

  const foesList = isAlly ? enemies : allies;
  const friendsList = isAlly ? allies : enemies;

  if (usingUltimate) {
    sound = 'ultimate';
    shake = true;
    jutsuBanner = {
      tid: actor.tid,
      casterName: actorLocName,
      skillName: actor.skillName,
      isEnemy: !isAlly,
    };

    // Consume 100 Energy
    setActor((u) => ({
      ...u,
      chakra: 0,
      lunging: true,
      buffs: actor.hasBloodlust ? upsertBuff(u.buffs, 'bloodlust', 2) : u.buffs,
    }));

    if (isAlly) beastGaugeDelta += 18;

    if (actor.ultMode === 'heal_shield') {
      sound = 'heal';
      const baseHeal = Math.round(actor.atk * 2.15);
      const shieldAmt = Math.round(actor.maxHp * 0.18);
      let totalHeal = 0;
      let totalShield = 0;

      const updatedFriends = friendsList.map((f) => {
        if (f.hp <= 0) return f;
        const poisoned = f.buffs.some((b) => b.id === 'poison');
        const actualHeal = poisoned ? Math.round(baseHeal * 0.65) : baseHeal;
        const nextHp = Math.min(f.maxHp, f.hp + actualHeal);
        totalHeal += nextHp - f.hp;
        totalShield += shieldAmt;
        return {
          ...f,
          hp: nextHp,
          shieldHp: f.shieldHp + shieldAmt,
          buffs: upsertBuff(f.buffs, 'shield', 2),
        };
      });

      if (isAlly) allies = updatedFriends;
      else enemies = updatedFriends;

      heroStatUpdates[actor.key] = {
        tid: actor.tid,
        name: actor.name,
        heal: totalHeal,
        shielded: totalShield,
      };
      floats.push({
        text: `+${fmtNum(baseHeal)}`,
        side: actorSide,
        kind: 'heal',
        statusTag: `${actor.skillName} · 🛡️ +${fmtNum(shieldAmt)}`,
      });
      logs.push(
        lang === 'uk'
          ? `${actorLocName} застосував «${actor.skillName}»: лікування +${fmtNum(baseHeal)} і Щит +${fmtNum(shieldAmt)}!`
          : `${actorLocName} cast "${actor.skillName}": healed +${fmtNum(baseHeal)} & granted Shield +${fmtNum(shieldAmt)}!`
      );
    } else {
      // Offensive Ultimate (Single, Back Assassin, Front+Shield Tank, AoE Row, AoE All)
      const ultPriority: TargetPriority =
        actor.ultMode === 'aoe_all'
          ? 'all'
          : actor.ultMode === 'aoe_row'
            ? 'row'
            : actor.ultMode === 'assassin_back'
              ? 'back'
              : 'front';

      const targets = selectTargets(actor, foesList, ultPriority);
      const mult =
        actor.ultMode === 'aoe_all'
          ? 1.55
          : actor.ultMode === 'aoe_row'
            ? 1.95
            : actor.ultMode === 'assassin_back'
              ? 2.65
              : 2.45;

      const atkMod =
        (actor.buffs.some((b) => b.id === 'atk_up') ? 1.2 : 1) *
        (actor.buffs.some((b) => b.id === 'atk_down') ? 0.8 : 1);

      let sumDmg = 0;
      let sumAbsorbed = 0;
      let killCount = 0;
      const inflictedTags: string[] = [];

      const updatedFoes = foesList.map((foe) => {
        if (foe.hp <= 0 || !targets.some((tUnit) => tUnit.key === foe.key)) return foe;

        const adv = getFactionAdvantage(actor!.faction, foe.faction);
        const defMod =
          (foe.buffs.some((b) => b.id === 'def_down') ? 0.75 : 1) *
          (foe.buffs.some((b) => b.id === 'def_up') ? 1.25 : 1) *
          (actor!.hasArmorPen ? 0.8 : 1);
        const mitigation = 1000 / (1000 + foe.def * defMod);
        const effCritRate = clamp(0.1, 0.9, actor!.critRate + (actor!.buffs.some((b) => b.id === 'crit_up') ? 0.15 : 0));
        const isCrit = Math.random() < effCritRate;
        const critMult = isCrit ? actor!.critDmg + (actor!.buffs.some((b) => b.id === 'crit_up') ? 0.25 : 0) : 1;
        const freezeMult = foe.buffs.some((b) => b.id === 'freeze') ? 1.12 : 1;

        const raw = actor!.atk * atkMod * mult * mitigation * adv * critMult * freezeMult;
        const res = applyDamageToUnit(foe, raw);
        sumDmg += res.hpLost + res.shieldAbsorbed;
        sumAbsorbed += res.shieldAbsorbed;
        if (res.killed) killCount += 1;
        hitKeys.push(foe.key);

        let nextUnit = res.updated;
        if (nextUnit.hp > 0) {
          const effHit = clamp(0.35, 0.92, 0.65 + (actor!.acc - foe.res));
          if (actor!.ultMode === 'tank_shield_stun') {
            if (Math.random() < effHit * 0.75) {
              nextUnit = { ...nextUnit, buffs: upsertBuff(nextUnit.buffs, 'stun', 1) };
              if (!inflictedTags.includes('Stun')) inflictedTags.push('Stun');
            }
          } else if (actor!.ultMode === 'assassin_back') {
            nextUnit = { ...nextUnit, buffs: upsertBuff(nextUnit.buffs, 'bleed', 2) };
            if (!inflictedTags.includes('Bleed')) inflictedTags.push('Bleed');
            if (Math.random() < effHit * 0.65) {
              nextUnit = { ...nextUnit, buffs: upsertBuff(nextUnit.buffs, 'silence', 1) };
              if (!inflictedTags.includes('Silence')) inflictedTags.push('Silence');
            }
          } else if (actor!.isControl) {
            const ccChoice =
              actor!.tid === 'haku' || actor!.tid === 'tobirama' || actor!.tid === 'kakashi'
                ? 'freeze'
                : actor!.tid === 'hanzo' || actor!.tid === 'orochimaru' || actor!.tid === 'kabuto'
                  ? 'poison'
                  : 'silence';
            if (Math.random() < effHit) {
              nextUnit = { ...nextUnit, buffs: upsertBuff(nextUnit.buffs, ccChoice, 2) };
              if (!inflictedTags.includes(ccChoice)) inflictedTags.push(ccChoice);
            }
          } else if (actor!.isMage) {
            nextUnit = { ...nextUnit, buffs: upsertBuff(nextUnit.buffs, 'burn', 2) };
            if (!inflictedTags.includes('Burn')) inflictedTags.push('Burn');
          } else {
            nextUnit = { ...nextUnit, buffs: upsertBuff(nextUnit.buffs, 'def_down', 2) };
            if (!inflictedTags.includes('DEF-')) inflictedTags.push('DEF-');
          }
        }
        return nextUnit;
      });

      if (isAlly) enemies = updatedFoes;
      else allies = updatedFoes;

      // Tank self/front shield on Ult
      if (actor.ultMode === 'tank_shield_stun') {
        const tankShield = Math.round(actor.maxHp * 0.2);
        const buffedFriends = friendsList.map((f) =>
          f.hp > 0 && f.row === 'front'
            ? {
                ...f,
                shieldHp: f.shieldHp + tankShield,
                buffs: upsertBuff(upsertBuff(f.buffs, 'shield', 2), 'def_up', 2),
              }
            : f
        );
        if (isAlly) allies = buffedFriends;
        else enemies = buffedFriends;
      }

      // Kill energy bonus (+25 per kill) + Bloodlust heal
      const vampHeal = actor.hasBloodlust ? Math.round(sumDmg * 0.25) : 0;
      if (killCount > 0 || vampHeal > 0) {
        setActor((u) => ({
          ...u,
          hp: Math.min(u.maxHp, u.hp + vampHeal),
          chakra: Math.min(100, u.chakra + killCount * 25),
        }));
      }

      if (isAlly) {
        dmgDealtByAllies += sumDmg;
        heroStatUpdates[actor.key] = {
          tid: actor.tid,
          name: actor.name,
          dmg: sumDmg,
          heal: vampHeal,
        };
      }

      const tagStr = inflictedTags.map((x) => t(x, lang)).join(' · ');
      floats.push({
        text: `${lang === 'uk' ? 'УЛЬТА' : 'ULT'} ${fmtNum(sumDmg)}`,
        side: foeSide,
        kind: 'crit',
        statusTag: `${actor.skillName}${tagStr ? ` · ${tagStr}` : ''}`,
      });
      if (sumAbsorbed > 0) {
        floats.push({
          text: `🛡️ ${fmtNum(sumAbsorbed)}`,
          side: foeSide,
          kind: 'shield',
          statusTag: lang === 'uk' ? 'Поглинено щитом' : 'Shield Absorbed',
        });
      }
      if (vampHeal > 0) {
        floats.push({ text: `+${fmtNum(vampHeal)}`, side: actorSide, kind: 'heal' });
      }
      logs.push(
        lang === 'uk'
          ? `${actorLocName} використав «${actor.skillName}» — ${fmtNum(sumDmg)} шкоди${tagStr ? ` [${tagStr}]` : ''}!`
          : `${actorLocName} unleashed "${actor.skillName}" for ${fmtNum(sumDmg)} DMG${tagStr ? ` [${tagStr}]` : ''}!`
      );
    }
  } else {
    // BASIC ATTACK (uses Target Priority + Accuracy/Dodge + ATK vs DEF + Crit + Shield + Energy +25/+15/+25 kill)
    sound = isAlly ? 'slash' : 'hit';
    const targets = selectTargets(actor, foesList, actor.isAssassin ? 'back' : 'front');
    const target = targets[0];

    if (target) {
      const adv = getFactionAdvantage(actor.faction, target.faction);
      const hitChance = clamp(0.65, 0.98, 0.92 + (actor.acc - target.res) + (adv > 1 ? 0.12 : 0));

      // Attacker gains +25 Energy on basic attack regardless of dodge
      setActor((u) => ({ ...u, lunging: true, chakra: Math.min(100, u.chakra + 25) }));
      if (isAlly) beastGaugeDelta += 10;

      if (Math.random() > hitChance) {
        floats.push({
          text: lang === 'uk' ? '💨 УХИЛ!' : '💨 DODGE!',
          side: foeSide,
          kind: 'dodge',
        });
        logs.push(
          lang === 'uk'
            ? `${tName(target.tid, target.name, lang)} ухилився від атаки ${actorLocName}!`
            : `${tName(target.tid, target.name, lang)} dodged ${actorLocName}'s strike!`
        );
      } else {
        const atkMod =
          (actor.buffs.some((b) => b.id === 'atk_up') ? 1.2 : 1) *
          (actor.buffs.some((b) => b.id === 'atk_down') ? 0.8 : 1);
        const defMod =
          (target.buffs.some((b) => b.id === 'def_down') ? 0.75 : 1) *
          (target.buffs.some((b) => b.id === 'def_up') ? 1.25 : 1) *
          (actor.hasArmorPen ? 0.8 : 1);
        const mitigation = 1000 / (1000 + target.def * defMod);

        const effCritRate = clamp(
          0.08,
          0.85,
          actor.critRate + (actor.buffs.some((b) => b.id === 'crit_up') ? 0.15 : 0)
        );
        const isCrit = Math.random() < effCritRate;
        const critMult = isCrit
          ? actor.critDmg + (actor.buffs.some((b) => b.id === 'crit_up') ? 0.25 : 0)
          : 1;
        const freezeMult = target.buffs.some((b) => b.id === 'freeze') ? 1.12 : 1;

        const rawDmg = actor.atk * atkMod * mitigation * adv * critMult * freezeMult;
        const res = applyDamageToUnit(target, rawDmg);
        const totalHit = res.hpLost + res.shieldAbsorbed;
        hitKeys.push(target.key);

        const nextFoes = foesList.map((f) => (f.key === target.key ? res.updated : f));
        if (isAlly) enemies = nextFoes;
        else allies = nextFoes;

        // Kill Energy Bonus (+25) + Bloodlust Heal
        const vampHeal = actor.hasBloodlust ? Math.round(totalHit * 0.22) : 0;
        if (res.killed || vampHeal > 0) {
          setActor((u) => ({
            ...u,
            hp: Math.min(u.maxHp, u.hp + vampHeal),
            chakra: Math.min(100, u.chakra + (res.killed ? 25 : 0)),
          }));
        }

        if (isAlly) {
          dmgDealtByAllies += totalHit;
          heroStatUpdates[actor.key] = {
            tid: actor.tid,
            name: actor.name,
            dmg: totalHit,
            heal: vampHeal,
          };
        }

        if (res.shieldAbsorbed > 0 && res.hpLost === 0) {
          floats.push({
            text: `🛡️ -${fmtNum(res.shieldAbsorbed)}`,
            side: foeSide,
            kind: 'shield',
            statusTag: lang === 'uk' ? 'Поглинання щитом' : 'Shield Absorb',
          });
        } else {
          floats.push({
            text: isCrit ? `💥 ${fmtNum(res.hpLost || totalHit)}` : `-${fmtNum(res.hpLost || totalHit)}`,
            side: foeSide,
            kind: isCrit ? 'crit' : 'dmg',
            statusTag:
              res.shieldAbsorbed > 0
                ? `🛡️ ${fmtNum(res.shieldAbsorbed)}`
                : adv > 1
                  ? (lang === 'uk' ? 'Перевага стихії' : 'Counter')
                  : undefined,
          });
        }
        if (res.killed) {
          logs.push(
            lang === 'uk'
              ? `${actorLocName} переміг ${tName(target.tid, target.name, lang)} (+25 Енергії)!`
              : `${actorLocName} defeated ${tName(target.tid, target.name, lang)} (+25 Energy)!`
          );
        }
      }
    }
  }

  // End-of-turn duration tick on actor
  if (!manualTap) {
    setActor(tickUnitEndBuffs);
  }

  return {
    allies,
    enemies,
    logs,
    floats,
    dmgDealtByAllies,
    beastGaugeDelta,
    heroStatUpdates,
    jutsuBanner,
    shake,
    sound,
    lungeKey: actor.key,
    hitKeys,
  };
}

export function executeBeastAttack(
  curEnemies: Fighter[],
  beast: TailedBeast,
  beastPlus: number,
  lang: 'en' | 'uk' = 'uk'
): { enemies: Fighter[]; totalDmg: number; floatCallout: FloatingCallout; log: string } {
  const rawDmg = Math.round((beast.atk + beastPlus * 420) * 14);
  let totalDmg = 0;

  const enemies = curEnemies.map((e) => {
    if (e.hp <= 0) return e;
    const res = applyDamageToUnit(e, rawDmg);
    totalDmg += res.hpLost + res.shieldAbsorbed;
    return {
      ...res.updated,
      buffs: res.updated.hp > 0 ? upsertBuff(res.updated.buffs, 'burn', 2) : [],
    };
  });

  return {
    enemies,
    totalDmg,
    floatCallout: {
      text: `🔥 ${fmtNum(rawDmg)}`,
      side: 'enemy',
      kind: 'crit',
      statusTag: `${beast.name} · ${t('Amaterasu Burn', lang)}`,
    },
    log:
      lang === 'uk'
        ? `${beast.name} завдав ${fmtNum(rawDmg)} шкоди та наклав [Горіння] на всіх ворогів!`
        : `${beast.name} dealt ${fmtNum(rawDmg)} DMG & inflicted [Burn] to all enemies!`,
  };
}

export function simulateRemainingBattle(
  initialAllies: Fighter[],
  initialEnemies: Fighter[],
  startRound: number,
  initialBeastGauge: number,
  beast: TailedBeast,
  beastPlus: number,
  lang: 'en' | 'uk' = 'uk'
): {
  allies: Fighter[];
  enemies: Fighter[];
  finalRound: number;
  won: boolean;
  totalDmgDealt: number;
  damageByHero: Record<string, HeroStatsEntry>;
  logs: string[];
  beastGauge: number;
} {
  let allies = initialAllies.map((a) => ({ ...a, buffs: [...a.buffs], hitFlash: false, lunging: false }));
  let enemies = initialEnemies.map((e) => ({ ...e, buffs: [...e.buffs], hitFlash: false, lunging: false }));
  let round = Math.max(1, startRound);
  let beastGauge = initialBeastGauge;
  let totalDmgDealt = 0;
  const damageByHero: Record<string, HeroStatsEntry> = {};
  const logs: string[] = [];

  while (round <= 15) {
    if (enemies.every((e) => e.hp <= 0)) break;
    if (allies.every((a) => a.hp <= 0)) break;

    const queue = computeTurnOrderKeys(allies, enemies);
    for (const key of queue) {
      if (enemies.every((e) => e.hp <= 0) || allies.every((a) => a.hp <= 0)) break;

      if (beastGauge >= 100) {
        const bRes = executeBeastAttack(enemies, beast, beastPlus, lang);
        enemies = bRes.enemies;
        totalDmgDealt += bRes.totalDmg;
        beastGauge = 0;
        logs.unshift(bRes.log);
        if (enemies.every((e) => e.hp <= 0)) break;
      }

      const res = executeUnitTurn(key, allies, enemies, lang, true);
      allies = res.allies;
      enemies = res.enemies;
      totalDmgDealt += res.dmgDealtByAllies;
      beastGauge = Math.min(100, beastGauge + res.beastGaugeDelta);

      Object.entries(res.heroStatUpdates).forEach(([hKey, delta]) => {
        const prev = damageByHero[hKey] || {
          tid: delta.tid || '',
          name: delta.name || '',
          dmg: 0,
          heal: 0,
          shielded: 0,
        };
        damageByHero[hKey] = {
          tid: prev.tid || delta.tid || '',
          name: prev.name || delta.name || '',
          dmg: prev.dmg + (delta.dmg || 0),
          heal: prev.heal + (delta.heal || 0),
          shielded: prev.shielded + (delta.shielded || 0),
        };
      });
      res.logs.forEach((l) => logs.unshift(l));
    }

    if (enemies.every((e) => e.hp <= 0) || allies.every((a) => a.hp <= 0)) break;
    if (round >= 15) break;
    round += 1;
  }

  const won = enemies.every((e) => e.hp <= 0);
  if (!won && allies.some((a) => a.hp > 0) && round >= 15) {
    logs.unshift(
      lang === 'uk'
        ? '⏳ Вичерпано ліміт 15 раундів — поразка нападника!'
        : '⏳ Turn 15 limit reached — Attacker Defeat!'
    );
  }

  return {
    allies: allies.map((a) => ({ ...a, hitFlash: false, lunging: false })),
    enemies: enemies.map((e) => ({ ...e, hitFlash: false, lunging: false })),
    finalRound: Math.min(15, round),
    won,
    totalDmgDealt,
    damageByHero,
    logs: logs.slice(0, 12),
    beastGauge,
  };
}
