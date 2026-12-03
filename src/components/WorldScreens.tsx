import React, { useEffect, useState } from 'react';
import {
  CLAN_WAR_RIVALS,
  KONOHA_BG_URL,
  NON_PAID_GUILD_BOSS_IDS,
  TAILED_BEASTS,
  TEMPLATES,
  VIP_DATA,
  calcCP,
  fmtNum,
  getStageConfig,
  rollStageGearDrop,
} from '../data/shinobiData';
import { BattleConfig, GameState, ScreenName } from '../types/game';
import { sfx } from '../utils/audio';
import { t, tName } from '../data/translations';
import { BeastArt, GameSvgIcon, ItemSvgIcon, ShinobiModelHero, ShinobiPortrait } from './ShinobiArt';

interface WorldScreensProps {
  state: GameState;
  benefitTab: 'topup' | 'vip' | 'daily' | 'privilege';
  onSetBenefitTab: (tab: 'topup' | 'vip' | 'daily' | 'privilege') => void;
  onNavigate: (screen: ScreenName) => void;
  onStartBattle: (config: BattleConfig | string) => void;
  onUpdateState: (updater: (prev: GameState) => GameState) => void;
  onToast: (msg: string) => void;
  onOpenIdle: () => void;
  onOpenQuests: () => void;
  onOpenModal: (title: string, content: React.ReactNode) => void;
  onCloseModal: () => void;
}

export const ChallengeScreen: React.FC<WorldScreensProps> = ({
  state,
  onNavigate,
  onStartBattle,
  onUpdateState,
  onToast,
  onOpenIdle,
  onOpenQuests,
  onOpenModal,
  onCloseModal,
}) => {
  const lang = state.lang || 'uk';
  const [quickCombatLeft, setQuickCombatLeft] = useState(3);
  const [chestSec, setChestSec] = useState(9);
  const openQuestCount = state.quests.filter((q) => !q.done).length;
  const curStageCfg = getStageConfig(state.player.stage);

  useEffect(() => {
    const id = setInterval(() => {
      setChestSec((s) => (s <= 0 ? 9 : s - 1));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const openQuickCombatModal = () => {
    sfx.tap();
    onOpenModal(
      `⚡ ${t('Quick Combat Privilege', lang)}`,
      <div className="space-y-3 text-xs">
        <div className="bg-gradient-to-r from-[#5c1914] to-[#260c0a] text-white border border-[#f7c948] rounded-xl p-2.5 flex items-center justify-between gap-2">
          <span className="font-bold text-[#ffd966] leading-snug">
            {t('Quick Combat grants 120m of idle income immediately.', lang)}
          </span>
          <span className="px-2 py-1 rounded bg-black/50 border border-[#f7c948] font-num font-black text-[10px] shrink-0 text-emerald-300">
            {t(`Remaining: ${quickCombatLeft} time(s)`, lang)}
          </span>
        </div>

        <div className="space-y-1.5">
          <div className="font-extrabold text-[#5c210e]">{t('Drops of stage monsters:', lang)}</div>
          <div className="grid grid-cols-5 gap-1.5 text-center">
            {[
              { icon: '🗡️', label: lang === 'uk' ? 'Спорядж.' : 'Gear', qty: 'x1' },
              { icon: '🔨', label: lang === 'uk' ? 'Камені' : 'Stones', qty: 'x6' },
              { icon: '📜', label: lang === 'uk' ? 'Сувої' : 'Scrolls', qty: 'x2' },
              { icon: '💊', label: lang === 'uk' ? 'Пігулки' : 'Pills', qty: 'x25' },
              { icon: '🪙', label: lang === 'uk' ? 'Мідь' : 'Copper', qty: '150K' },
            ].map((drop) => (
              <div key={drop.label} className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-1.5 flex flex-col items-center">
                <span className="text-lg leading-none">{drop.icon}</span>
                <span className="text-[9px] font-black text-[#5c210e] mt-1 font-num">{drop.qty}</span>
                <span className="text-[8px] text-amber-900/75 truncate w-full">{drop.label}</span>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={() => {
            if (quickCombatLeft <= 0) {
              return onToast(lang === 'uk' ? 'Сьогодні спроби швидкого бою вичерпані!' : 'No Quick Combat attempts left today!');
            }
            sfx.coin();
            setQuickCombatLeft((c) => Math.max(0, c - 1));
            const droppedGear = rollStageGearDrop(state.player.stage, state.nextGearId || 200, true);
            onUpdateState((prev) => ({
              ...prev,
              player: {
                ...prev.player,
                gold: prev.player.gold + 150000,
                pills: prev.player.pills + 25,
                scrolls: prev.player.scrolls + 2,
                forgeStones: (prev.player.forgeStones || 0) + 6,
              },
              gearInventory: droppedGear ? [droppedGear, ...(prev.gearInventory || [])] : prev.gearInventory || [],
              nextGearId: (prev.nextGearId || 200) + 1,
            }));
            onCloseModal();
            onToast(
              lang === 'uk'
                ? `⚡ Швидкий бій: +150К Міді, +6 Каменів${droppedGear ? ` & ${t(droppedGear.name, lang)}` : ''}!`
                : `⚡ Quick Combat: +150K Copper, +6 Forge Stones${droppedGear ? ` & ${droppedGear.name}` : ''}!`
            );
          }}
          className="w-full min-h-[44px] rounded-xl bg-gradient-to-b from-[#479bff] to-[#1c58b3] border border-[#ffd86b] text-white font-extrabold text-xs active:scale-95"
        >
          {t('Quick Combat (Free)', lang)}
        </button>
      </div>
    );
  };

  const clearedStageCount = Math.max(0, state.player.stage - 1);
  const [sweepLeft, setSweepLeft] = useState(3);

  const openStageSweepModal = () => {
    sfx.tap();
    const targetStage = Math.max(1, clearedStageCount);
    const sweepCfg = getStageConfig(targetStage);
    const sweepGold = Math.round(sweepCfg.rewardGold * 0.85);
    const sweepPills = sweepCfg.rewardPills;
    const sweepStones = sweepCfg.rewardForgeStones;
    const sweepShards = sweepCfg.shardQty;

    onOpenModal(
      `🧹 ${t('Stage Sweep', lang)}`,
      <div className="space-y-3 text-xs">
        <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2.5 flex items-center justify-between gap-2">
          <div>
            <div className="font-extrabold text-[#5c210e]">
              {clearedStageCount > 0
                ? (lang === 'uk' ? `Авто-зачистка пройденого Етапу ${targetStage}` : `Auto-Sweep Cleared Stage ${targetStage}`)
                : (lang === 'uk' ? 'Пройдіть Етап 1 для відкриття зачистки етапів!' : 'Clear Stage 1 first to unlock Stage Sweep!')}
            </div>
            <div className="text-[10px] text-amber-900/75 mt-0.5">
              {lang === 'uk'
                ? 'Миттєвий збір ресурсів та спорядження пройденого етапу.'
                : 'Instant sweep of cleared campaign stages with gear & upgrade drops.'}
            </div>
          </div>
          <span className="px-2 py-1 rounded bg-[#231814] text-[#ffd966] font-num font-black text-[10px] shrink-0">
            {sweepLeft}/3
          </span>
        </div>

        <div className="grid grid-cols-4 gap-1.5 text-center font-num">
          <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2">
            <div className="text-base">🪙</div>
            <div className="font-black text-amber-800">+{fmtNum(sweepGold)}</div>
            <div className="text-[9px] text-stone-600">{t('Copper', lang)}</div>
          </div>
          <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2">
            <div className="text-base">💊</div>
            <div className="font-black text-emerald-700">+{sweepPills}</div>
            <div className="text-[9px] text-stone-600">{t('Pills', lang)}</div>
          </div>
          <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2">
            <div className="text-base">🔨</div>
            <div className="font-black text-sky-700">+{sweepStones}</div>
            <div className="text-[9px] text-stone-600">{lang === 'uk' ? 'Камені' : 'Stones'}</div>
          </div>
          <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2">
            <div className="text-base">🗡️</div>
            <div className="font-black text-purple-700">x1</div>
            <div className="text-[9px] text-stone-600">{t('Gear', lang)}</div>
          </div>
        </div>

        <button
          disabled={clearedStageCount === 0 || sweepLeft <= 0}
          onClick={() => {
            if (clearedStageCount === 0) {
              return onToast(lang === 'uk' ? 'Спочатку пройдіть хоча б 1 етап!' : 'Clear Stage 1 first!');
            }
            if (sweepLeft <= 0) {
              return onToast(lang === 'uk' ? 'Ліміт авто-зачистки на сьогодні вичерпано!' : 'Daily Sweep limit reached!');
            }
            sfx.coin();
            setSweepLeft((s) => Math.max(0, s - 1));
            const droppedGear = rollStageGearDrop(targetStage, state.nextGearId || 200, true);
            onUpdateState((prev) => ({
              ...prev,
              player: {
                ...prev.player,
                gold: prev.player.gold + sweepGold,
                pills: prev.player.pills + sweepPills,
                forgeStones: (prev.player.forgeStones || 0) + sweepStones,
                exp: prev.player.exp + 280,
              },
              gearInventory: droppedGear ? [droppedGear, ...(prev.gearInventory || [])] : prev.gearInventory || [],
              nextGearId: (prev.nextGearId || 200) + 1,
              ninjaShards: {
                ...prev.ninjaShards,
                [sweepCfg.shardTid]: (prev.ninjaShards[sweepCfg.shardTid] || 0) + sweepShards,
              },
            }));
            onCloseModal();
            onToast(
              lang === 'uk'
                ? `🧹 Етап ${targetStage}: +${fmtNum(sweepGold)} Міді, +${sweepStones} Каменів${droppedGear ? ` & ${t(droppedGear.name, lang)}` : ''}!`
                : `🧹 Stage ${targetStage}: +${fmtNum(sweepGold)} Copper, +${sweepStones} Stones${droppedGear ? ` & ${droppedGear.name}` : ''}!`
            );
          }}
          className={`w-full min-h-[42px] rounded-xl border border-[#ffd86b] font-extrabold text-xs active:scale-95 ${
            clearedStageCount > 0 && sweepLeft > 0
              ? 'bg-gradient-to-b from-[#48c958] to-[#247d2f] text-white'
              : 'bg-stone-600 text-stone-300'
          }`}
        >
          {clearedStageCount > 0
            ? `🧹 ${t('Sweep Now', lang)} (${sweepLeft}/3)`
            : `🔒 ${t('Clear Stage 1 to Unlock', lang)}`}
        </button>
      </div>
    );
  };

  const openStageRewardsModal = () => {
    sfx.tap();
    onOpenModal(
      t(`Stage ${state.player.stage} Rewards`, lang),
      <div className="text-xs space-y-2 font-num">
        <div>• +{fmtNum(curStageCfg.rewardGold)} {t('Copper', lang)}</div>
        <div>• +{curStageCfg.rewardGems} {t('Gems', lang)} + {curStageCfg.shardQty}× 5★ {t('Shards', lang)}</div>
        <div>• 🔨 +{curStageCfg.rewardForgeStones} {t('Forge Stones', lang)}</div>
        <div>• 🗡️ {t('Gear Drop Chance:', lang)} {Math.round(curStageCfg.gearDropChance * 100)}% ({t(curStageCfg.gearDropQuality, lang)})</div>
      </div>
    );
  };

  const timerText = `00:${String(chestSec).padStart(2, '0')}`;

  return (
    <div className="relative flex-1 flex flex-col h-full overflow-hidden bg-[#efe1be]">
      {/* FULL-HEIGHT SCENIC KONOHA STAGE VIEWPORT (NO BLACK BARS) */}
      <div className="relative flex-1 min-h-0 overflow-hidden bg-[#5aa9e6]">
        <img
          src={KONOHA_BG_URL}
          alt=""
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-[50%_40%]"
        />
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-20"
          style={{
            background: 'linear-gradient(180deg, rgba(20,96,178,0.45) 0%, rgba(20,96,178,0) 100%)',
          }}
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16"
          style={{
            background: 'linear-gradient(180deg, rgba(164,142,84,0) 0%, rgba(154,132,72,0.55) 100%)',
          }}
        />

        {/* Centered Top Stage Title with Soft Edge Fade */}
        <div className="pointer-events-none absolute top-2 inset-x-0 z-10 flex justify-center">
          <div
            className="px-14 py-1 text-center"
            style={{
              background:
                'linear-gradient(90deg, rgba(8,12,20,0) 0%, rgba(8,12,20,0.88) 25%, rgba(8,12,20,0.88) 75%, rgba(8,12,20,0) 100%)',
            }}
          >
            <span className="font-game font-black text-[19px] tracking-wide text-white text-stroke-dark">
              {t(`Stage ${state.player.stage}`, lang)}
            </span>
          </div>
        </div>

        {/* Right Side Floating Circular Icons (Quest + Stage Rewards, High-Contrast Labels) */}
        <button
          onClick={() => {
            sfx.tap();
            onOpenQuests();
          }}
          className="absolute z-10 top-12 right-2.5 flex flex-col items-center active:scale-95"
        >
          <div className="relative w-11 h-11 rounded-full bg-[#1a140e]/95 border-2 border-[#e5b84b] flex items-center justify-center shadow-[0_3px_10px_rgba(0,0,0,0.75)]">
            <GameSvgIcon id="dailyquests" size={22} />
            <span className="absolute -bottom-1.5 px-1.5 py-[0.5px] rounded bg-[#140c06]/95 border border-[#a87c32]/70 text-[9px] font-game font-extrabold text-[#ffe57f] leading-tight">
              {t('Quest', lang)}
            </span>
          </div>
          <span className="mt-2 px-2 py-[0.5px] rounded font-game font-black text-[10.5px] text-white bg-black/75 shadow">
            {280 + openQuestCount}
          </span>
        </button>

        <button
          onClick={openStageRewardsModal}
          className="absolute z-10 bottom-3.5 right-2 flex flex-col items-center active:scale-95"
        >
          <div className="w-12 h-12 rounded-full bg-gradient-to-b from-[#ffb830] to-[#ea580c] border-2 border-[#fff0a8] flex items-center justify-center shadow-[0_3px_12px_rgba(0,0,0,0.75)]">
            <GameSvgIcon id="benefit" size={26} />
          </div>
          <span className="mt-1 px-1.5 py-[0.5px] rounded bg-black/70 font-game font-extrabold text-[10px] text-[#fff6d6] leading-tight whitespace-nowrap shadow">
            {t('Stage Rewards', lang)}
          </span>
        </button>

        {/* Running 4-Shinobi PNG Sprite Row in the Lower Third of the Scene (~28% Scene Height) */}
        <div className="pointer-events-none absolute inset-0 z-10 flex items-end justify-center pb-[5%] pl-12 pr-14">
          <div className="h-[28%] w-full flex items-end justify-center gap-0.5">
            {([
              { id: 'kakashi', src: '/assets/sprites/kakashi_run.png', alt: 'Kakashi', delay: '0ms' },
              { id: 'sakura', src: '/assets/sprites/sakura_run.png', alt: 'Sakura', delay: '110ms' },
              { id: 'sasuke', src: '/assets/sprites/sasuke_run.png', alt: 'Sasuke', delay: '220ms' },
              { id: 'naruto', src: '/assets/sprites/naruto_run.png', alt: 'Naruto', delay: '70ms' },
            ] as const).map((runner) => (
              <img
                key={runner.id}
                src={runner.src}
                alt={runner.alt}
                style={{ animationDelay: runner.delay }}
                className="h-full w-auto max-w-[26%] object-contain animate-sprite-run drop-shadow-[0_4px_4px_rgba(0,0,0,0.45)] select-none"
              />
            ))}
          </div>

          {/* Road Wish Coin */}
          <div className="absolute right-14 bottom-4">
            <GameSvgIcon id="coin" size={22} />
          </div>
        </div>

        {/* Bottom-Left Small Circular Idle Income Chest Icon + "00:09" Timer (Shows Stored on Tap) */}
        <button
          onClick={() => {
            sfx.coin();
            onOpenIdle();
          }}
          className="absolute z-20 left-2 bottom-0.5 flex flex-col items-center active:scale-95"
          aria-label={t('Open Idle Income', lang)}
        >
          <div className="w-12 h-12 rounded-full bg-[radial-gradient(circle,rgba(253,224,71,0.8)_0%,rgba(250,204,21,0.32)_55%,transparent_75%)] flex items-center justify-center">
            <svg viewBox="0 0 56 48" width="44" height="38" aria-hidden="true">
              <ellipse cx="28" cy="43" rx="22" ry="4" fill="#000" fillOpacity="0.35" />
              <path d="M8,18 L24,6 L48,14 L34,26 Z" fill="#991b1b" stroke="#f59e0b" strokeWidth="1.5" />
              <path d="M10,22 L44,22 L42,40 L12,40 Z" fill="#7f1d1d" stroke="#f59e0b" strokeWidth="1.6" />
              <circle cx="23" cy="22" r="4" fill="#fde047" />
              <circle cx="29" cy="21" r="4.5" fill="#facc15" />
              <circle cx="35" cy="23" r="3.5" fill="#fde047" />
              <rect x="24" y="25" width="7" height="6" rx="1" fill="#fde047" stroke="#78350f" strokeWidth="1" />
            </svg>
          </div>
        </button>
      </div>

      {/* ORANGE ORNAMENTAL INCOME RIBBON */}
      <div className="relative z-20 h-[28px] bg-orange-ribbon border-y border-[#5c210e] px-2 flex items-center justify-between gap-1.5 shadow-sm shrink-0">
        <button
          onClick={() => {
            sfx.coin();
            onOpenIdle();
          }}
          className="px-2 py-[1px] rounded-sm bg-[#27272a] border border-[#e5b84b] font-game font-black text-[10.5px] text-[#fff6d6] leading-tight shrink-0 active:scale-95 shadow"
        >
          {timerText}
        </button>
        <div className="flex-1 flex items-center justify-around text-[11.5px] font-game font-black text-white text-stroke-sm">
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <GameSvgIcon id="coin" size={14} /> +2050/{lang === 'uk' ? 'хв' : 'm'}
          </span>
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <GameSvgIcon id="star_stone" size={14} /> +2078/{lang === 'uk' ? 'хв' : 'm'}
          </span>
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <GameSvgIcon id="spirit_essence" size={14} /> +2252/{lang === 'uk' ? 'хв' : 'm'}
          </span>
        </div>
      </div>

      {/* LOWER PARCHMENT PANEL: DROP CARD + 3-BUTTON ACTION ROW */}
      <div className="relative z-10 bg-parchment-panel px-2.5 pt-2 pb-2.5 space-y-2 shrink-0">
        {/* Parchment Drop Card with Vertical Label, 5 Icon Slots, Details & Sweep */}
        <div className="border-2 border-[#7c5325] rounded-md bg-[#ead6aa]/95 shadow-[inset_0_1px_4px_rgba(92,33,14,0.16)] flex items-stretch overflow-hidden">
          <div className="w-7 bg-gradient-to-b from-[#9c3b27] to-[#5e1b0f] border-r border-[#7c4d24] flex items-center justify-center shrink-0 py-1">
            <span className="font-game font-black text-[11px] text-[#fff6dc] [writing-mode:vertical-rl] rotate-180 tracking-wide">
              {t('Drop', lang)}
            </span>
          </div>

          <div className="flex-1 px-1.5 py-1.5 flex items-center justify-between gap-1">
            <button
              onClick={openStageRewardsModal}
              className="w-10 h-10 rounded-md border-2 border-[#d4a448] bg-gradient-to-b from-[#7a4e16] to-[#3d2306] flex items-center justify-center shadow-sm active:scale-95"
              title={t('Copper', lang)}
            >
              <GameSvgIcon id="coin" size={24} />
            </button>
            <button
              onClick={openStageRewardsModal}
              className="w-10 h-10 rounded-md border-2 border-[#f59e0b] bg-gradient-to-b from-[#7c2d12] to-[#421406] flex items-center justify-center shadow-sm active:scale-95"
              title={t('Gear', lang)}
            >
              <ItemSvgIcon type="kunai" size={24} />
            </button>
            <button
              onClick={openStageRewardsModal}
              className="w-10 h-10 rounded-md border-2 border-[#eab308] bg-gradient-to-b from-[#713f12] to-[#3b1e06] flex items-center justify-center shadow-sm active:scale-95"
              title={t('Scrolls', lang)}
            >
              <GameSvgIcon id="recruit" size={24} />
            </button>
            <button
              onClick={openStageRewardsModal}
              className="w-10 h-10 rounded-md border-2 border-[#a855f7] bg-gradient-to-b from-[#581c87] to-[#2e0d4a] flex items-center justify-center shadow-sm active:scale-95"
              title={t('Shards', lang)}
            >
              <GameSvgIcon id="star_stone" size={24} />
            </button>
            <button
              onClick={openStageRewardsModal}
              className="w-10 h-10 rounded-md border-2 border-[#a855f7] bg-gradient-to-b from-[#4c1d95] to-[#271052] flex items-center justify-center shadow-sm active:scale-95"
              title={t('Pills', lang)}
            >
              <ItemSvgIcon type="pill" size={24} />
            </button>
          </div>

          <div className="flex flex-col justify-center gap-1 pr-1.5 py-1 shrink-0">
            <button
              onClick={openStageRewardsModal}
              className="px-2 py-[2.5px] rounded bg-gradient-to-b from-[#ffe26a] to-[#e09914] border border-[#7a4506] font-game font-black text-[10px] text-[#2b1204] shadow-xs active:scale-95 whitespace-nowrap"
            >
              {t('Details', lang)}
            </button>
            <button
              onClick={openStageSweepModal}
              className="px-2 py-[2.5px] rounded bg-gradient-to-b from-[#5e521e] to-[#30280c] border border-[#d4b04c] font-game font-black text-[10px] text-[#fff2a8] shadow-xs active:scale-95 whitespace-nowrap"
            >
              {t('Sweep', lang)}
            </button>
          </div>
        </div>

        {/* Bottom 3-Button Row: Olive-Gold Left/Right + Ornate Glowing Crimson Center */}
        <div className="grid grid-cols-[1fr_1.38fr_1fr] gap-2 items-center">
          <button
            onClick={openQuickCombatModal}
            className="relative min-h-[44px] rounded-lg bg-gradient-to-b from-[#63581f] via-[#413811] to-[#282108] border-2 border-[#e0b84c] font-game font-black text-[12px] leading-tight text-[#fff5bc] shadow-[inset_0_1px_0_rgba(255,244,180,0.45),0_2px_5px_rgba(0,0,0,0.45)] active:scale-95 px-1.5"
          >
            {t('Quick Combat', lang)}
            {quickCombatLeft > 0 && (
              <span className="absolute -top-1.5 -right-1 w-4 h-4 rounded-full bg-gradient-to-b from-[#ef4444] to-[#991b1b] border border-[#fde047] text-[9px] font-game font-black text-white flex items-center justify-center shadow">
                {quickCombatLeft}
              </span>
            )}
          </button>

          <button
            onClick={() => {
              sfx.ultimate();
              onStartBattle({
                title: `Stage ${state.player.stage} Boss`,
                stage: curStageCfg.stage,
                bossLv: curStageCfg.bossLv,
                enemyIds: curStageCfg.enemyIds,
              });
            }}
            className="relative min-h-[50px] rounded-xl bg-[radial-gradient(circle_at_50%_28%,#ef4444_0%,#b91c1c_58%,#590a0a_100%)] border-2 border-[#f7cf54] ring-1 ring-[#7c4d18] text-white font-game font-black leading-tight shadow-[0_0_14px_rgba(234,88,12,0.58),inset_0_0_8px_rgba(255,220,120,0.42)] active:scale-95 px-2"
          >
            <div className="text-[13px] text-white drop-shadow-[0_1px_2px_#000]">{t('Challengeable', lang)}</div>
            <div className="text-[11px] text-[#ffe999] drop-shadow-[0_1px_2px_#000]">{t(`At Lv.${state.player.level + 1}`, lang)}</div>
          </button>

          <button
            onClick={() => {
              sfx.tap();
              onNavigate('ninja');
            }}
            className="min-h-[44px] rounded-lg bg-gradient-to-b from-[#63581f] via-[#413811] to-[#282108] border-2 border-[#e0b84c] font-game font-black text-[12px] leading-tight text-[#fff5bc] shadow-[inset_0_1px_0_rgba(255,244,180,0.45),0_2px_5px_rgba(0,0,0,0.45)] active:scale-95 px-1.5"
          >
            {t('Power Up', lang)}
          </button>
        </div>
      </div>
    </div>
  );
};

export const TowerScreen: React.FC<WorldScreensProps> = ({
  state,
  onNavigate,
  onStartBattle,
  onUpdateState,
  onToast,
  onOpenModal,
  onCloseModal,
}) => {
  const lang = state.lang || 'uk';
  const [towerTab, setTowerTab] = useState<'road' | 'paths' | 'daily'>('road');
  const floor = towerTab === 'road' ? state.player.floorRoad : state.player.floorPaths;

  const openStageCond = (fl: number) => {
    sfx.tap();
    onOpenModal(
      `${lang === 'uk' ? 'Пов.' : 'F'}${fl} · ${t('Battle Conditions', lang)}`,
      <div className="space-y-2.5 text-xs">
        <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2 flex items-center gap-2.5">
          <div className="rounded-lg overflow-hidden border border-[#8c5d30]">
            <ShinobiPortrait id="tsunade" size={44} />
          </div>
          <div>
            <div className="text-[10.5px] italic text-amber-900">
              {lang === 'uk'
                ? '«Вибач! Справжня шинобі має бути не лише лагідною!»'
                : '"Sorry! A good woman requires more than being gentle!"'}
            </div>
            <div className="font-num font-extrabold text-emerald-700 mt-0.5">
              {t('Rec. CP:', lang)} {fmtNum(calcCP(state) * 0.9)}
            </div>
          </div>
        </div>
        <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-lg p-2 flex justify-between">
          <span>{t('Victory', lang)}</span>
          <span>⭐</span>
        </div>
        <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-lg p-2 flex justify-between">
          <span>{t('Deploy at least 1 Rogue Ninja', lang)}</span>
          <span>⭐</span>
        </div>
        <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-lg p-2 flex justify-between">
          <span>{t('Finish battle within 6 turns', lang)}</span>
          <span>⭐</span>
        </div>
        <div className="flex gap-2 pt-1">
          <button
            onClick={() => {
              onCloseModal();
              onNavigate('lineup');
            }}
            className="flex-1 min-h-[42px] rounded-xl bg-gradient-to-b from-[#479bff] to-[#1c58b3] border border-[#ffd86b] text-white font-extrabold"
          >
            {t('Ninja deployed', lang)}
          </button>
          <button
            onClick={() => {
              onCloseModal();
              onStartBattle({
                title: `${towerTab === 'road' ? 'Road To Ninja' : 'The Six Paths'} Floor ${fl}`,
                maxTurns: 6,
                conditionLabel: lang === 'uk' ? 'Бонус ≤6 ходів' : 'Bonus ≤6 Turns',
              });
            }}
            className="flex-1 min-h-[42px] rounded-xl bg-gradient-to-b from-[#ff962e] to-[#b84a0b] border border-[#ffd86b] text-white font-extrabold"
          >
            {t('Challenge', lang)}
          </button>
        </div>
      </div>
    );
  };

  const dailyTrials = [
    {
      id: 'shippu',
      title: lang === 'uk' ? 'Випробування Стихії: Шіппу' : 'Faction Trial: Shippu Surge',
      cond: lang === 'uk' ? 'Умова: мінімум 1 шинобі [Шіппу]' : 'Req: 1+ [Shippu] Ninja',
      reward: lang === 'uk' ? '+120 Пігулок · +240 Самоцв.' : '+120 Pills · +240 Gems',
      requiredFaction: 'Shippu' as const,
      enemies: ['pain', 'itachi', 'kisame', 'deidara', 'kakuzu', 'zabuza'],
    },
    {
      id: 'blitz',
      title: lang === 'uk' ? 'Випробування Швидкості' : 'Speed Blitz Trial',
      cond: lang === 'uk' ? 'Умова: перемога до 6 раунду (≤6)' : 'Bonus: Win within 6 Turns',
      reward: lang === 'uk' ? '+2 Сувої · +220 Самоцв.' : '+2 Scrolls · +220 Gems',
      maxTurns: 6,
      enemies: ['orochimaru', 'kabuto', 'kimimaro', 'sasuke', 'suigetsu', 'jugo'],
    },
    {
      id: 'union',
      title: lang === 'uk' ? 'Випробування Альянсу: Оборона' : 'Union Vanguard Trial',
      cond: lang === 'uk' ? 'Умова: мінімум 1 шинобі [Альянс]' : 'Req: 1+ [Union] Ninja',
      reward: lang === 'uk' ? '+120 Пігулок · +100К Міді' : '+120 Pills · +100K Copper',
      requiredFaction: 'Union' as const,
      enemies: ['madara', 'obito', 'hanzo', 'nagato', 'pain', 'zabuza'],
    },
  ];

  return (
    <div className="flex-1 bg-[radial-gradient(circle_at_50%_35%,#5c1914_0%,#140808_100%)] p-3 flex flex-col justify-between text-white overflow-y-auto">
      <div className="flex items-center justify-between gap-2">
        <div className="font-display font-black text-base text-[#f7c948]">
          {towerTab === 'road'
            ? `🌀 ${t('Road To Ninja', lang)}`
            : towerTab === 'paths'
              ? `☯️ ${t('The Six Paths', lang)}`
              : `⚡ ${t('Daily Trials', lang)}`}
        </div>
        <div className="flex items-center gap-1.5 text-[10px] font-num">
          <span>{t('Attempts left:', lang)} <b>{state.player.attempts}/2</b></span>
          <button
            onClick={() => {
              sfx.coin();
              onUpdateState((p) => ({ ...p, player: { ...p.player, attempts: p.player.attempts + 1 } }));
              onToast(t('Purchased +1 Attempt!', lang));
            }}
            className="w-4 h-4 rounded-full bg-emerald-600 text-white font-black leading-none"
          >
            +
          </button>
        </div>
      </div>

      {towerTab === 'daily' ? (
        <div className="space-y-2 my-2 flex-1">
          <div className="bg-black/55 border border-[#8c5d30] rounded-xl p-2 text-[10.5px] text-amber-100">
            {lang === 'uk'
              ? 'Спеціальні щоденні випробування з умовами фракцій і лімітом раундів для фарму Пігулок, Сувоїв та Самоцвітів.'
              : 'Condition-based Daily Trials with Faction requirements and Turn bonuses for extra Pills, Scrolls & Gems.'}
          </div>
          {dailyTrials.map((dt) => (
            <div
              key={dt.id}
              className="bg-gradient-to-r from-[#332419] to-[#543822] border-2 border-[#b58442] rounded-xl p-2.5 flex items-center justify-between gap-2"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="font-extrabold text-xs text-[#f7c948] truncate">{dt.title}</div>
                <div className="text-[10px] text-sky-300 font-bold">{dt.cond}</div>
                <div className="text-[10px] text-emerald-300 font-num">{dt.reward}</div>
              </div>
              <button
                onClick={() =>
                  onStartBattle({
                    title: dt.title,
                    enemyIds: dt.enemies,
                    isDailyTrial: true,
                    requiredFaction: dt.requiredFaction,
                    maxTurns: dt.maxTurns,
                    conditionLabel: dt.cond,
                  })
                }
                className="min-h-[38px] px-3 rounded-lg bg-gradient-to-b from-[#ff962e] to-[#b84a0b] border border-[#ffd86b] text-xs font-extrabold shrink-0 active:scale-95"
              >
                {t('Challenge', lang)}
              </button>
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="bg-black/55 border border-[#8c5d30] rounded-xl p-2 text-[10px] font-num space-y-0.5 my-1">
            <div className="font-extrabold text-[#f7c948]">{t('Leaderboard', lang)}</div>
            <div className="flex justify-between">
              <span>1. Shisui007</span>
              <span>{towerTab === 'road' ? '1122F' : '662F'}</span>
            </div>
            <div className="flex justify-between text-stone-300">
              <span>2. ///KhatNuoc</span>
              <span>{towerTab === 'road' ? '952F' : '559F'}</span>
            </div>
            <div className="flex justify-between text-stone-400">
              <span>3. ///Khatte</span>
              <span>{towerTab === 'road' ? '938F' : '436F'}</span>
            </div>
          </div>

          <div className="space-y-2 my-1">
            {[floor + 1, floor, Math.max(1, floor - 1)].map((fl, i) => (
              <div
                key={`${fl}_${i}`}
                className="bg-gradient-to-r from-[#332419] to-[#543822] border-2 border-[#b58442] rounded-xl p-2.5 flex items-center justify-between"
              >
                <div>
                  <div className="font-extrabold text-sm text-[#f7c948] font-num">
                    {lang === 'uk' ? 'Пов.' : 'F'} {fl} {i === 2 && <span className="text-emerald-400 text-xs">({t('Cleared ★★★', lang)})</span>}
                  </div>
                  <div className="text-[10.5px] text-stone-300 font-num">
                    {t('First-Clear Rewards', lang)} · {t('Rec. CP:', lang)} {fmtNum(calcCP(state) * 0.9)}
                  </div>
                </div>
                {i === 2 ? (
                  <button
                    onClick={() => {
                      sfx.coin();
                      onUpdateState((p) => ({
                        ...p,
                        player: { ...p.player, gold: p.player.gold + 100000, pointCoins: p.player.pointCoins + 500 },
                      }));
                      onToast(lang === 'uk' ? `Бліц x20 Пов.${fl}: +100К Міді та +500 очок!` : `20 Sweep F${fl}: +100K Copper & +500 Points!`);
                    }}
                    className="min-h-[38px] px-3 rounded-lg bg-gradient-to-b from-[#479bff] to-[#1c58b3] border border-[#ffd86b] text-xs font-extrabold active:scale-95"
                  >
                    {t('20 Sweep', lang)}
                  </button>
                ) : (
                  <button
                    onClick={() => openStageCond(fl)}
                    className="min-h-[38px] px-3 rounded-lg bg-gradient-to-b from-[#ff962e] to-[#b84a0b] border border-[#ffd86b] text-xs font-extrabold active:scale-95"
                  >
                    {t('Challenge', lang)}
                  </button>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      <div className="flex gap-1.5 items-center mt-1">
        <button
          onClick={() => onNavigate('konoha')}
          className="px-2.5 py-2.5 rounded-xl bg-red-800 border border-[#ffd86b] text-[11px] font-extrabold"
        >
          {t('Back', lang)}
        </button>
        <div className="flex-1 flex bg-[#231814] rounded-xl border border-[#8c5d30] overflow-hidden">
          <button
            onClick={() => {
              sfx.tap();
              setTowerTab('road');
            }}
            className={`flex-1 py-2.5 text-[10.5px] font-extrabold ${
              towerTab === 'road' ? 'text-[#f7c948] bg-[#f7c948]/15' : 'text-stone-400'
            }`}
          >
            {t('Road to Ninja', lang)}
          </button>
          <button
            onClick={() => {
              sfx.tap();
              setTowerTab('paths');
            }}
            className={`flex-1 py-2.5 text-[10.5px] font-extrabold ${
              towerTab === 'paths' ? 'text-[#f7c948] bg-[#f7c948]/15' : 'text-stone-400'
            }`}
          >
            {t('The Six Paths', lang)}
          </button>
          <button
            onClick={() => {
              sfx.tap();
              setTowerTab('daily');
            }}
            className={`flex-1 py-2.5 text-[10.5px] font-extrabold ${
              towerTab === 'daily' ? 'text-[#f7c948] bg-[#f7c948]/15' : 'text-stone-400'
            }`}
          >
            {t('Daily Trials', lang)}
          </button>
        </div>
      </div>
    </div>
  );
};

export const GuildScreen: React.FC<WorldScreensProps> = ({
  state,
  onNavigate,
  onStartBattle,
  onUpdateState,
  onToast,
  onOpenModal,
  onCloseModal,
}) => {
  const lang = state.lang || 'uk';
  const g = state.guild;

  const openDonate = () => {
    sfx.tap();
    onOpenModal(
      `🪙 ${t('Donate', lang)}`,
      <div className="space-y-2.5 text-xs">
        <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2.5 space-y-1.5">
          <div className="flex justify-between font-bold font-num">
            <span>{t('Daily Progress', lang)}</span>
            <span className="text-amber-800">{g.donatePts} / 1500</span>
          </div>
          <div className="h-2 bg-stone-300 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-emerald-500"
              style={{ width: `${Math.min(100, Math.round((g.donatePts / 1500) * 100))}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] text-amber-900/75 font-num">
            <span>🎁 500</span>
            <span>🎁 1000</span>
            <span>🎁 1500</span>
          </div>
        </div>

        <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2.5 flex items-center justify-between">
          <div>
            <b>{t('Copper Coin', lang)}</b>
            <div className="text-[10px] text-amber-900/75">20,000 {t('Copper', lang)} · +100 EXP</div>
          </div>
          <button
            onClick={() => {
              if (state.player.gold < 20000) return onToast(lang === 'uk' ? 'Потрібно 20К міді!' : 'Need 20K Copper!');
              sfx.coin();
              onUpdateState((p) => ({
                ...p,
                player: { ...p.player, gold: p.player.gold - 20000 },
                guild: { ...p.guild, exp: p.guild.exp + 100, donatePts: p.guild.donatePts + 50 },
              }));
              onCloseModal();
              onToast(lang === 'uk' ? '+100 досвіду гільдії!' : '+100 Guild EXP!');
            }}
            className="min-h-[34px] px-3 rounded-lg bg-gradient-to-b from-[#48c958] to-[#247d2f] border border-[#ffd86b] text-white font-extrabold"
          >
            {t('Donate', lang)}
          </button>
        </div>

        <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2.5 flex items-center justify-between">
          <div>
            <b>{t('Gold', lang)}</b>
            <div className="text-[10px] text-amber-900/75">100 {t('Gems', lang)} · +300 EXP</div>
          </div>
          <button
            onClick={() => {
              if (state.player.gems < 100) return onToast(lang === 'uk' ? 'Потрібно 100 самоцвітів!' : 'Need 100 Gems!');
              sfx.coin();
              onUpdateState((p) => ({
                ...p,
                player: { ...p.player, gems: p.player.gems - 100 },
                guild: { ...p.guild, exp: p.guild.exp + 300, donatePts: p.guild.donatePts + 150 },
              }));
              onCloseModal();
              onToast(lang === 'uk' ? '+300 досвіду гільдії!' : '+300 Guild EXP!');
            }}
            className="min-h-[34px] px-3 rounded-lg bg-gradient-to-b from-[#ff962e] to-[#b84a0b] border border-[#ffd86b] text-white font-extrabold"
          >
            {t('Donate', lang)}
          </button>
        </div>

        <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2.5 flex items-center justify-between">
          <div>
            <b>{t('Premium Gold', lang)}</b>
            <div className="text-[10px] text-amber-900/75">300 {t('Gems', lang)} · +800 EXP</div>
          </div>
          <button
            onClick={() => {
              if (state.player.gems < 300) return onToast(lang === 'uk' ? 'Потрібно 300 самоцвітів!' : 'Need 300 Gems!');
              sfx.coin();
              onUpdateState((p) => ({
                ...p,
                player: { ...p.player, gems: p.player.gems - 300 },
                guild: { ...p.guild, exp: p.guild.exp + 800, donatePts: p.guild.donatePts + 400 },
              }));
              onCloseModal();
              onToast(lang === 'uk' ? '+800 досвіду гільдії!' : '+800 Guild EXP!');
            }}
            className="min-h-[34px] px-3 rounded-lg bg-gradient-to-b from-[#e03e36] to-[#8c1711] border border-[#ffd86b] text-white font-extrabold"
          >
            {t('Donate', lang)}
          </button>
        </div>
      </div>
    );
  };

  const selectedBossTpl = TEMPLATES.find((tpl) => tpl.id === g.selectedBossTid) || TEMPLATES.find((tpl) => tpl.id === 'zabuza') || TEMPLATES[0];

  const openGuildBossModal = () => {
    sfx.tap();
    onOpenModal(
      `👹 ${t('Guild Boss', lang)} · ${t(`Lv.${g.bossLv}`, lang)}`,
      <div className="space-y-2.5 text-xs">
        <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2.5 flex items-center gap-2.5">
          <div className="bg-[#1b0e0b] border border-[#8c5d30] rounded-xl p-1 shrink-0">
            <ShinobiModelHero id={selectedBossTpl.id} height={86} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-extrabold text-sm text-[#5c210e]">
              {tName(selectedBossTpl.id, selectedBossTpl.name, lang)} · {t(`Lv.${g.bossLv}`, lang)}
            </div>
            <div className="text-[10.5px] text-amber-900/80">{t(selectedBossTpl.role, lang)}</div>
            <div className="text-[10px] font-num font-bold text-emerald-700 mt-0.5">
              {t('Rewards', lang)}: +{fmtNum(55000 + g.bossLv * 12000)} {t('Copper', lang)} · +{140 + g.bossLv * 10} {t('Gems', lang)}
            </div>
          </div>
        </div>

        <div>
          <div className="font-extrabold text-[11px] text-[#5c210e] mb-1">
            {t('Select Boss Level (Starts at Lv.1+)', lang)}
          </div>
          <div className="flex gap-1 overflow-x-auto no-scrollbar">
            {[1, 3, 5, 10, 20, 35, 50].map((lv) => (
              <button
                key={lv}
                onClick={() => {
                  sfx.tap();
                  onUpdateState((p) => ({ ...p, guild: { ...p.guild, bossLv: lv } }));
                  onCloseModal();
                  onToast(lang === 'uk' ? `Рівень Боса гільдії: Рів.${lv}` : `Guild Boss Level set to Lv.${lv}`);
                }}
                className={`px-2.5 py-1 rounded-lg border text-[10px] font-num font-black shrink-0 ${
                  g.bossLv === lv
                    ? 'bg-[#5a3818] border-[#f7c948] text-[#f7c948]'
                    : 'bg-[#fff8ea] border-[#cbb68f] text-[#2b190d]'
                }`}
              >
                {t(`Lv.${lv}`, lang)}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="font-extrabold text-[11px] text-[#5c210e] mb-1">
            {t('Choose Canon Shinobi Boss (No Paid/VIP Bosses)', lang)}
          </div>
          <div className="grid grid-cols-4 gap-1.5 max-h-44 overflow-y-auto pr-0.5">
            {NON_PAID_GUILD_BOSS_IDS.map((tid) => {
              const tpl = TEMPLATES.find((item) => item.id === tid);
              if (!tpl) return null;
              const active = g.selectedBossTid === tid;
              const locName = tName(tpl.id, tpl.name, lang);
              return (
                <button
                  key={tid}
                  onClick={() => {
                    sfx.tap();
                    onUpdateState((p) => ({ ...p, guild: { ...p.guild, selectedBossTid: tid } }));
                    onCloseModal();
                    onToast(lang === 'uk' ? `Обрано боса: ${locName} (Рів.${g.bossLv})` : `Selected Guild Boss: ${tpl.name} (Lv.${g.bossLv})`);
                  }}
                  className={`rounded-lg p-1 border text-center ${
                    active
                      ? 'bg-amber-200 border-amber-700 ring-1 ring-amber-600'
                      : 'bg-[#fff8ea] border-[#cbb68f]'
                  }`}
                >
                  <div className="mx-auto w-9 h-9 rounded overflow-hidden border border-[#8c5d30]">
                    <ShinobiPortrait id={tid} size={36} />
                  </div>
                  <div className="text-[8.5px] font-bold truncate mt-0.5">{locName.split(' ')[0]}</div>
                </button>
              );
            })}
          </div>
        </div>

        <button
          onClick={() => {
            onCloseModal();
            onStartBattle({
              title: `Guild Boss · ${tName(selectedBossTpl.id, selectedBossTpl.name, lang)} Lv.${g.bossLv}`,
              enemyIds: [selectedBossTpl.id, 'zabuza', 'shikamaru'],
              bossLv: g.bossLv,
              isGuildBoss: true,
            });
          }}
          className="w-full min-h-[44px] rounded-xl bg-gradient-to-b from-[#e03e36] to-[#8c1711] border border-[#ffd86b] text-white font-extrabold text-xs"
        >
          {t('Challenge', lang)}: {tName(selectedBossTpl.id, selectedBossTpl.name, lang)} ({t(`Lv.${g.bossLv}`, lang)})
        </button>
      </div>
    );
  };

  const openClanWarModal = () => {
    sfx.tap();
    onOpenModal(
      `⚔️ ${t('Clan Wars', lang)}`,
      <div className="space-y-2.5 text-xs">
        <div className="bg-[#231814] text-white border border-[#f7c948] rounded-xl p-2.5 flex items-center justify-between">
          <div>
            <div className="font-extrabold text-[#ffd966]">{g.name}</div>
            <div className="text-[10px] text-amber-100/80">{t('Battle rival clans for Guild War Points & Chests', lang)}</div>
          </div>
          <span className="font-num font-black text-sm text-emerald-300">{g.warPoints} Pts</span>
        </div>

        {CLAN_WAR_RIVALS.map((rival) => (
          <div
            key={rival.id}
            className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2.5 flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2 min-w-0">
              <div className="rounded-lg overflow-hidden border border-[#8c5d30] shrink-0">
                <ShinobiPortrait id={rival.enemyIds[0]} size={36} />
              </div>
              <div className="min-w-0">
                <div className="font-extrabold truncate">{rival.name}</div>
                <div className="text-[10px] text-amber-900/75 font-num">
                  {t('Leader:', lang)} {rival.leader} · CP {rival.cpLabel}
                </div>
              </div>
            </div>
            <button
              onClick={() => {
                onCloseModal();
                onStartBattle({
                  title: `${t('Clan Wars', lang)} · ${rival.name}`,
                  enemyIds: rival.enemyIds,
                  bossLv: Math.max(1, g.level * 2),
                  isClanWar: true,
                });
              }}
              className="min-h-[36px] px-3 rounded-lg bg-gradient-to-b from-[#ff962e] to-[#b84a0b] border border-[#ffd86b] text-white font-extrabold shrink-0"
            >
              {t('Attack', lang)}
            </button>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-[#f3e4c6] text-[#2b190d]">
      <div className="bg-gradient-to-br from-[#2d3e4e] to-[#1a242e] p-2.5 border-b-2 border-[#8c5d30] text-white space-y-1">
        <div className="flex items-center justify-between gap-2">
          <div className="font-display font-black text-sm text-[#f7c948]">
            {g.name} · {t(`Lv.${g.level}`, lang)}
          </div>
          <span className="text-[10px] font-num bg-black/50 px-2 py-0.5 rounded border border-[#f7c948]">
            {t('Member:', lang)} {g.members}/{g.maxMembers}
          </span>
        </div>
        <div className="flex items-center justify-between text-[10.5px] text-stone-300 font-num">
          <span>{t('Leader:', lang)} {g.leader} · {t('War Pts:', lang)} {g.warPoints}</span>
          <span>EXP: {g.exp}/{g.maxExp}</span>
        </div>
        <div className="text-[10px] bg-black/45 px-2 py-1 rounded border border-[#8c5d30] text-amber-200 truncate">
          {t('Announcement:', lang)} {g.announcement}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 p-2.5 flex-1 content-start overflow-y-auto">
        {[
          { icon: '👹', label: `${t('Guild Boss', lang)} (${t(`Lv.${g.bossLv}`, lang)})`, act: openGuildBossModal },
          { icon: '⚔️', label: t('Clan Wars', lang), act: openClanWarModal },
          { icon: '⛩️', label: t('Secret Realm', lang), act: () => onStartBattle({ title: `${t('Secret Realm', lang)} ${t(`Lv.${g.bossLv}`, lang)}`, enemyIds: ['itachi', 'kakashi', 'zabuza'], bossLv: g.bossLv, isGuildBoss: true }) },
          {
            icon: '🧧',
            label: t('Red Packet', lang),
            act: () => {
              sfx.coin();
              onUpdateState((p) => ({ ...p, player: { ...p.player, gems: p.player.gems + 250 } }));
              onToast(lang === 'uk' ? 'Отримано червоний конверт (+250 Самоцвітів)!' : 'Claimed Guild Red Packet (+250 Gems)!');
            },
          },
          { icon: '🪙', label: t('Donate', lang), act: openDonate },
          { icon: '🚩', label: t('Guild Activity', lang), act: () => { sfx.coin(); onUpdateState((p) => ({ ...p, player: { ...p.player, gold: p.player.gold + 50000 } })); onToast(lang === 'uk' ? 'Бонус активності гільдії (+50К Міді)!' : 'Guild Activity Bonus Claimed (+50K Copper)!'); } },
          { icon: '💎', label: t('Realm Trove', lang), act: () => { sfx.coin(); onUpdateState((p) => ({ ...p, player: { ...p.player, gems: p.player.gems + 120 } })); onToast(lang === 'uk' ? 'Відкрито скарб царства (+120 Самоцвітів)!' : 'Opened Secret Realm Trove (+120 Gems)!'); } },
          {
            icon: '🏪',
            label: t('Guild Shop', lang),
            act: () => {
              sfx.tap();
              onNavigate('shop');
            },
          },
          {
            icon: '🌀',
            label: `${t('Guild Skill', lang)} (${t(`Lv.${g.skillLevel}`, lang)})`,
            act: () => {
              sfx.coin();
              onUpdateState((p) => ({
                ...p,
                guild: { ...p.guild, skillLevel: p.guild.skillLevel + 1 },
                workshopPower: p.workshopPower + 10000,
              }));
              onToast(lang === 'uk' ? `Навичка гільдії покращена до Рів.${g.skillLevel + 1}! (+10К БМ)` : `Guild Skill upgraded to Lv.${g.skillLevel + 1}! (+10K CP)`);
            },
          },
        ].map((tile) => (
          <button
            key={tile.label}
            onClick={tile.act}
            className="min-h-[82px] bg-gradient-to-b from-[#4b382a] to-[#241912] border-2 border-[#b58442] rounded-xl p-1.5 text-white font-extrabold text-[10.5px] active:scale-95 flex flex-col items-center justify-center"
          >
            <div className="text-2xl mb-1">{tile.icon}</div>
            <span className="leading-tight text-center">{tile.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export const BeastScreen: React.FC<WorldScreensProps> = ({
  state,
  onUpdateState,
  onToast,
  onOpenModal,
  onCloseModal,
}) => {
  const lang = state.lang || 'uk';
  const [viewMode, setViewMode] = useState<'wheel' | 'detail'>('wheel');
  const [detailTab, setDetailTab] = useState<'ascend' | 'skill' | 'potential'>('ascend');

  const b = TAILED_BEASTS.find((x) => x.id === state.activeBeast) || TAILED_BEASTS[0];
  const plus = state.beastPlus[b.id] ?? b.plus;

  const openTransmogModal = () => {
    sfx.tap();
    onOpenModal(
      t('Beast Transmog', lang),
      <div className="space-y-2 text-xs">
        {['Nine-Tails Kurama', 'Demonic Statue', 'Kurama Susanoo', 'Susanoo'].map((skin) => (
          <button
            key={skin}
            onClick={() => {
              sfx.coin();
              onUpdateState((p) => ({ ...p, beastTransmog: skin }));
              onCloseModal();
              onToast(lang === 'uk' ? `Одягнено вигляд: ${t(skin, lang)}!` : `Transmog equipped: ${skin}!`);
            }}
            className={`w-full text-left rounded-xl p-2.5 border flex justify-between font-bold ${
              state.beastTransmog === skin ? 'bg-amber-100 border-amber-600' : 'bg-[#fff8ea] border-[#cbb68f]'
            }`}
          >
            <span>{t(skin, lang)}</span>
            <span>{state.beastTransmog === skin ? `${t('Equipped', lang)} ✓` : t('Select', lang)}</span>
          </button>
        ))}
      </div>
    );
  };

  if (viewMode === 'wheel') {
    return (
      <div className="flex-1 bg-[radial-gradient(circle_at_50%_40%,#5c1914_0%,#140808_100%)] p-3 flex flex-col justify-between text-center text-white overflow-y-auto">
        <div className="flex justify-between items-center">
          <span className="font-display font-black text-base text-[#f7c948]">🦊 {t('Tailed Beasts', lang)}</span>
          <div className="flex gap-1.5">
            <button
              onClick={() =>
                onOpenModal(
                  t('Tailed Beast Gallery', lang),
                  <div className="text-xs space-y-1.5">
                    {TAILED_BEASTS.map((tb) => (
                      <div key={tb.id} className="bg-[#fff8ea] border border-[#cbb68f] rounded-lg p-2 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div className="rounded-lg overflow-hidden border border-[#8c5d30] shrink-0">
                            <BeastArt id={tb.id} size={36} fallbackEmoji={tb.art} />
                          </div>
                          <b>{tb.name}</b>
                        </div>
                        <span className="font-num font-bold text-amber-800">+{state.beastPlus[tb.id] ?? tb.plus}</span>
                      </div>
                    ))}
                  </div>
                )
              }
              className="px-2 py-1 rounded bg-black/60 border border-[#f7c948] text-[10px] font-bold"
            >
              {t('Gallery', lang)}
            </button>
            <button
              onClick={openTransmogModal}
              className="px-2 py-1 rounded bg-black/60 border border-[#f7c948] text-[10px] font-bold"
            >
              {t('Transmog', lang)}
            </button>
          </div>
        </div>

        <div className="relative w-64 h-64 mx-auto my-2 rounded-full border-2 border-[#f7c948]/40 bg-black/35 flex items-center justify-center">
          <div className="w-22 h-22 rounded-full overflow-hidden border-2 border-[#f7c948] flex flex-col items-center justify-center shadow-[0_0_20px_rgba(247,201,72,0.5)] relative">
            <BeastArt id={b.id} size={88} fallbackEmoji={b.art} />
            <span className="absolute bottom-0 inset-x-0 bg-black/75 text-[8.5px] font-black text-[#ffe799] py-0.5 truncate">
              {t(state.beastTransmog, lang).split(' ')[0]}
            </span>
          </div>
          {TAILED_BEASTS.map((tb, idx) => {
            const angle = (idx / TAILED_BEASTS.length) * Math.PI * 2 - Math.PI / 2;
            const r = 92;
            const x = Math.cos(angle) * r;
            const y = Math.sin(angle) * r;
            const active = tb.id === state.activeBeast;
            return (
              <button
                key={tb.id}
                onClick={() => {
                  sfx.tap();
                  onUpdateState((p) => ({ ...p, activeBeast: tb.id, lineup: { ...p.lineup, beast: tb.id } }));
                  setViewMode('detail');
                }}
                style={{ transform: `translate(${x}px, ${y}px)` }}
                className={`absolute w-16 h-16 rounded-full border-2 overflow-hidden flex flex-col items-center justify-center transition-transform active:scale-95 ${
                  active ? 'border-[#f7c948] shadow-[0_0_12px_#f7c948]' : 'border-[#8c5d30]'
                }`}
              >
                <BeastArt id={tb.id} size={64} fallbackEmoji={tb.art} />
                <span className="absolute bottom-0 inset-x-0 bg-black/75 text-[7.5px] font-bold truncate px-1 py-0.5">
                  {tb.name.split(' ').slice(-1)[0]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="space-y-2">
          <div className="text-xs text-[#ffd86b] font-bold">
            {lang === 'uk' ? 'Обрано' : 'Selected'}: {b.name} +{plus} · HP +{fmtNum(b.hp + plus * 2500)}
          </div>
          <button
            onClick={() => setViewMode('detail')}
            className="w-full min-h-[42px] rounded-xl bg-gradient-to-b from-[#ff962e] to-[#b84a0b] border border-[#ffd86b] font-extrabold text-xs"
          >
            {lang === 'uk' ? `Огляд і тренування ${b.name}` : `Inspect & Train ${b.name}`}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-[radial-gradient(circle_at_50%_35%,#5c1914_0%,#140808_100%)] p-3 flex flex-col justify-between text-center text-white overflow-y-auto">
      <div className="flex justify-between items-center">
        <button
          onClick={() => setViewMode('wheel')}
          className="px-2.5 py-1 rounded-lg bg-black/70 border border-[#f7c948] text-xs font-bold text-[#ffe799]"
        >
          ⬅️ {t('Wheel', lang)}
        </button>
        <h3 className="font-display font-black text-sm text-[#f7c948]">
          {b.name} +{plus}
        </h3>
        <button
          onClick={openTransmogModal}
          className="px-2.5 py-1 rounded-lg bg-black/70 border border-[#f7c948] text-xs font-bold text-[#ffe799]"
        >
          {t('Transmog', lang)}
        </button>
      </div>

      <div className="my-1.5 flex flex-col items-center">
        <div className="w-28 h-28 rounded-2xl overflow-hidden border-2 border-[#f7c948] shadow-[0_6px_22px_rgba(247,201,72,0.45)]">
          <BeastArt id={b.id} size={112} fallbackEmoji={b.art} />
        </div>
        <div className="text-[11px] text-[#ffd86b] font-num font-bold mt-1.5">
          HP +{fmtNum(b.hp + plus * 2500)} · ATK +{fmtNum(b.atk + plus * 400)}
        </div>
      </div>

      <div className="grid grid-cols-3 bg-[#231814] rounded-xl border border-[#8c5d30] overflow-hidden shrink-0">
        {(['ascend', 'skill', 'potential'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => {
              sfx.tap();
              setDetailTab(tab);
            }}
            className={`py-2 text-xs font-extrabold ${
              detailTab === tab ? 'text-[#f7c948] bg-[#f7c948]/15' : 'text-stone-400'
            }`}
          >
            {tab === 'ascend' ? t('Ascend', lang) : tab === 'skill' ? t('Skill', lang) : t('Potential', lang)}
          </button>
        ))}
      </div>

      {detailTab === 'ascend' && (
        <div className="space-y-2">
          <div className="bg-black/60 border border-[#8c5d30] rounded-xl p-2.5 text-xs font-num space-y-1">
            <div>{t('Beast Crest', lang)} +{plus} · {lang === 'uk' ? 'Камені' : 'Stones'}: 1476/62</div>
            <div>{t('Copper Cost:', lang)} {fmtNum(state.player.gold)} / 418.00K</div>
          </div>
          <button
            onClick={() => {
              if (state.player.gold < 30000) return onToast(lang === 'uk' ? 'Потрібно 30К міді!' : 'Need 30K Copper!');
              sfx.ultimate();
              onUpdateState((p) => ({
                ...p,
                player: { ...p.player, gold: p.player.gold - 30000 },
                beastPlus: { ...p.beastPlus, [b.id]: plus + 1 },
              }));
              onToast(lang === 'uk' ? `${b.name} прорвано до +${plus + 1}!` : `${b.name} Ascended to +${plus + 1}!`);
            }}
            className="w-full min-h-[42px] rounded-xl bg-gradient-to-b from-[#48c958] to-[#247d2f] border border-[#ffd86b] font-extrabold text-xs"
          >
            {t('Ascend +1 (30K Copper)', lang)}
          </button>
        </div>
      )}

      {detailTab === 'skill' && (
        <div className="space-y-2">
          <div className="bg-black/65 border border-[#f7c948] rounded-xl p-2.5 text-[11px] leading-snug">
            {b.skill}
          </div>
          <button
            onClick={() => {
              sfx.coin();
              onUpdateState((p) => ({ ...p, workshopPower: p.workshopPower + 12000 }));
              onToast(lang === 'uk' ? `Навичку ${b.name} покращено! (+12К БМ)` : `${b.name} Skill Leveled Up! (+12K CP)`);
            }}
            className="w-full min-h-[42px] rounded-xl bg-gradient-to-b from-[#479bff] to-[#1c58b3] border border-[#ffd86b] font-extrabold text-xs"
          >
            {t('Level Up Skill', lang)}
          </button>
        </div>
      )}

      {detailTab === 'potential' && (
        <div className="space-y-2">
          <div className="bg-black/60 border border-[#8c5d30] rounded-xl p-2.5 text-xs font-num space-y-1">
            <div>{t('Potential', lang)} {t(`Lv.${b.potentialLv}`, lang)} ➔ {t(`Lv.${b.potentialLv + 1}`, lang)}</div>
            <div className="text-emerald-300">{t('All Allies HP +4% ➔ +5%', lang)}</div>
          </div>
          <button
            onClick={() => {
              sfx.coin();
              onUpdateState((p) => ({ ...p, workshopPower: p.workshopPower + 15000 }));
              onToast(lang === 'uk' ? `Потенціал ${b.name} пробуджено! (+15К БМ)` : `${b.name} Potential Unleashed! (+15K CP)`);
            }}
            className="w-full min-h-[42px] rounded-xl bg-gradient-to-b from-[#ff962e] to-[#b84a0b] border border-[#ffd86b] font-extrabold text-xs"
          >
            {t('Train Potential', lang)}
          </button>
        </div>
      )}
    </div>
  );
};

export const WarScreen: React.FC<WorldScreensProps> = ({
  state,
  onNavigate,
  onStartBattle,
  onToast,
  onOpenModal,
}) => {
  const lang = state.lang || 'uk';
  const [warView, setWarView] = useState<'hub' | 'kage'>('hub');

  if (warView === 'kage') {
    return (
      <div className="flex-1 bg-[radial-gradient(circle_at_50%_30%,#1e3f66_0%,#0b101b_100%)] p-3 flex flex-col justify-between text-white overflow-y-auto">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setWarView('hub')}
            className="px-2.5 py-1 rounded-lg bg-black/70 border border-[#f7c948] text-xs font-bold text-[#ffe799]"
          >
            ⬅️ {t('Back', lang)}
          </button>
          <div className="font-display font-black text-base text-[#f7c948]">{t('Kage Match', lang)}</div>
          <span className="text-xs font-num text-amber-200">{lang === 'uk' ? 'Рейтинг: 59' : 'Ranking: 59'}</span>
        </div>

        <div className="bg-black/60 border-2 border-[#f7c948] rounded-2xl p-4 text-center space-y-2 my-1">
          <div className="text-4xl">🥷</div>
          <div className="font-display font-black text-lg text-[#f7c948]">{state.player.kageRank}</div>
          <div className="text-xs font-num text-amber-100/80">{lang === 'uk' ? 'Спроб підбору: 0/3' : 'Matching attempt: 0/3'}</div>
        </div>

        <div className="grid grid-cols-3 gap-1.5 text-[10.5px]">
          {[
            { label: t('Rank Info', lang), act: () => onOpenModal(t('Rank Info', lang), <p className="text-xs">{lang === 'uk' ? 'Перемагайте в матчах Каґе, щоб піднятися від Чуніна II до Легенди Каґе!' : 'Win Kage Matches to advance from Chunin II to Kage Legend!'}</p>) },
            { label: t('Adjust lineup', lang), act: () => onNavigate('lineup') },
            { label: t('Legend', lang), act: () => onOpenModal(t('Hall of Legends', lang), <p className="text-xs">{lang === 'uk' ? 'Топ Легенд Каґе:' : 'Top Kage Legend:'} 1. {state.player.name} · 2. Shisui007</p>) },
            { label: t('Record', lang), act: () => onToast(lang === 'uk' ? 'Останній матч: Перемога над Загоном Туману' : 'Recent Match: Victory vs Hidden Mist Squad') },
            { label: t('Rank Shop', lang), act: () => onNavigate('shop') },
            { label: t('Kage Plate', lang), act: () => onToast(lang === 'uk' ? 'Знак Каґе активний: Усі параметри +8%' : 'Kage Plate Active: All Attributes +8%') },
          ].map((b) => (
            <button
              key={b.label}
              onClick={b.act}
              className="min-h-[36px] rounded-lg bg-[#1d2738] border border-[#8c5d30] font-bold"
            >
              {b.label}
            </button>
          ))}
        </div>

        <button
          onClick={() => onStartBattle(`${t('Kage Match', lang)} · ${state.player.kageRank}`)}
          className="w-full min-h-[46px] mt-2 rounded-xl bg-gradient-to-b from-[#ff962e] to-[#b84a0b] border border-[#ffd86b] font-extrabold text-sm active:scale-95"
        >
          {t('Start matching', lang)}
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-[radial-gradient(circle_at_50%_35%,#5c1914_0%,#140808_100%)] p-3 flex flex-col justify-between text-white overflow-y-auto">
      <div className="space-y-2">
        <h3 className="font-display font-black text-base text-[#f7c948] text-center">⚔️ {t('Great Ninja War', lang)}</h3>
        <div className="bg-black/55 border border-[#8c5d30] rounded-xl p-2.5 text-xs space-y-1 font-num">
          <div className="flex justify-between font-bold text-[#f7c948]">
            <span>1. 👑 {state.player.name} [{t('Admin', lang)}]</span>
            <span>{fmtNum(calcCP(state))}</span>
          </div>
          <div className="flex justify-between text-stone-300">
            <span>2. Shisui007</span>
            <span>6.42M</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 my-2">
        {[
          { title: t('Rank', lang), sub: t('Server Arena', lang), act: () => onStartBattle({ title: lang === 'uk' ? 'Суперник рейтингової арени' : 'Ranked Arena Rival', isArena: true, enemyIds: ['gaara_war', 'kakashi', 'sasuke', 'naruto', 'sakura', 'shikamaru'] }) },
          { title: t('Brawl', lang), sub: t('Free-for-All', lang), act: () => onStartBattle({ title: lang === 'uk' ? 'Бійка ніндзя' : 'Ninja Brawl', isArena: true, enemyIds: ['guy', 'lee', 'neji', 'temari', 'kankuro', 'tenten'] }) },
          { title: t('Team Arena', lang), sub: t('3-Squad Clash', lang), act: () => onStartBattle({ title: lang === 'uk' ? 'Бій командної арени' : 'Team Arena Battle', isArena: true, enemyIds: ['itachi', 'kisame', 'pain', 'konan', 'deidara', 'kakuzu'] }) },
          { title: t('Kage Ranked Match', lang), sub: state.player.kageRank, act: () => setWarView('kage') },
          { title: t('Cross-Server Arena', lang), sub: t('Global Tiers', lang), act: () => onStartBattle({ title: lang === 'uk' ? 'Міжсерверний чемпіон' : 'Cross-Server Champion', isArena: true, enemyIds: ['minato', 'hashirama', 'tobirama', 'tsunade', 'jiraiya', 'kakashi_dms'] }) },
          { title: t('Cross-Server Supreme', lang), sub: t('Championship', lang), act: () => onStartBattle({ title: lang === 'uk' ? 'Вищий турнір' : 'Supreme Tournament', isArena: true, enemyIds: ['madara', 'obito', 'sasuke_rinne', 'naruto_kcm', 'nagato', 'itachi'] }) },
        ].map((mode) => (
          <button
            key={mode.title}
            onClick={mode.act}
            className="min-h-[60px] rounded-xl bg-gradient-to-b from-[#3c2c22] to-[#1f1612] border-2 border-[#b58442] p-2 text-left active:scale-95"
          >
            <div className="font-extrabold text-xs text-[#f7c948]">{mode.title}</div>
            <div className="text-[10px] text-stone-300">{mode.sub}</div>
          </button>
        ))}
      </div>

      <button
        onClick={() => onNavigate('konoha')}
        className="w-full min-h-[40px] rounded-xl bg-gradient-to-b from-[#e03e36] to-[#8c1711] border border-[#ffd86b] font-extrabold text-xs"
      >
        {t('Back to Konoha', lang)}
      </button>
    </div>
  );
};

export const BenefitScreen: React.FC<WorldScreensProps> = ({
  state,
  benefitTab,
  onSetBenefitTab,
  onNavigate,
  onUpdateState,
  onToast,
  onOpenModal,
  onCloseModal,
}) => {
  const lang = state.lang || 'uk';
  const [selectedVipView, setSelectedVipView] = useState(state.player.vip);
  const [freeClaimed, setFreeClaimed] = useState(false);
  const vipInfo = VIP_DATA[selectedVipView];

  const tabLabels: Record<typeof benefitTab, string> = {
    topup: t('Top-up', lang),
    vip: 'VIP',
    daily: t('Daily Pack', lang),
    privilege: t('Privilege Shop', lang),
  };

  const openSoulShopModal = () => {
    sfx.tap();
    const soulItems = [
      { name: '5-Star Excellent Ninja Shard', price: 60, tid: 'pain' },
      { name: '3 Factions Optional Star-Up Ninja', price: 16, tid: 'naruto' },
      { name: 'Veteran Magatama', price: 98, tid: '' },
      { name: 'Expert Magatama', price: 20, tid: '' },
      { name: '2-Star Exquisite Accessory', price: 50, tid: '' },
      { name: 'Jiraiya [Sage] Shard', price: 60, tid: 'jiraiya' },
      { name: 'Uchiha Madara Shard', price: 60, tid: 'madara' },
      { name: 'Karin Shard', price: 50, tid: 'karin' },
      { name: 'Konan Shard', price: 50, tid: 'konan' },
      { name: 'Jugo Shard', price: 50, tid: 'jugo' },
    ];
    onOpenModal(
      `👻 ${t('Soul Shop', lang)}`,
      <div className="space-y-2 text-xs max-h-[55vh] overflow-y-auto">
        <div className="grid grid-cols-2 gap-2">
          {soulItems.map((it) => (
            <div key={it.name} className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2 flex flex-col justify-between gap-1.5">
              <div className="flex items-center gap-1.5">
                {it.tid ? (
                  <div className="rounded overflow-hidden shrink-0">
                    <ShinobiPortrait id={it.tid} size={28} />
                  </div>
                ) : (
                  <span className="text-lg">🔮</span>
                )}
                <div className="text-[10px] font-extrabold leading-tight line-clamp-2">{t(it.name, lang)}</div>
              </div>
              <button
                onClick={() => {
                  sfx.coin();
                  onUpdateState((p) => ({
                    ...p,
                    ninjas: it.tid ? [...p.ninjas, { uid: p.nextUid, tid: it.tid, level: 1, stars: 5, adv: 1 }] : p.ninjas,
                    nextUid: it.tid ? p.nextUid + 1 : p.nextUid,
                    workshopPower: it.tid ? p.workshopPower : p.workshopPower + 10000,
                  }));
                  onCloseModal();
                  onToast(`${lang === 'uk' ? 'Обміняно' : 'Exchanged'}: ${t(it.name, lang)}!`);
                }}
                className="w-full py-1 rounded bg-gradient-to-b from-[#ff962e] to-[#b84a0b] text-white font-extrabold text-[10px]"
              >
                {t('Exchange', lang)} ({it.price})
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-[#f3e4c6] text-[#2b190d]">
      <div className="flex items-center bg-[#231814] border-b-2 border-[#8c5d30] overflow-x-auto no-scrollbar shrink-0">
        {(['topup', 'vip', 'daily', 'privilege'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => {
              sfx.tap();
              onSetBenefitTab(tab);
            }}
            className={`flex-1 min-w-[68px] min-h-[40px] px-1 text-[10px] font-extrabold border-b-3 whitespace-nowrap ${
              benefitTab === tab
                ? 'text-[#f7c948] bg-[#f7c948]/15 border-[#f7c948]'
                : 'text-[#c2b092] border-transparent'
            }`}
          >
            {tabLabels[tab]}
          </button>
        ))}
        <button
          onClick={() => onNavigate('konoha')}
          className="mr-1.5 my-1 px-2.5 py-1.5 rounded-lg bg-red-700 border border-[#ffd86b] text-white text-[10px] font-extrabold shrink-0"
        >
          {t('Back', lang)}
        </button>
      </div>

      {benefitTab === 'vip' && (
        <div className="flex flex-col flex-1 overflow-hidden">
          <div className="bg-gradient-to-r from-[#5a1612] to-[#2e0c0a] text-white px-3 py-2 border-b border-[#8c5d30] shrink-0">
            <div className="text-[11px] font-extrabold text-[#ffd86b]">
              {lang === 'uk'
                ? `Поповніть на 4,040 золота для VIP${Math.min(10, state.player.vip + 1)}`
                : `Recharge 4,040 Gold to become VIP${Math.min(10, state.player.vip + 1)}`}
            </div>
            <div className="mt-1 h-2.5 bg-black/60 rounded-full overflow-hidden border border-[#8c5d30]">
              <div className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 w-[60%]" />
            </div>
            <div className="text-[9px] text-right font-num text-amber-200 mt-0.5">5,960/10,000</div>
          </div>

          <div className="flex flex-1 overflow-hidden">
            <div className="w-20 bg-[#231814] overflow-y-auto shrink-0">
              {Object.keys(VIP_DATA).map((v) => {
                const num = Number(v);
                return (
                  <button
                    key={v}
                    onClick={() => {
                      sfx.tap();
                      setSelectedVipView(num);
                    }}
                    className={`w-full py-2.5 text-xs font-extrabold border-b border-stone-700 ${
                      selectedVipView === num ? 'text-[#f7c948] bg-[#f7c948]/15' : 'text-stone-300'
                    }`}
                  >
                    VIP{v}
                  </button>
                );
              })}
            </div>
            <div className="flex-1 p-3 overflow-y-auto space-y-2.5">
              <div className="bg-gradient-to-r from-[#4b2316] to-[#26120b] text-white rounded-xl p-2 flex items-center justify-between text-[10.5px]">
                <span>{t('Supreme Monthly Pass', lang)}</span>
                <span className="px-2 py-0.5 rounded bg-[#ff962e] font-bold">{t('To be activated', lang)}</span>
              </div>
              <h3 className="font-display font-black text-sm text-[#9e231b]">
                {lang === 'uk' ? `Привілеї VIP${selectedVipView}` : `VIP${selectedVipView} Privilege`}
              </h3>
              <div className="text-[11px] text-amber-900 font-num">
                {lang === 'uk' ? `Поповнення ${vipInfo.req} відкриває бонуси` : `Top-up ${vipInfo.req} in total to enjoy privileges`}
              </div>
              <ul className="text-xs list-disc pl-4 space-y-1">
                {vipInfo.perks.map((perk) => (
                  <li key={perk}>{perk}</li>
                ))}
              </ul>
              <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2.5 flex justify-between text-xs font-bold">
                <span>{t('Privilege Pack', lang)}</span>
                <span className="font-num">{vipInfo.pack}</span>
              </div>
              <button
                onClick={() => {
                  sfx.victory();
                  onUpdateState((p) => ({
                    ...p,
                    player: { ...p.player, vip: selectedVipView, gems: p.player.gems + 1000 },
                  }));
                  onToast(
                    lang === 'uk'
                      ? `👑 Активовано VIP ${selectedVipView} (+1000 самоцвітів)!`
                      : `👑 Activated VIP ${selectedVipView} (+1000 Gems Admin Bonus)!`
                  );
                }}
                className="w-full min-h-[42px] rounded-xl bg-gradient-to-b from-[#ff962e] to-[#b84a0b] border border-[#ffd86b] text-white font-extrabold text-xs"
              >
                {selectedVipView <= state.player.vip
                  ? `${t('Claim', lang)} VIP${selectedVipView} (${t('Admin', lang)})`
                  : `${lang === 'uk' ? 'Активувати' : 'Activate'} VIP${selectedVipView} (${t('Admin', lang)})`}
              </button>
            </div>
          </div>
        </div>
      )}

      {benefitTab === 'privilege' && (
        <div className="p-3 space-y-2.5 overflow-y-auto flex-1">
          <div className="bg-gradient-to-r from-[#731c15] to-[#360d09] text-white rounded-xl p-3 border border-[#f7c948]">
            <div className="font-display font-black text-sm text-[#ffd86b]">{t('Essential Adventure Pack', lang)}</div>
            <div className="text-[10px] text-amber-100/85">
              {t('Super Value Mighty Ninja · Extra Quest Privilege · Free Quick Training', lang)}
            </div>
          </div>
          {[
            {
              title: t('Summoning', lang),
              sub: lang === 'uk' ? 'Ексклюзивні масиви призову та багато контрактів!' : 'Super Exclusive Summoning Arrays, lots of Exquisite Contracts & Summoning Items!',
              btn: lang === 'uk' ? '$4.99 (Безкошт.)' : '$4.99 (Free)',
              soldOut: false,
              fn: () => onUpdateState((p) => ({ ...p, player: { ...p.player, summonOrbs: p.player.summonOrbs + 50, scrolls: p.player.scrolls + 20 } })),
            },
            {
              title: t('Kinjutsu Recruit', lang),
              sub: lang === 'uk' ? 'Отримуйте сувої кіндзюцу та елітні сувої 7 днів!' : 'Super value Kinjutsu Privilege! Claim Kinjutsu Scroll and Advanced Scroll daily for 7 days.',
              btn: lang === 'uk' ? '$9.99 (Безкошт.)' : '$9.99 (Free)',
              soldOut: false,
              fn: () => onUpdateState((p) => ({ ...p, player: { ...p.player, kinjutsuScrolls: p.player.kinjutsuScrolls + 10, scrolls: p.player.scrolls + 15 } })),
            },
            {
              title: t('Quick Combat', lang),
              sub: lang === 'uk' ? '+3 безкоштовні спроби тренувань щодня!' : 'Get 3 extra free Training attempts every day and lots of recruit items!',
              btn: lang === 'uk' ? '$9.99 (Безкошт.)' : '$9.99 (Free)',
              soldOut: false,
              fn: () => onUpdateState((p) => ({ ...p, player: { ...p.player, gems: p.player.gems + 680, pills: p.player.pills + 2000 } })),
            },
            {
              title: lang === 'uk' ? 'Елітні квести' : 'Advanced Quest',
              sub: lang === 'uk' ? 'Епічні квести при першому оновленні щодня!' : 'Epic quests for the first refresh every day!',
              btn: t('Sold out', lang),
              soldOut: true,
              fn: () => onUpdateState((p) => ({ ...p, player: { ...p.player, gems: p.player.gems + 300 } })),
            },
            {
              title: lang === 'uk' ? 'Люкс квести' : 'Deluxe Quest',
              sub: lang === 'uk' ? 'Легендарні квести на 3-му оновленні щодня!' : 'Legendary quests for the 3rd quest refresh every day!',
              btn: t('Sold out', lang),
              soldOut: true,
              fn: () => onUpdateState((p) => ({ ...p, player: { ...p.player, gems: p.player.gems + 500 } })),
            },
            {
              title: lang === 'uk' ? 'Привілей душ' : 'Soul Privilege',
              sub: lang === 'uk' ? '+2 безкоштовні спроби та ресурси щодня!' : 'Get 2 extra free attempts and 6 purchase attempts every day!',
              btn: lang === 'uk' ? '$4.99 (Безкошт.)' : '$4.99 (Free)',
              soldOut: false,
              fn: () => onUpdateState((p) => ({ ...p, player: { ...p.player, soulCoins: p.player.soulCoins + 1500, gems: p.player.gems + 300 } })),
            },
          ].map((pack) => (
            <div
              key={pack.title}
              className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2.5 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="font-extrabold text-xs">{pack.title}</div>
                <div className="text-[10px] text-amber-900/75 leading-snug">{pack.sub}</div>
              </div>
              <button
                onClick={() => {
                  sfx.coin();
                  pack.fn();
                  onToast(`${pack.title} — ${lang === 'uk' ? 'активовано!' : 'activated!'}`);
                }}
                className={`min-h-[36px] px-2.5 rounded-lg border border-[#ffd86b] text-white font-extrabold text-[10.5px] shrink-0 ${
                  pack.soldOut ? 'bg-stone-600' : 'bg-gradient-to-b from-[#ff962e] to-[#b84a0b]'
                }`}
              >
                {pack.btn}
              </button>
            </div>
          ))}
        </div>
      )}

      {benefitTab === 'daily' && (
        <div className="p-3 space-y-2.5 overflow-y-auto flex-1">
          <div className="bg-gradient-to-r from-[#731c15] to-[#360d09] text-white rounded-xl p-2.5 border border-[#f7c948] flex items-center justify-between">
            <div>
              <div className="font-display font-black text-xs text-[#ffd86b]">{t('Daily Limited Super Value Pack', lang)}</div>
              <div className="text-[10px] text-amber-100/80">{t('Grants corresponding VIP points', lang)}</div>
            </div>
            <div className="flex gap-1.5">
              <button
                onClick={openSoulShopModal}
                className="px-2 py-1 rounded bg-purple-800 border border-[#ffd86b] text-[10px] font-bold"
              >
                {t('Soul Shop', lang)}
              </button>
              <button
                onClick={() => {
                  if (freeClaimed) return onToast(lang === 'uk' ? 'Сьогодні вже забрано!' : 'Already claimed for today!');
                  sfx.coin();
                  setFreeClaimed(true);
                  onUpdateState((p) => ({ ...p, player: { ...p.player, gems: p.player.gems + 200, scrolls: p.player.scrolls + 5 } }));
                  onToast(lang === 'uk' ? 'Отримано безкошт. набір (+200 Самоцвітів, 5 Сувоїв)!' : 'Free Pack claimed (+200 Gems, 5 Scrolls)!');
                }}
                className="px-2 py-1 rounded bg-emerald-700 border border-[#ffd86b] text-[10px] font-bold"
              >
                {freeClaimed ? t('Claimed', lang) : t('Free Pack', lang)}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            {[
              { name: lang === 'uk' ? 'Набір $0.99' : '$0.99 Pack', desc: `120 ${t('Gems', lang)} + 250k ${t('Copper', lang)}`, fn: () => onUpdateState((p) => ({ ...p, player: { ...p.player, gems: p.player.gems + 120, gold: p.player.gold + 250000 } })) },
              { name: lang === 'uk' ? 'Набір $1.99' : '$1.99 Pack', desc: `240 ${t('Gems', lang)} + 500k ${t('Copper', lang)}`, fn: () => onUpdateState((p) => ({ ...p, player: { ...p.player, gems: p.player.gems + 240, gold: p.player.gold + 500000 } })) },
              { name: lang === 'uk' ? 'Набір $7.99' : '$7.99 Pack', desc: `500 ${t('Gems', lang)} + 10 ${t('Scrolls', lang)}`, fn: () => onUpdateState((p) => ({ ...p, player: { ...p.player, gems: p.player.gems + 500, scrolls: p.player.scrolls + 10, gold: p.player.gold + 750000 } })) },
            ].map((pk) => (
              <div key={pk.name} className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2 flex flex-col justify-between gap-2">
                <div>
                  <div className="font-extrabold text-[11px]">{pk.name}</div>
                  <div className="text-[9.5px] text-amber-900/75 mt-1">{pk.desc}</div>
                </div>
                <button
                  onClick={() => {
                    sfx.coin();
                    pk.fn();
                    onToast(`${pk.name} — ${t('Claimed', lang)}!`);
                  }}
                  className="w-full py-1.5 rounded-lg bg-gradient-to-b from-[#ff962e] to-[#b84a0b] text-white font-extrabold text-[10px]"
                >
                  {t('Claim', lang)}
                </button>
              </div>
            ))}
          </div>

          <div className="bg-[#fff8ea] border-2 border-[#b58442] rounded-xl p-3 flex items-center justify-between">
            <div>
              <div className="font-extrabold text-xs">🐱 {lang === 'uk' ? 'Купити все ($10.97)' : 'Purchase all (Original: $10.97)'}</div>
              <div className="text-[10.5px] text-amber-900/75">
                {lang === 'uk' ? '$9.99 · +2000 Самоцвітів + Сувої' : 'Now: $9.99 · Includes 2000 Gems + Optional Ninja'}
              </div>
            </div>
            <button
              onClick={() => {
                sfx.ultimate();
                onUpdateState((p) => ({ ...p, player: { ...p.player, gems: p.player.gems + 2000, gold: p.player.gold + 1500000, scrolls: p.player.scrolls + 15 } }));
                onToast(lang === 'uk' ? 'Придбано всі щоденні набори (+2000 Самоцвітів)!' : 'Purchased all Daily Packs (+2000 Gems)!');
              }}
              className="min-h-[38px] px-3 rounded-lg bg-gradient-to-b from-[#48c958] to-[#247d2f] text-white font-extrabold text-xs shrink-0"
            >
              {lang === 'uk' ? '$9.99 (Безкошт.)' : '$9.99 (Free)'}
            </button>
          </div>
        </div>
      )}

      {benefitTab === 'topup' && (
        <div className="p-3 space-y-2 overflow-y-auto flex-1">
          <div className="bg-gradient-to-r from-[#5a1612] to-[#2e0c0a] text-white rounded-xl p-2.5 border border-[#f7c948]">
            <div className="text-xs font-extrabold text-[#ffd86b]">
              {lang === 'uk'
                ? `Поповніть на 4,040 золота для VIP${Math.min(10, state.player.vip + 1)}`
                : `Recharge 4,040 Gold to become VIP${Math.min(10, state.player.vip + 1)}`}
            </div>
            <div className="mt-1 h-2 bg-black/60 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 w-[60%]" />
            </div>
          </div>
          {[
            { gold: 60, price: '$0.99' },
            { gold: 300, price: '$4.99' },
            { gold: 680, price: '$9.99' },
            { gold: 1280, price: '$19.99' },
            { gold: 1980, price: '$29.99' },
            { gold: 3280, price: '$49.99' },
            { gold: 6480, price: '$99.99' },
          ].map((tier) => (
            <div
              key={tier.gold}
              className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2.5 flex items-center justify-between gap-2"
            >
              <div>
                <div className="font-extrabold text-xs font-num flex items-center gap-1">
                  <GameSvgIcon id="gem" size={14} />
                  <span>{t('Buy and get', lang)} {tier.gold}</span>
                  <span className="ml-1 px-1.5 py-0.5 rounded bg-red-600 text-white text-[9px]">{t('First time', lang)}</span>
                </div>
                <div className="text-[10px] text-amber-900/75 font-num">
                  +{tier.gold} {t('Gems', lang)}
                </div>
              </div>
              <button
                onClick={() => {
                  sfx.coin();
                  onUpdateState((p) => ({ ...p, player: { ...p.player, gems: p.player.gems + tier.gold } }));
                  onToast(lang === 'uk' ? `+${tier.gold} самоцвітів додано!` : `+${tier.gold} Gold Ingots added!`);
                }}
                className="min-h-[36px] px-3 rounded-lg bg-gradient-to-b from-[#ff962e] to-[#b84a0b] border border-[#ffd86b] text-white font-extrabold text-xs shrink-0"
              >
                {tier.price} ({lang === 'uk' ? 'Безкошт.' : 'Free'})
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
