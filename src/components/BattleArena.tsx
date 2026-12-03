import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BATTLE_BG_URL, FACTIONS, fmtNum } from '../data/shinobiData';
import { t, tName } from '../data/translations';
import { BattleConfig, NinjaInstance, TailedBeast } from '../types/game';
import { sfx } from '../utils/audio';
import {
  BUFF_CATALOG,
  Fighter,
  FloatingCallout,
  HeroStatsEntry,
  buildAllies,
  buildEnemies,
  computeTurnOrderKeys,
  executeBeastAttack,
  executeUnitTurn,
  simulateRemainingBattle,
} from '../utils/battleEngine';
import { BeastArt, ShinobiPortrait, ShinobiSprite } from './ShinobiArt';

interface FloatingNum extends FloatingCallout {
  id: number;
}

interface BattleArenaProps {
  battle: BattleConfig;
  playerNinjas: NinjaInstance[];
  beast: TailedBeast;
  beastPlus: number;
  lang?: 'en' | 'uk';
  onFinish: (won: boolean, rewardGold: number, rewardGems: number, dmgDealt: number, turnCount?: number) => void;
  onClose: () => void;
}

export const BattleArena: React.FC<BattleArenaProps> = ({
  battle,
  playerNinjas,
  beast,
  beastPlus,
  lang = 'uk',
  onFinish,
  onClose,
}) => {
  const [allies, setAllies] = useState<Fighter[]>(() =>
    buildAllies(playerNinjas, battle.allySlots, battle.formation)
  );
  const [enemies, setEnemies] = useState<Fighter[]>(() => buildEnemies(battle, playerNinjas));

  const [turn, setTurn] = useState(1);
  const [activeActorKey, setActiveActorKey] = useState<string | null>(null);
  const [speed, setSpeed] = useState<1 | 2 | 3>(1);
  const [autoMode, setAutoMode] = useState(true);
  const [beastGauge, setBeastGauge] = useState(65);
  const [shaking, setShaking] = useState(false);
  const [totalDmgDealt, setTotalDmgDealt] = useState(0);
  const [damageByHero, setDamageByHero] = useState<Record<string, HeroStatsEntry>>({});
  const [logs, setLogs] = useState<string[]>([
    lang === 'uk'
      ? `${t(battle.title, lang)} розпочато! Порядок ходів за SPD · ліміт 15 раундів.`
      : `${battle.title} started! SPD turn order active · 15-round limit.`,
  ]);
  const [floats, setFloats] = useState<FloatingNum[]>([]);
  const [result, setResult] = useState<'active' | 'won' | 'lost'>('active');
  const [timeoutLost, setTimeoutLost] = useState(false);
  const [subModal, setSubModal] = useState<'none' | 'buffs' | 'rules' | 'rewards' | 'stats'>('none');
  const [incomingBossBanner, setIncomingBossBanner] = useState(
    Boolean(battle.isGuildBoss || battle.title.includes('Boss') || battle.title.includes('Stage'))
  );
  const [activeJutsuBanner, setActiveJutsuBanner] = useState<{
    tid: string;
    casterName: string;
    skillName: string;
    isEnemy: boolean;
  } | null>(null);

  useEffect(() => {
    if (!incomingBossBanner) return;
    const timerId = window.setTimeout(() => setIncomingBossBanner(false), 1600);
    return () => window.clearTimeout(timerId);
  }, [incomingBossBanner]);

  const floatId = useRef(1);
  const alliesRef = useRef(allies);
  const enemiesRef = useRef(enemies);
  const beastGaugeRef = useRef(beastGauge);
  const turnRef = useRef(turn);
  const resultRef = useRef(result);
  const turnQueueRef = useRef<string[]>([]);
  const timeoutsRef = useRef<number[]>([]);

  alliesRef.current = allies;
  enemiesRef.current = enemies;
  beastGaugeRef.current = beastGauge;
  turnRef.current = turn;
  resultRef.current = result;

  const scheduleTimeout = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timeoutsRef.current = timeoutsRef.current.filter((tId) => tId !== id);
      fn();
    }, ms);
    timeoutsRef.current.push(id);
  };

  useEffect(() => {
    return () => {
      timeoutsRef.current.forEach((id) => window.clearTimeout(id));
      timeoutsRef.current = [];
    };
  }, []);

  const pushFloats = (items: FloatingCallout[]) => {
    if (!items.length) return;
    const mapped = items.map((item) => ({ ...item, id: floatId.current++ }));
    setFloats((prev) => [...prev.slice(-8), ...mapped]);
    const ids = new Set(mapped.map((m) => m.id));
    scheduleTimeout(() => {
      setFloats((prev) => prev.filter((f) => !ids.has(f.id)));
    }, 920);
  };

  const triggerShake = () => {
    setShaking(true);
    scheduleTimeout(() => setShaking(false), 230);
  };

  const mergeHeroStats = (updates: Record<string, Partial<HeroStatsEntry>>) => {
    const entries = Object.entries(updates);
    if (!entries.length) return;
    setDamageByHero((prev) => {
      const next = { ...prev };
      entries.forEach(([key, delta]) => {
        const cur = next[key] || {
          tid: delta.tid || '',
          name: delta.name || '',
          dmg: 0,
          heal: 0,
          shielded: 0,
        };
        next[key] = {
          tid: cur.tid || delta.tid || '',
          name: cur.name || delta.name || '',
          dmg: cur.dmg + (delta.dmg || 0),
          heal: cur.heal + (delta.heal || 0),
          shielded: cur.shielded + (delta.shielded || 0),
        };
      });
      return next;
    });
  };

  const applyTurnOutcome = (res: ReturnType<typeof executeUnitTurn>) => {
    setAllies(res.allies);
    setEnemies(res.enemies);
    if (res.dmgDealtByAllies > 0) setTotalDmgDealt((d) => d + res.dmgDealtByAllies);
    if (res.beastGaugeDelta > 0) setBeastGauge((g) => Math.min(100, g + res.beastGaugeDelta));
    mergeHeroStats(res.heroStatUpdates);
    pushFloats(res.floats);
    if (res.logs.length) setLogs((prev) => [...res.logs.slice().reverse(), ...prev].slice(0, 12));
    if (res.shake) triggerShake();
    if (res.sound === 'ultimate') sfx.ultimate();
    else if (res.sound === 'heal') sfx.heal();
    else if (res.sound === 'hit') sfx.hit();
    else if (res.sound === 'slash') sfx.slash();

    if (res.jutsuBanner) {
      setActiveJutsuBanner(res.jutsuBanner);
      scheduleTimeout(() => setActiveJutsuBanner(null), 920);
    }

    scheduleTimeout(() => {
      setAllies((prev) => prev.map((a) => ({ ...a, hitFlash: false, lunging: false })));
      setEnemies((prev) => prev.map((e) => ({ ...e, hitFlash: false, lunging: false })));
      setActiveActorKey(null);
    }, 180);
  };

  const castManualUltimate = (allyKey: string) => {
    if (resultRef.current !== 'active') return;
    const caster = alliesRef.current.find((a) => a.key === allyKey);
    if (!caster || caster.hp <= 0 || caster.chakra < 100) return;
    if (caster.buffs.some((b) => b.id === 'silence')) {
      pushFloats([{ text: lang === 'uk' ? '🤐 МОВЧАННЯ!' : '🤐 SILENCED!', side: 'ally', kind: 'cc' }]);
      return;
    }
    setActiveActorKey(allyKey);
    const res = executeUnitTurn(allyKey, alliesRef.current, enemiesRef.current, lang, true, true);
    applyTurnOutcome(res);
  };

  const castBeast = () => {
    if (resultRef.current !== 'active' || beastGaugeRef.current < 100) return;
    sfx.ultimate();
    triggerShake();
    setBeastGauge(0);
    const bRes = executeBeastAttack(enemiesRef.current, beast, beastPlus, lang);
    setEnemies(bRes.enemies);
    setTotalDmgDealt((d) => d + bRes.totalDmg);
    pushFloats([bRes.floatCallout]);
    setLogs((prev) => [bRes.log, ...prev].slice(0, 12));
    scheduleTimeout(() => {
      setEnemies((prev) => prev.map((e) => ({ ...e, hitFlash: false })));
    }, 200);
  };

  const handleSkipBattle = () => {
    if (resultRef.current !== 'active') return;
    sfx.ultimate();
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current = [];
    setActiveJutsuBanner(null);
    setActiveActorKey(null);

    const sim = simulateRemainingBattle(
      alliesRef.current,
      enemiesRef.current,
      turnRef.current,
      beastGaugeRef.current,
      beast,
      beastPlus,
      lang
    );

    setAllies(sim.allies);
    setEnemies(sim.enemies);
    setTurn(sim.finalRound);
    setBeastGauge(sim.beastGauge);
    setTotalDmgDealt((d) => d + sim.totalDmgDealt);
    mergeHeroStats(sim.damageByHero);
    setLogs((prev) => [...sim.logs, ...prev].slice(0, 12));
    setTimeoutLost(!sim.won && sim.allies.some((a) => a.hp > 0) && sim.finalRound >= 15);
    setResult(sim.won ? 'won' : 'lost');
    if (sim.won) sfx.victory();
    else sfx.defeat();
  };

  useEffect(() => {
    if (result !== 'active') return;
    const intervalMs = speed === 3 ? 340 : speed === 2 ? 620 : 1020;

    const timer = window.setInterval(() => {
      if (resultRef.current !== 'active') return;

      const curAllies = alliesRef.current;
      const curEnemies = enemiesRef.current;
      const livingEnemies = curEnemies.filter((e) => e.hp > 0);
      const livingAllies = curAllies.filter((a) => a.hp > 0);

      if (livingEnemies.length === 0) {
        setResult('won');
        sfx.victory();
        return;
      }
      if (livingAllies.length === 0) {
        setResult('lost');
        sfx.defeat();
        return;
      }

      if (autoMode && beastGaugeRef.current >= 100) {
        castBeast();
        return;
      }

      // Refill queue if empty (start of round or advancing round)
      while (turnQueueRef.current.length > 0) {
        const candidate = turnQueueRef.current[0];
        const alive = [...curAllies, ...curEnemies].some((f) => f.key === candidate && f.hp > 0);
        if (alive) break;
        turnQueueRef.current.shift();
      }

      if (turnQueueRef.current.length === 0) {
        if (turnRef.current >= 15) {
          setTimeoutLost(true);
          setResult('lost');
          sfx.defeat();
          return;
        }
        const nextRound = turnRef.current + 1;
        setTurn(nextRound);
        turnQueueRef.current = computeTurnOrderKeys(curAllies, curEnemies);
      }

      const nextKey = turnQueueRef.current.shift();
      if (!nextKey) return;

      setActiveActorKey(nextKey);
      const res = executeUnitTurn(nextKey, curAllies, curEnemies, lang, autoMode, false);
      applyTurnOutcome(res);
    }, intervalMs);

    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result, speed, autoMode, lang]);

  // Initialize Round 1 SPD Queue on mount
  useEffect(() => {
    turnQueueRef.current = computeTurnOrderKeys(allies, enemies);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (result !== 'active') return;
    if (enemies.every((e) => e.hp <= 0)) {
      setResult('won');
      sfx.victory();
    } else if (allies.every((a) => a.hp <= 0)) {
      setResult('lost');
      sfx.defeat();
    }
  }, [allies, enemies, result]);

  // Compute visible SPD Turn Order bar
  const spdOrderPreview = useMemo(() => {
    return [...allies.filter((a) => a.hp > 0), ...enemies.filter((e) => e.hp > 0)]
      .sort((a, b) => (b.spd !== a.spd ? b.spd - a.spd : a.isEnemy ? 1 : -1))
      .slice(0, 6);
  }, [allies, enemies]);

  const rewardGold = (battle.bossLv ? 55000 + battle.bossLv * 12000 : 85000) + turn * 2500;
  const rewardGems = battle.isGuildBoss ? 140 + (battle.bossLv || 1) * 10 : battle.isClanWar ? 220 : 120;

  // Map units to exact fixed 0..8 grid cells (dead front tanks remain in place!)
  const allyGrid = Array.from({ length: 9 }, (_, idx) => allies.find((a) => a.slotIdx === idx) || null);
  const enemyGrid = Array.from({ length: 9 }, (_, idx) => enemies.find((e) => e.slotIdx === idx) || null);

  const floatColorClass = (kind: FloatingCallout['kind']) => {
    switch (kind) {
      case 'crit':
        return 'text-[#ff4d4f] text-sm sm:text-base bg-black/75 px-1.5 rounded border border-amber-400/80';
      case 'heal':
        return 'text-emerald-300 text-sm';
      case 'shield':
        return 'text-cyan-300 text-xs bg-black/65 px-1 rounded border border-cyan-400/50';
      case 'dot':
        return 'text-orange-300 text-xs';
      case 'cc':
      case 'dodge':
        return 'text-sky-200 text-xs bg-black/75 px-1.5 rounded border border-sky-400/60';
      default:
        return 'text-white text-xs sm:text-sm';
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/88 flex items-center justify-center p-1 sm:p-3">
      <div
        className={`w-full max-w-[460px] rounded-2xl border-2 border-[#f7c948] bg-[#120b0c] text-white shadow-2xl overflow-hidden flex flex-col max-h-[96dvh] ${
          shaking ? 'animate-hit-shake' : ''
        }`}
      >
        {/* TOP ARENA HEADER BAR */}
        <div className="px-2 py-1.5 bg-gradient-to-b from-[#2b1812] to-[#170e0b] border-b border-[#8c5d30] space-y-1 shrink-0">
          <div className="flex items-center justify-between gap-1">
            <div className="min-w-0">
              <div className="text-[11px] font-extrabold text-[#f7c948] truncate">{t(battle.title, lang)}</div>
              <div className="flex items-center gap-1.5 text-[10px] font-black text-white font-num">
                <span>{t(`Turn ${turn}/15`, lang)}</span>
                {battle.conditionLabel && (
                  <span className="px-1.5 py-0.2 rounded bg-amber-900/80 border border-amber-400/50 text-[#ffe799] text-[8.5px] truncate max-w-[140px]">
                    {battle.conditionLabel}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => {
                  sfx.tap();
                  setSubModal(subModal === 'buffs' ? 'none' : 'buffs');
                }}
                className="min-h-[30px] px-1.5 rounded-lg bg-[#2e2018] border border-[#c48e44] text-[9.5px] font-extrabold text-[#ffe799] active:scale-95"
              >
                {t('Buffs', lang)}
              </button>
              <button
                onClick={() => {
                  sfx.tap();
                  setSubModal(subModal === 'rules' ? 'none' : 'rules');
                }}
                className="min-h-[30px] px-1.5 rounded-lg bg-[#2e2018] border border-[#c48e44] text-[9.5px] font-extrabold text-[#ffe799] active:scale-95"
              >
                📖
              </button>
              <button
                onClick={() => {
                  sfx.tap();
                  setSpeed((s) => (s === 1 ? 2 : s === 2 ? 3 : 1));
                }}
                className="min-h-[30px] px-2 rounded-lg border border-amber-400/80 bg-amber-950/85 text-[10.5px] font-black text-[#f7c948] font-num active:scale-95"
              >
                x{speed}
              </button>
              <button
                onClick={() => {
                  sfx.tap();
                  setAutoMode((a) => !a);
                }}
                className={`min-h-[30px] px-1.5 rounded-lg border text-[9.5px] font-extrabold active:scale-95 ${
                  autoMode
                    ? 'border-emerald-400 bg-emerald-700/85 text-white'
                    : 'border-stone-500 bg-stone-800/85 text-stone-300'
                }`}
              >
                {autoMode ? t('Auto', lang) : t('Manual', lang)}
              </button>
              {result === 'active' && (
                <button
                  onClick={handleSkipBattle}
                  className="min-h-[30px] px-2 rounded-lg bg-gradient-to-b from-[#479bff] to-[#1c58b3] border border-[#ffd86b] text-[9.5px] font-black text-white active:scale-95"
                >
                  ⏭️ {t('Skip', lang)}
                </button>
              )}
              <button
                onClick={onClose}
                aria-label={t('Retreat', lang)}
                className="min-h-[30px] min-w-[28px] rounded-lg bg-red-800/85 border border-red-400/60 text-xs font-bold"
              >
                ✕
              </button>
            </div>
          </div>

          {/* SPD TURN ORDER BAR */}
          <div className="flex items-center gap-1 bg-black/50 rounded-lg px-2 py-0.5 text-[8.5px] overflow-x-auto no-scrollbar">
            <span className="font-extrabold text-[#f7c948] shrink-0">
              {lang === 'uk' ? 'Черга SPD:' : 'SPD Order:'}
            </span>
            {spdOrderPreview.map((u) => (
              <span
                key={u.key}
                className={`inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded border shrink-0 font-num ${
                  activeActorKey === u.key
                    ? 'bg-amber-500 text-black border-white font-black'
                    : u.isEnemy
                      ? 'bg-red-950/75 text-red-200 border-red-500/40'
                      : 'bg-emerald-950/75 text-emerald-200 border-emerald-500/40'
                }`}
              >
                <span>{tName(u.tid, u.name, lang).split(' ')[0]}</span>
                <span className="opacity-75">{u.spd}</span>
              </span>
            ))}
          </div>
        </div>

        {/* BATTLE STAGE WITH FIXED 3x3 BATTLEFIELD */}
        <div className="relative flex-1 min-h-[365px] flex flex-col justify-between p-2 overflow-hidden bg-[#180d0d]">
          <img
            src={BATTLE_BG_URL}
            alt="Battle Arena Stage"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-55 pointer-events-none select-none"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-black/25 to-black/85 pointer-events-none" />

          {/* Towering Tailed Beast Spirit Behind Ally Squad */}
          <div className="pointer-events-none absolute left-2 top-6 opacity-40 z-0">
            <div className="rounded-full overflow-hidden border-2 border-[#f7c948]/50">
              <BeastArt id={beast.id} size={86} fallbackEmoji={beast.art} />
            </div>
          </div>

          {/* INCOMING BOSS WARNING BANNER */}
          {incomingBossBanner && result === 'active' && (
            <div className="pointer-events-none absolute inset-x-0 top-1/3 z-30 flex items-center justify-center animate-pulse">
              <div className="w-full bg-gradient-to-r from-transparent via-red-900/90 to-transparent border-y border-amber-400/80 py-1.5 text-center shadow-[0_0_24px_rgba(220,38,38,0.85)]">
                <div className="font-display font-black text-base tracking-widest text-[#ffd966]">
                  ⚠️ {t('Incoming Boss', lang)}
                </div>
              </div>
            </div>
          )}

          {/* JUTSU PORTRAIT CUT-IN CALLOUT */}
          {activeJutsuBanner && result === 'active' && (
            <div
              className={`pointer-events-none absolute top-3 z-35 flex items-center gap-2 px-2 py-1 rounded-xl border-2 border-[#f7c948] shadow-xl bg-gradient-to-r ${
                activeJutsuBanner.isEnemy
                  ? 'right-2 from-[#4a0c0c]/95 to-[#1a0505]/95'
                  : 'left-2 from-[#0e3252]/95 to-[#091826]/95'
              }`}
            >
              <div className="w-9 h-9 rounded-lg overflow-hidden border border-[#f7c948] shrink-0">
                <ShinobiPortrait id={activeJutsuBanner.tid} size={36} />
              </div>
              <div className="leading-tight">
                <div className="text-[8.5px] font-bold text-[#ffe799]">{activeJutsuBanner.casterName}</div>
                <div className="font-display font-black text-[11px] text-white">{activeJutsuBanner.skillName}</div>
              </div>
            </div>
          )}

          {/* Floating Damage / Crit / Shield / DoT / Heal / CC Callouts */}
          <div className="pointer-events-none absolute inset-x-0 top-12 flex justify-between px-3 z-30">
            <div className="flex flex-col gap-1 items-start w-[47%]">
              {floats
                .filter((f) => f.side === 'ally')
                .map((f) => (
                  <div key={f.id} className="animate-float-dmg flex flex-col items-start">
                    {f.statusTag && (
                      <span className="text-[8.5px] font-black px-1 py-0.2 rounded bg-black/80 text-sky-300 border border-sky-400/40">
                        {f.statusTag}
                      </span>
                    )}
                    <span className={`font-num font-black ${floatColorClass(f.kind)}`}>{f.text}</span>
                  </div>
                ))}
            </div>
            <div className="flex flex-col gap-1 items-end w-[47%]">
              {floats
                .filter((f) => f.side === 'enemy')
                .map((f) => (
                  <div key={f.id} className="animate-float-dmg flex flex-col items-end">
                    {f.statusTag && (
                      <span className="text-[8.5px] font-black px-1 py-0.2 rounded bg-black/80 text-amber-300 border border-amber-400/40">
                        {f.statusTag}
                      </span>
                    )}
                    <span className={`font-num font-black ${floatColorClass(f.kind)}`}>{f.text}</span>
                  </div>
                ))}
            </div>
          </div>

          {/* FIXED 3x3 BATTLEFIELD: ALLIES [Back|Mid|Front] vs ENEMIES [Front|Mid|Back] */}
          <div className="relative z-10 grid grid-cols-2 gap-1.5 items-center my-auto">
            {/* ALLIES 3x3 GRID */}
            <div className="space-y-1">
              <div className="grid grid-cols-3 gap-1 text-center text-[8px] font-black text-emerald-300/90">
                <span>{lang === 'uk' ? 'Зад' : 'Back'}</span>
                <span>{lang === 'uk' ? 'Сер' : 'Mid'}</span>
                <span>{lang === 'uk' ? 'Перед' : 'Front'}</span>
              </div>
              <div className="grid grid-cols-3 gap-1">
                {allyGrid.map((a, cellIdx) => {
                  if (!a) {
                    return (
                      <div
                        key={`ally_empty_${cellIdx}`}
                        className="h-[82px] rounded-lg border border-dashed border-white/10 bg-black/15"
                      />
                    );
                  }
                  const hpPct = Math.max(0, Math.round((a.hp / a.maxHp) * 100));
                  const shieldPct = Math.min(100, Math.round((a.shieldHp / a.maxHp) * 100));
                  const silenced = a.buffs.some((b) => b.id === 'silence');
                  const ready = a.hp > 0 && a.chakra >= 100 && !silenced;
                  const isActive = activeActorKey === a.key;
                  return (
                    <button
                      key={a.key}
                      onClick={() => castManualUltimate(a.key)}
                      disabled={!ready || result !== 'active'}
                      className={`relative h-[82px] flex flex-col items-center justify-between p-0.5 rounded-lg transition-transform ${
                        a.lunging ? 'translate-x-1.5' : ''
                      } ${
                        isActive
                          ? 'ring-2 ring-white bg-amber-500/25'
                          : ready
                            ? 'bg-amber-500/20 ring-1 ring-[#f7c948] cursor-pointer'
                            : 'bg-black/35'
                      }`}
                    >
                      <div className="w-full flex items-center justify-between text-[7.5px] font-num px-0.5">
                        <span className="bg-black/80 px-0.5 rounded text-amber-200 font-bold">{a.level}</span>
                        <span>{FACTIONS[a.faction].icon}</span>
                      </div>

                      <div className="w-full space-y-0.5 px-0.5">
                        <div className="relative w-full h-1.5 bg-stone-900 rounded-full overflow-hidden border border-black">
                          <div
                            className="h-full bg-gradient-to-r from-emerald-500 to-lime-400 transition-all duration-200"
                            style={{ width: `${hpPct}%` }}
                          />
                          {shieldPct > 0 && (
                            <div
                              className="absolute inset-y-0 left-0 bg-cyan-300/85 border-r border-white"
                              style={{ width: `${shieldPct}%` }}
                            />
                          )}
                        </div>
                        <div className="w-full h-1 bg-stone-900 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all duration-200 ${
                              ready
                                ? 'bg-gradient-to-r from-amber-400 to-yellow-200'
                                : 'bg-gradient-to-r from-sky-500 to-cyan-300'
                            }`}
                            style={{ width: `${Math.min(100, a.chakra)}%` }}
                          />
                        </div>
                      </div>

                      <ShinobiSprite
                        id={a.tid}
                        facing="right"
                        height={44}
                        ready={ready}
                        hitFlash={a.hitFlash}
                        isDead={a.hp <= 0}
                      />

                      <div className="flex items-center justify-center gap-0.5 min-h-[11px] max-w-full overflow-hidden">
                        {a.hp <= 0 ? (
                          <span className="text-[8px] font-black text-stone-400">✖</span>
                        ) : (
                          a.buffs.slice(0, 3).map((b) => (
                            <span
                              key={b.id}
                              title={`${t(b.label, lang)} (${b.turns}T)`}
                              className="text-[8px] leading-none"
                            >
                              {b.icon}
                            </span>
                          ))
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ENEMIES 3x3 GRID */}
            <div className="space-y-1">
              <div className="grid grid-cols-3 gap-1 text-center text-[8px] font-black text-red-300/90">
                <span>{lang === 'uk' ? 'Перед' : 'Front'}</span>
                <span>{lang === 'uk' ? 'Сер' : 'Mid'}</span>
                <span>{lang === 'uk' ? 'Зад' : 'Back'}</span>
              </div>
              <div className="grid grid-cols-3 gap-1">
                {enemyGrid.map((e, cellIdx) => {
                  if (!e) {
                    return (
                      <div
                        key={`enemy_empty_${cellIdx}`}
                        className="h-[82px] rounded-lg border border-dashed border-white/10 bg-black/15"
                      />
                    );
                  }
                  const hpPct = Math.max(0, Math.round((e.hp / e.maxHp) * 100));
                  const shieldPct = Math.min(100, Math.round((e.shieldHp / e.maxHp) * 100));
                  const isActive = activeActorKey === e.key;
                  return (
                    <div
                      key={e.key}
                      className={`relative h-[82px] flex flex-col items-center justify-between p-0.5 rounded-lg transition-transform ${
                        e.lunging ? '-translate-x-1.5' : ''
                      } ${isActive ? 'ring-2 ring-white bg-red-600/25' : 'bg-black/35'}`}
                    >
                      <div className="w-full flex items-center justify-between text-[7.5px] font-num px-0.5">
                        <span>{FACTIONS[e.faction].icon}</span>
                        <span className="bg-black/80 px-0.5 rounded text-red-200 font-bold">{e.level}</span>
                      </div>

                      <div className="w-full space-y-0.5 px-0.5">
                        <div className="relative w-full h-1.5 bg-stone-900 rounded-full overflow-hidden border border-black">
                          <div
                            className="h-full bg-gradient-to-r from-red-600 to-orange-400 transition-all duration-200"
                            style={{ width: `${hpPct}%` }}
                          />
                          {shieldPct > 0 && (
                            <div
                              className="absolute inset-y-0 left-0 bg-cyan-300/85 border-r border-white"
                              style={{ width: `${shieldPct}%` }}
                            />
                          )}
                        </div>
                        <div className="w-full h-1 bg-stone-900 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-purple-500 to-fuchsia-300 transition-all duration-200"
                            style={{ width: `${Math.min(100, e.chakra)}%` }}
                          />
                        </div>
                      </div>

                      <ShinobiSprite
                        id={e.tid}
                        facing="left"
                        height={44}
                        hitFlash={e.hitFlash}
                        isDead={e.hp <= 0}
                      />

                      <div className="flex items-center justify-center gap-0.5 min-h-[11px] max-w-full overflow-hidden">
                        {e.hp <= 0 ? (
                          <span className="text-[8px] font-black text-stone-400">✖</span>
                        ) : (
                          e.buffs.slice(0, 3).map((b) => (
                            <span
                              key={b.id}
                              title={`${t(b.label, lang)} (${b.turns}T)`}
                              className="text-[8px] leading-none"
                            >
                              {b.icon}
                            </span>
                          ))
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* BOTTOM TAILED BEAST TRIGGER & LIVE COMBAT LOG */}
          <div className="relative z-10 flex items-center gap-2 bg-black/75 border border-[#8c5d30] rounded-xl p-1.5">
            <button
              onClick={castBeast}
              disabled={beastGauge < 100 || result !== 'active'}
              className={`min-h-[40px] px-2 rounded-xl border font-bold text-[10px] shrink-0 flex items-center gap-1.5 transition-all ${
                beastGauge >= 100 && result === 'active'
                  ? 'bg-gradient-to-b from-orange-500 to-red-700 border-[#f7c948] text-white active:scale-95'
                  : 'bg-stone-900 border-stone-600 text-stone-300'
              }`}
            >
              <div className="w-6 h-6 rounded-full overflow-hidden border border-[#f7c948]">
                <BeastArt id={beast.id} size={24} fallbackEmoji={beast.art} />
              </div>
              <span className="font-num">{beastGauge >= 100 ? (lang === 'uk' ? 'ЗВІР!' : 'UNLEASH!') : `${beastGauge}%`}</span>
            </button>
            <div className="flex-1 text-[10px] text-amber-100/95 leading-snug max-h-10 overflow-y-auto no-scrollbar">
              {logs[0]}
            </div>
          </div>

          {/* SUB-MODAL: BUFFS / RULES / REWARDS / STATS */}
          {subModal !== 'none' && (
            <div
              onClick={() => setSubModal('none')}
              className="absolute inset-0 z-40 bg-black/82 flex items-center justify-center p-2.5"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-h-[86%] overflow-y-auto bg-[#f5e7cb] text-[#2b190d] border-2 border-[#8c5d30] rounded-2xl p-3 space-y-2.5 text-xs"
              >
                <div className="flex items-center justify-between border-b border-[#cbb68f] pb-1.5">
                  <div className="flex gap-1">
                    {(['buffs', 'rules', 'stats'] as const).map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setSubModal(tab)}
                        className={`px-2 py-1 rounded-lg text-[10px] font-extrabold ${
                          subModal === tab ? 'bg-[#5c210e] text-[#f7c948]' : 'bg-[#e6d2ae] text-[#5c210e]'
                        }`}
                      >
                        {tab === 'buffs'
                          ? t('Buff Overview', lang)
                          : tab === 'rules'
                            ? t('Battle Rules', lang)
                            : t('Statistics', lang)}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => setSubModal('none')}
                    className="w-6 h-6 rounded-full bg-red-700 text-white font-black text-[11px]"
                  >
                    ✕
                  </button>
                </div>

                {subModal === 'rules' ? (
                  <div className="space-y-2 text-[10.5px] leading-snug">
                    <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2 space-y-1">
                      <b className="text-[#5c210e]">
                        {lang === 'uk' ? '1. Позиції (3×3 · до 6 бійців) та Цілі' : '1. Positions (3×3 · max 6) & Targeting'}
                      </b>
                      <p>
                        {lang === 'uk'
                          ? 'Колони: Зад | Сер | Перед (зліва союзники, справа вороги). Загиблий танк лишається на своєму місці — союзники не зсуваються. Звичайні атаки бʼють найближчого в передньому ряду; асасини бʼють задній ряд; маги — по ряду або масово.'
                          : 'Columns: Back | Mid | Front. Fallen tanks stay in their fixed slots — rear units never shift forward. Standard hits target frontmost enemy in lane; assassins hit Back row; mages hit rows/all.'}
                      </p>
                    </div>
                    <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2 space-y-1">
                      <b className="text-[#5c210e]">
                        {lang === 'uk' ? '2. Черговість ходів (SPD) і Енергія' : '2. SPD Turn Order & Energy'}
                      </b>
                      <p>
                        {lang === 'uk'
                          ? 'Щораунду (1–15) усі живі бійці ходять за параметром SPD. Старт: 50 Чакри, удар +25, отримана шкода +15, вбивство +25. Ульта при 100. Якщо за 15 ходів вороги живі — поразка.'
                          : 'Each round (1–15), all living units act by SPD descending. Start: 50 Energy, +25 attack, +15 taking DMG, +25 kill. Ultimate costs 100. Surviving enemies past Turn 15 = defeat.'}
                      </p>
                    </div>
                    <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2 space-y-1">
                      <b className="text-[#5c210e]">
                        {lang === 'uk' ? '3. Формули, Щит та Статуси' : '3. Stats, Shield & Statuses'}
                      </b>
                      <p>
                        {lang === 'uk'
                          ? 'Враховуються HP, ATK, DEF, SPD, Crit Rate/DMG, Влучність і Опір. 🛡️ Щит поглинає шкоду ДО зняття HP. Статуси: 💔 Кровотеча, ☠️ Отрута (-35% лікування), 🔥 Горіння, 💫 Стан, ❄️ Заморозка (+12% шкоди), 🤐 Мовчання (блокує Ульту).'
                          : 'Uses HP, ATK, DEF, SPD, Crit Rate/DMG, Accuracy & Dodge/Resist. 🛡️ Shield absorbs DMG before HP. Statuses: 💔 Bleed, ☠️ Poison (-35% heal), 🔥 Burn, 💫 Stun, ❄️ Freeze (+12% DMG taken), 🤐 Silence (blocks Ult).'}
                      </p>
                    </div>
                    <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2">
                      <b className="text-[#5c210e]">{lang === 'uk' ? 'Довідник ефектів:' : 'Status Legend:'}</b>
                      <div className="grid grid-cols-2 gap-1 mt-1 text-[9.5px]">
                        {Object.values(BUFF_CATALOG).map((b) => (
                          <div key={b.id} className="truncate">
                            {b.icon} <b>{t(b.label, lang)}</b>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : subModal === 'stats' ? (
                  <div className="space-y-2">
                    {allies.map((a) => {
                      const entry = damageByHero[a.key] || { dmg: 0, heal: 0, shielded: 0 };
                      const maxVal = Math.max(1, totalDmgDealt);
                      const pct = Math.min(100, Math.round((entry.dmg / maxVal) * 100));
                      return (
                        <div key={a.key} className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2 flex items-center gap-2">
                          <div className="rounded overflow-hidden border border-[#8c5d30] shrink-0">
                            <ShinobiPortrait id={a.tid} size={34} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between text-[10.5px] font-bold">
                              <span className="truncate">{tName(a.tid, a.name, lang)}</span>
                              <span className="font-num text-red-700">{fmtNum(entry.dmg)}</span>
                            </div>
                            <div className="h-1.5 bg-stone-300 rounded-full overflow-hidden mt-1">
                              <div className="h-full bg-gradient-to-r from-red-500 to-amber-500" style={{ width: `${pct}%` }} />
                            </div>
                            {(entry.heal > 0 || entry.shielded > 0) && (
                              <div className="text-[9px] text-emerald-700 font-num mt-0.5 flex gap-2">
                                {entry.heal > 0 && <span>💚 +{fmtNum(entry.heal)}</span>}
                                {entry.shielded > 0 && <span className="text-sky-700">🛡️ +{fmtNum(entry.shielded)}</span>}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="font-extrabold text-[11px] text-emerald-800">
                      {lang === 'uk' ? 'Параметри та статуси союзників' : 'Allies Stats & Active Statuses'}
                    </div>
                    {allies
                      .filter((a) => a.hp > 0)
                      .map((a) => (
                        <div key={a.key} className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2 flex items-start gap-2">
                          <div className="rounded overflow-hidden border border-[#8c5d30] shrink-0">
                            <ShinobiPortrait id={a.tid} size={32} />
                          </div>
                          <div className="flex-1 space-y-0.5">
                            <div className="font-extrabold text-[11px] flex justify-between">
                              <span>{tName(a.tid, a.name, lang)}</span>
                              <span className="font-num text-[9.5px] text-amber-800">
                                SPD {a.spd} · DEF {a.def}
                              </span>
                            </div>
                            <div className="text-[9.5px] font-num text-stone-600">
                              HP {fmtNum(a.hp)}/{fmtNum(a.maxHp)} {a.shieldHp > 0 ? `· 🛡️ ${fmtNum(a.shieldHp)}` : ''} · ⚡ {a.chakra}%
                            </div>
                            {a.buffs.length > 0 && (
                              <div className="flex flex-wrap gap-1 pt-0.5">
                                {a.buffs.map((b) => (
                                  <span key={b.id} className="text-[9px] px-1 rounded bg-amber-100 border border-amber-400">
                                    {b.icon} {t(b.label, lang)} ({b.turns}T)
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}

                    <div className="font-extrabold text-[11px] text-red-800 pt-1">
                      {lang === 'uk' ? 'Статуси ворогів' : 'Enemy Status & Debuffs'}
                    </div>
                    {enemies
                      .filter((e) => e.hp > 0)
                      .map((e) => (
                        <div key={e.key} className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2 flex items-start gap-2">
                          <div className="rounded overflow-hidden border border-red-700 shrink-0">
                            <ShinobiPortrait id={e.tid} size={32} />
                          </div>
                          <div className="flex-1 space-y-0.5">
                            <div className="font-extrabold text-[11px] flex justify-between">
                              <span>{tName(e.tid, e.name, lang)}</span>
                              <span className="font-num text-[9.5px] text-red-800">SPD {e.spd}</span>
                            </div>
                            <div className="text-[9.5px] font-num text-stone-600">
                              HP {fmtNum(e.hp)}/{fmtNum(e.maxHp)} {e.shieldHp > 0 ? `· 🛡️ ${fmtNum(e.shieldHp)}` : ''}
                            </div>
                            {e.buffs.length > 0 && (
                              <div className="flex flex-wrap gap-1 pt-0.5">
                                {e.buffs.map((b) => (
                                  <span key={b.id} className="text-[9px] px-1 rounded bg-rose-100 border border-rose-400">
                                    {b.icon} {t(b.label, lang)} ({b.turns}T)
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* VICTORY / DEFEAT BAR */}
        {result !== 'active' ? (
          <div className="p-2.5 bg-gradient-to-b from-[#23150e] to-[#120b09] border-t-2 border-[#f7c948] text-center space-y-2 shrink-0">
            <div className="flex items-center justify-between">
              <div className={`text-base font-display font-black ${result === 'won' ? 'text-[#ffd966]' : 'text-red-400'}`}>
                {result === 'won'
                  ? `🏆 ${t('Challenge succeeded', lang)}`
                  : timeoutLost
                    ? `⏳ ${lang === 'uk' ? 'Ліміт 15 раундів — Поразка' : 'Turn 15 Timeout — Defeat'}`
                    : t('Challenge Failed', lang)}
              </div>
              <button
                onClick={() => {
                  sfx.tap();
                  setSubModal(subModal === 'stats' ? 'none' : 'stats');
                }}
                className="px-2 py-1 rounded-lg bg-[#2e2018] border border-[#f7c948] text-[10px] font-extrabold text-[#ffe799] active:scale-95"
              >
                📊 {t('Statistics', lang)}
              </button>
            </div>

            {result === 'won' ? (
              <>
                <div className="text-[10px] text-stone-300 flex items-center justify-between px-1">
                  <span>{t('Current battle:', lang)} {t(battle.title, lang)}</span>
                  <span className="font-num text-[#ffd966]">
                    {t('Total DMG:', lang)} {fmtNum(totalDmgDealt)} ({turn}/15)
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5 font-num text-[10px]">
                  <div className="bg-[#2a1c14] border border-[#b58442] rounded-lg p-1.5">
                    <div className="text-sm">🪙</div>
                    <div className="font-black text-amber-300">+{fmtNum(rewardGold)}</div>
                  </div>
                  <div className="bg-[#2a1c14] border border-[#b58442] rounded-lg p-1.5">
                    <div className="text-sm">💎</div>
                    <div className="font-black text-sky-300">+{rewardGems}</div>
                  </div>
                  <div className="bg-[#2a1c14] border border-[#b58442] rounded-lg p-1.5">
                    <div className="text-sm">🔥</div>
                    <div className="font-black text-cyan-300">+{Math.round(turn * 120)}</div>
                  </div>
                  <div className="bg-[#2a1c14] border border-[#b58442] rounded-lg p-1.5">
                    <div className="text-sm">⭐</div>
                    <div className="font-black text-purple-300">+350 EXP</div>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-[11px] text-amber-100/90 font-num">
                {t('Upgrade your Ninjas or adjust your 3×3 Lineup and retry.', lang)}
              </div>
            )}

            <button
              onClick={() => onFinish(result === 'won', rewardGold, rewardGems, totalDmgDealt, turn)}
              className="w-full min-h-[40px] rounded-xl bg-gradient-to-b from-[#ffcf40] to-[#d47e00] border border-[#fff3b0] font-extrabold text-sm text-[#3a1900] active:scale-[0.98]"
            >
              {result === 'won' ? t('Confirm', lang) : t('Return', lang)}
            </button>
          </div>
        ) : (
          <div className="px-3 py-1 bg-black/80 border-t border-[#8c5d30]/60 flex items-center justify-between text-[10px] text-amber-200 shrink-0">
            <span className="truncate font-num">
              {t('Your Squad', lang)} ({allies.filter((a) => a.hp > 0).length}/{allies.length})
            </span>
            <span className="px-2 py-0.5 rounded bg-gradient-to-r from-red-700 to-amber-600 font-display font-black text-white text-[9px]">
              VS
            </span>
            <span className="truncate font-num">
              {t('Enemy Squad', lang)} ({enemies.filter((e) => e.hp > 0).length}/{enemies.length})
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
