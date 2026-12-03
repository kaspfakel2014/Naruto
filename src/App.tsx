import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BattleArena } from './components/BattleArena';
import { KonohaMap, MainMenuWindowId } from './components/KonohaMap';
import { MainMenuWindowModal } from './components/MainMenuWindows';
import { AltarScreen, LineupScreen, NinjaDetailScreen, NinjaHubScreen } from './components/NinjaScreens';
import { PersonalSpaceModal } from './components/PersonalSpaceModal';
import { GameIconId, GameSvgIcon, ShinobiPortrait, TitleEmblemSvg } from './components/ShinobiArt';
import { BagScreen, KinjutsuScreen, LuckyScreen, RecruitScreen, ShopScreen, WorkshopScreen } from './components/TownScreens';
import { BeastScreen, BenefitScreen, ChallengeScreen, GuildScreen, TowerScreen, WarScreen } from './components/WorldScreens';
import { DEFAULT_NINJA_SHARDS, DEFAULT_STATE, EMBLEM_ICON_URL, LOADING_SPLASH_URL, TAILED_BEASTS, TEMPLATES, TITLE_BG_URL, TUTORIAL_STEPS, calcCP, fmtNum, getStageConfig, rollStageGearDrop } from './data/shinobiData';
import { setActiveLang, t } from './data/translations';
import { BattleConfig, ChatChannel, GameState, PlayerProfile, ScreenName } from './types/game';
import { sfx } from './utils/audio';

const STORAGE_KEY = 'shinobi_dawn_en_v2';

function gainAccountExp(player: PlayerProfile, amount: number): PlayerProfile {
  let exp = player.exp + amount;
  let level = player.level;
  let maxExp = player.maxExp;
  while (exp >= maxExp) {
    exp -= maxExp;
    level += 1;
    maxExp = Math.round(maxExp * 1.25);
  }
  return { ...player, level, exp, maxExp };
}

function loadInitialState(): GameState {
  const base = structuredClone(DEFAULT_STATE);
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<GameState>;
      if (parsed && parsed.player && Array.isArray(parsed.ninjas)) {
        const allowedHeroIds = new Set(['naruto', 'sasuke', 'kakashi', 'madara']);
        // Keep strictly only the 4 allowed ninjas
        let ninjas = parsed.ninjas.filter((n) => allowedHeroIds.has(n.tid));

        // Ensure all 4 characters are always present
        for (const baseNinja of base.ninjas) {
          if (!ninjas.some((n) => n.tid === baseNinja.tid)) {
            ninjas.push(structuredClone(baseNinja));
          }
        }

        // Guarantee equippedGear is defined with all 8 slots
        ninjas = ninjas.map((n) => {
          const defaultNinja = base.ninjas.find((bn) => bn.tid === n.tid);
          return {
            ...n,
            equippedGear: n.equippedGear ?? defaultNinja?.equippedGear ?? {},
          };
        });

        // Ensure lineup only points to existing ninjas
        const validUids = new Set(ninjas.map((n) => n.uid));
        const lineupSlots = (parsed.lineup?.slots || base.lineup.slots).map((uid) =>
          uid && validUids.has(uid) ? uid : null
        );

        const resolvedLang = parsed.lang || base.lang || 'uk';
        setActiveLang(resolvedLang);
        return {
          ...base,
          ...parsed,
          lang: resolvedLang,
          ninjas,
          nextUid: Math.max(10, parsed.nextUid || base.nextUid),
          lineup: {
            ...base.lineup,
            ...(parsed.lineup || {}),
            slots: lineupSlots,
          },
          player: {
            ...base.player,
            ...parsed.player,
            forgeStones: parsed.player.forgeStones ?? base.player.forgeStones,
            skillEssence: parsed.player.skillEssence ?? base.player.skillEssence,
          },
          skillShopBought: Array.isArray(parsed.skillShopBought) ? parsed.skillShopBought : base.skillShopBought,
          skillShopFreeRefresh: parsed.skillShopFreeRefresh ?? base.skillShopFreeRefresh,
          skillShopPaidRefresh: parsed.skillShopPaidRefresh ?? base.skillShopPaidRefresh,
          skillShopRotation: parsed.skillShopRotation ?? base.skillShopRotation,
          gearInventory: Array.isArray(parsed.gearInventory) ? parsed.gearInventory : base.gearInventory,
          nextGearId: parsed.nextGearId ?? base.nextGearId,
          ninjaShards: {
            naruto: 50,
            sasuke: 65,
            kakashi: 50,
            madara: 105,
            ...(parsed.ninjaShards || {}),
          },
          souls: { ...base.souls, ...parsed.souls },
          guild: {
            ...base.guild,
            ...parsed.guild,
            selectedBossTid: allowedHeroIds.has(parsed.guild?.selectedBossTid || '')
              ? parsed.guild!.selectedBossTid
              : 'madara',
          },
          beastPlus: { ...base.beastPlus, ...parsed.beastPlus },
          quests: parsed.quests?.length ? parsed.quests : base.quests,
          bag: parsed.bag?.length ? parsed.bag : base.bag,
          chat: parsed.chat?.length
            ? parsed.chat.map((c) => ({ ...c, channel: c.channel || 'World' }))
            : base.chat,
        };
      }
    }
  } catch {
    // Fallback to default
  }
  setActiveLang(base.lang || 'uk');
  return base;
}

export default function App() {
  const [gamePhase, setGamePhase] = useState<'TITLE' | 'LOADING' | 'PLAYING'>('TITLE');
  const [state, setState] = useState<GameState>(loadInitialState);
  const [screen, setScreen] = useState<ScreenName>('konoha');
  const [selectedUid, setSelectedUid] = useState<number>(1);
  const [benefitTab, setBenefitTab] = useState<'topup' | 'vip' | 'daily' | 'privilege'>('topup');
  const [toastMsg, setToastMsg] = useState('');
  const [serverTime, setServerTime] = useState('--:--:--');
  const [battleTarget, setBattleTarget] = useState<BattleConfig | null>(null);

  const [modal, setModal] = useState<{ title: string; content: React.ReactNode } | null>(null);
  const [activeMenuWindow, setActiveMenuWindow] = useState<MainMenuWindowId | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatChannel, setChatChannel] = useState<ChatChannel>('World');
  const [chatInput, setChatInput] = useState('');
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [adminNameInput, setAdminNameInput] = useState(state.player.name);
  const [musicOn, setMusicOn] = useState(sfx.musicEnabled);
  const [hudMenuOpen, setHudMenuOpen] = useState(false);
  const [personalSpaceOpen, setPersonalSpaceOpen] = useState(false);
  const [profileAvatarId, setProfileAvatarId] = useState('pain');
  const [equippedTitleId, setEquippedTitleId] = useState('red_warmth');
  const lang = state.lang || 'uk';

  useEffect(() => {
    setActiveLang(lang);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota issues
    }
  }, [state, lang]);

  useEffect(() => {
    const updateClock = () => {
      setServerTime(new Date().toLocaleTimeString('en-US', { hour12: false }));
    };
    updateClock();
    const t = setInterval(() => {
      updateClock();
      setState((prev) => ({
        ...prev,
        idleGold: prev.idleGold + 34,
      }));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(''), 2200);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const enterGame = useCallback(() => {
    sfx.ultimate();
    if (musicOn) {
      sfx.startMenuMusic();
    }
    setGamePhase('LOADING');
    setTimeout(() => {
      setGamePhase('PLAYING');
      showToast(lang === 'uk' ? `Ласкаво просимо на ${state.server}!` : `Welcome to ${state.server}!`);
      if (!state.tutorialDone) {
        setTutorialOpen(true);
      }
    }, 1350);
  }, [state.server, state.tutorialDone, showToast, musicOn, lang]);

  useEffect(() => {
    if (gamePhase === 'PLAYING' && !battleTarget && musicOn) {
      sfx.startMenuMusic();
    } else if (battleTarget) {
      sfx.stopMenuMusic();
    }
  }, [gamePhase, battleTarget, musicOn]);

  useEffect(() => {
    return () => {
      sfx.stopMenuMusic();
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (gamePhase === 'TITLE' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        enterGame();
      } else if (e.key === 'Escape') {
        if (tutorialOpen) setTutorialOpen(false);
        else if (personalSpaceOpen) setPersonalSpaceOpen(false);
        else if (chatOpen) setChatOpen(false);
        else if (activeMenuWindow) setActiveMenuWindow(null);
        else if (modal) setModal(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gamePhase, modal, activeMenuWindow, chatOpen, tutorialOpen, personalSpaceOpen, enterGame]);

  const cp = useMemo(() => calcCP(state), [state]);

  const openModal = useCallback((title: string, content: React.ReactNode) => {
    setModal({ title, content });
  }, []);

  const closeModal = useCallback(() => {
    setModal(null);
  }, []);

  const navigate = useCallback((next: ScreenName) => {
    setScreen(next);
  }, []);

  const openBenefit = useCallback((tab: 'topup' | 'vip' | 'daily' | 'privilege') => {
    setBenefitTab(tab);
    setScreen('benefit');
  }, []);

  const startLiveBattle = useCallback(
    (target: BattleConfig | string) => {
      const squad = state.lineup.slots
        .filter((id): id is number => id !== null)
        .map((uid) => state.ninjas.find((n) => n.uid === uid))
        .filter((n): n is NonNullable<typeof n> => Boolean(n));

      if (!squad.length) {
        showToast(lang === 'uk' ? 'Спочатку виставте шинобі у 3×3 розстановці!' : 'Deploy shinobi in your 3×3 Lineup first!');
        setScreen('lineup');
        return;
      }

      const cfg: BattleConfig = typeof target === 'string' ? { title: target } : { ...target };
      if (cfg.requiredFaction) {
        const hasReq = squad.some((n) => {
          const tpl = TEMPLATES.find((x) => x.id === n.tid);
          return tpl?.faction === cfg.requiredFaction;
        });
        if (!hasReq) {
          showToast(
            lang === 'uk'
              ? `Умова випробування: потрібен ніндзя фракції ${t(cfg.requiredFaction, lang)}!`
              : `Trial Condition: Deploy at least 1 ${cfg.requiredFaction} ninja!`
          );
          setScreen('lineup');
          return;
        }
      }

      sfx.slash();
      setBattleTarget({
        ...cfg,
        formation: state.lineup.formation,
        allySlots: state.lineup.slots,
      });
    },
    [state.lineup.slots, state.lineup.formation, state.ninjas, showToast, lang]
  );

  const openServerSelect = () => {
    sfx.tap();
    openModal(
      `🌐 ${t('Select Server', lang)}`,
      <div className="space-y-2 text-xs">
        {['S1 · Konoha [ADMIN]', 'S2 · Hidden Sand', 'S3 · Akatsuki', 'S147 · Global'].map((srv) => (
          <button
            key={srv}
            onClick={() => {
              sfx.tap();
              setState((prev) => ({ ...prev, server: srv }));
              closeModal();
              showToast(lang === 'uk' ? `Обрано ${srv}` : `Selected ${srv}`);
            }}
            className="w-full bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-3 flex items-center justify-between font-bold active:scale-[0.99]"
          >
            <span>🟢 {srv}</span>
            <span className="text-amber-800">{srv.includes('S1') ? '👑 Admin' : (lang === 'uk' ? 'Гравець' : 'Player')}</span>
          </button>
        ))}
      </div>
    );
  };

  const openIdleModal = () => {
    sfx.tap();
    const expPct = Math.min(100, Math.round((state.player.exp / state.player.maxExp) * 100));
    openModal(
      `⏳ ${t('Idle Income', lang)}`,
      <div className="space-y-3 text-xs">
        <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2.5 space-y-1.5">
          <div className="flex justify-between font-extrabold font-num">
            <span>{t(`LV. ${state.player.level}`, lang)}</span>
            <span>{lang === 'uk' ? 'Час: 04:30:00' : 'Time: 04:30:00'}</span>
          </div>
          <div className="text-[10.5px] text-amber-900/80 font-num">
            EXP: {state.player.exp.toLocaleString()} / {state.player.maxExp.toLocaleString()}
          </div>
          <div className="h-2 bg-stone-300 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-emerald-500 to-lime-400" style={{ width: `${expPct}%` }} />
          </div>
        </div>

        <div className="grid grid-cols-4 gap-1.5 text-center font-num">
          <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2">
            <div className="text-base">🪙</div>
            <div className="font-extrabold text-amber-900">{fmtNum(state.idleGold)}</div>
            <div className="text-[9.5px] text-stone-600">{t('Copper', lang)}</div>
          </div>
          <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2">
            <div className="text-base">💊</div>
            <div className="font-extrabold text-amber-900">{state.idlePills}</div>
            <div className="text-[9.5px] text-stone-600">{t('Pills', lang)}</div>
          </div>
          <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2">
            <div className="text-base">🔨</div>
            <div className="font-extrabold text-sky-800">+{Math.max(3, Math.floor(state.idlePills / 4))}</div>
            <div className="text-[9.5px] text-stone-600">{lang === 'uk' ? 'Камені' : 'Stones'}</div>
          </div>
          <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2">
            <div className="text-base">⭐</div>
            <div className="font-extrabold text-amber-900">{fmtNum(state.idleExp)} EXP</div>
            <div className="text-[9.5px] text-stone-600">EXP</div>
          </div>
        </div>

        <div className="text-[10.5px] text-center text-amber-900 font-bold">
          {lang === 'uk' ? `Бонус доходу від VIP${state.player.vip} (+${state.player.vip * 10}%)` : `Income bonus from VIP${state.player.vip} (+${state.player.vip * 10}%)`}
        </div>

        <button
          onClick={() => {
            sfx.coin();
            const idleStones = Math.max(3, Math.floor(state.idlePills / 4));
            setState((prev) => {
              const leveled = gainAccountExp(
                {
                  ...prev.player,
                  gold: prev.player.gold + prev.idleGold,
                  pills: prev.player.pills + prev.idlePills,
                  forgeStones: (prev.player.forgeStones || 0) + idleStones,
                },
                prev.idleExp
              );
              return {
                ...prev,
                player: leveled,
                idleGold: 0,
                idlePills: 0,
                idleExp: 0,
              };
            });
            closeModal();
            showToast(
              lang === 'uk'
                ? `Пасивний дохід: +${idleStones} Каменів спорядження та EXP отримано!`
                : `Idle Income: +${idleStones} Forge Stones & EXP claimed!`
            );
          }}
          className="w-full min-h-[44px] rounded-xl bg-gradient-to-b from-[#48c958] to-[#247d2f] border border-[#ffd86b] text-white font-extrabold"
        >
          {t('Claim All Rewards', lang)}
        </button>
      </div>
    );
  };

  const openQuestModal = () => {
    sfx.tap();
    openModal(
      `📜 ${t('Quest Rally', lang)}`,
      <div className="space-y-2.5 text-xs">
        <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2.5 space-y-1">
          <div className="flex justify-between font-bold font-num">
            <span>{t('Quest Privilege', lang)}</span>
            <span className="text-amber-800">{state.questRallyProgress}/22000</span>
          </div>
          <div className="h-2 bg-stone-300 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-emerald-500"
              style={{ width: `${Math.min(100, Math.round((state.questRallyProgress / 22000) * 100))}%` }}
            />
          </div>
        </div>

        {state.quests.map((q) => {
          const rankLabel = q.stars >= 5 ? 'S' : q.stars === 4 ? 'A' : 'B';
          const rankColor = q.stars >= 5 ? 'bg-red-700' : q.stars === 4 ? 'bg-purple-700' : 'bg-sky-700';
          return (
            <div
              key={q.id}
              className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2.5 flex items-center justify-between gap-2"
            >
              <div>
                <div className="font-extrabold flex items-center gap-1.5">
                  <span className={`px-1.5 py-0.2 rounded text-[9px] font-black text-white ${rankColor}`}>{rankLabel}</span>
                  <span>{t(q.title, lang)}</span>
                </div>
                <div className="text-[10.5px] text-amber-900/75">
                  {'★'.repeat(q.stars)} · {t(q.reward, lang)} · {t('Cost', lang)} {q.cost}
                </div>
              </div>
              {q.done ? (
                <span className="text-emerald-700 font-extrabold px-2">✓ {t('Claimed', lang)}</span>
              ) : (
                <button
                  onClick={() => {
                    sfx.coin();
                    setState((prev) => ({
                      ...prev,
                      player: { ...prev.player, gems: prev.player.gems + q.gems },
                      questRallyProgress: prev.questRallyProgress + 400,
                      quests: prev.quests.map((item) => (item.id === q.id ? { ...item, done: true } : item)),
                    }));
                    closeModal();
                    showToast(lang === 'uk' ? `Завдання виконано: +${q.gems} Самоцвітів!` : `Quest completed: +${q.gems} Gems!`);
                  }}
                  className="min-h-[34px] px-3 rounded-lg bg-gradient-to-b from-[#48c958] to-[#247d2f] border border-[#ffd86b] text-white font-extrabold shrink-0"
                >
                  {t('Claim', lang)}
                </button>
              )}
            </div>
          );
        })}

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            onClick={() => {
              sfx.tap();
              setState((prev) => ({
                ...prev,
                quests: prev.quests.map((q) => ({ ...q, done: false })),
              }));
              closeModal();
              showToast(lang === 'uk' ? 'Завдання оновлено!' : '1 Refresh used — quests reset!');
            }}
            className="min-h-[38px] rounded-lg bg-gradient-to-b from-[#479bff] to-[#1c58b3] border border-[#ffd86b] text-white font-extrabold"
          >
            {t('Free Refresh', lang)}
          </button>
          <button
            onClick={() => {
              sfx.coin();
              const pending = state.quests.filter((q) => !q.done);
              const totalGems = pending.reduce((sum, q) => sum + q.gems, 0);
              setState((prev) => ({
                ...prev,
                player: { ...prev.player, gems: prev.player.gems + totalGems },
                questRallyProgress: prev.questRallyProgress + pending.length * 400,
                quests: prev.quests.map((q) => ({ ...q, done: true })),
              }));
              closeModal();
              showToast(lang === 'uk' ? `Отримано всі завдання (+${totalGems} Самоцвітів)!` : `Claimed all quests (+${totalGems} Gems)!`);
            }}
            className="min-h-[38px] rounded-lg bg-gradient-to-b from-[#ff962e] to-[#b84a0b] border border-[#ffd86b] text-white font-extrabold"
          >
            {t('Claim all', lang)}
          </button>
        </div>
      </div>
    );
  };

  const openMenuWindow = useCallback((id: MainMenuWindowId) => {
    setActiveMenuWindow(id);
  }, []);

  const openRankingModal = () => {
    openModal(
      `🏆 ${t('Hero Rankings', lang)} · S1`,
      <div className="space-y-2 text-xs font-num">
        <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2.5 flex justify-between font-extrabold">
          <span>1. 👑 {state.player.name} [Admin]</span>
          <span>{fmtNum(cp)}</span>
        </div>
        <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2.5 flex justify-between">
          <span>2. Shisui007</span>
          <span>6.42M</span>
        </div>
        <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2.5 flex justify-between">
          <span>3. MinatoFlash</span>
          <span>5.91M</span>
        </div>
      </div>
    );
  };

  const openChatModal = useCallback(() => {
    sfx.tap();
    setChatOpen(true);
  }, []);

  const openAdminModal = () => {
    sfx.tap();
    openModal(
      `👑 ${t('Admin S1', lang)}`,
      <div className="space-y-2.5 text-xs">
        <div className="flex gap-2">
          <input
            value={adminNameInput}
            onChange={(e) => setAdminNameInput(e.target.value)}
            className="flex-1 px-2.5 py-2 rounded-lg border border-[#8c5d30] bg-white text-[#2b190d]"
          />
          <button
            onClick={() => {
              sfx.tap();
              setState((p) => ({ ...p, player: { ...p.player, name: adminNameInput || 'Kasper' } }));
              showToast(lang === 'uk' ? 'Ім’я гравця оновлено!' : 'Player name updated!');
            }}
            className="px-3 rounded-lg bg-gradient-to-b from-[#479bff] to-[#1c58b3] border border-[#ffd86b] text-white font-extrabold"
          >
            {t('Rename', lang)}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => {
              sfx.coin();
              setState((p) => ({ ...p, player: { ...p.player, gold: p.player.gold + 1000000 } }));
              showToast('+1M Copper');
            }}
            className="min-h-[40px] rounded-lg bg-gradient-to-b from-[#ff962e] to-[#b84a0b] border border-[#ffd86b] text-white font-extrabold"
          >
            +1M Copper
          </button>
          <button
            onClick={() => {
              sfx.coin();
              setState((p) => ({ ...p, player: { ...p.player, gems: p.player.gems + 10000 } }));
              showToast('+10K Gems');
            }}
            className="min-h-[40px] rounded-lg bg-gradient-to-b from-[#479bff] to-[#1c58b3] border border-[#ffd86b] text-white font-extrabold"
          >
            +10K Gems
          </button>
          <button
            onClick={() => {
              sfx.coin();
              setState((p) => ({
                ...p,
                player: {
                  ...p.player,
                  scrolls: p.player.scrolls + 100,
                  kinjutsuScrolls: p.player.kinjutsuScrolls + 50,
                },
              }));
              showToast('+100 Scrolls & +50 Kinjutsu');
            }}
            className="min-h-[40px] rounded-lg bg-gradient-to-b from-[#48c958] to-[#247d2f] border border-[#ffd86b] text-white font-extrabold"
          >
            +Scrolls
          </button>
          <button
            onClick={() => {
              sfx.coin();
              setState((p) => ({ ...p, player: { ...p.player, vip: Math.min(10, p.player.vip + 1) } }));
              showToast('VIP +1!');
            }}
            className="min-h-[40px] rounded-lg bg-gradient-to-b from-[#e03e36] to-[#8c1711] border border-[#ffd86b] text-white font-extrabold"
          >
            +1 VIP
          </button>
          <button
            onClick={() => {
              sfx.coin();
              setState((p) => ({ ...p, player: { ...p.player, wishCoins: p.player.wishCoins + 50 } }));
              showToast('+50 Wish Coins');
            }}
            className="min-h-[40px] rounded-lg bg-gradient-to-b from-[#ff962e] to-[#b84a0b] border border-[#ffd86b] text-white font-extrabold"
          >
            +50 Coins
          </button>
          <button
            onClick={() => {
              sfx.coin();
              setState((p) => ({ ...p, player: { ...p.player, attempts: p.player.attempts + 5 } }));
              showToast('+5 Tower Attempts');
            }}
            className="min-h-[40px] rounded-lg bg-gradient-to-b from-[#479bff] to-[#1c58b3] border border-[#ffd86b] text-white font-extrabold"
          >
            +5 Attempts
          </button>
        </div>

        <button
          onClick={() => {
            localStorage.removeItem(STORAGE_KEY);
            setState(structuredClone(DEFAULT_STATE));
            closeModal();
            showToast('Server 1 progress reset!');
          }}
          className="w-full min-h-[42px] rounded-lg bg-gradient-to-b from-[#e03e36] to-[#8c1711] border border-[#ffd86b] text-white font-extrabold"
        >
          🔄 Reset Server 1
        </button>
      </div>
    );
  };

  const deployed = state.lineup.slots
    .filter((id): id is number => id !== null)
    .map((uid) => state.ninjas.find((n) => n.uid === uid))
    .filter((n): n is NonNullable<typeof n> => Boolean(n));

  const squadForBattle = deployed.length >= 6
    ? deployed.slice(0, 6)
    : [...deployed, ...state.ninjas.filter((n) => !deployed.some((d) => d.uid === n.uid))].slice(0, 6);

  const activeBeastObj = TAILED_BEASTS.find((b) => b.id === state.lineup.beast) || TAILED_BEASTS[0];

  const hasReadyShards = Object.values(state.ninjaShards || DEFAULT_NINJA_SHARDS).some((qty) => qty >= 50);

  const bottomTabs: { id: ScreenName; icon: GameIconId; label: string; center?: boolean; hasDot?: boolean }[] = [
    { id: 'konoha', icon: 'konoha', label: 'Konoha' },
    { id: 'ninja', icon: 'ninja', label: 'Ninja', hasDot: state.ninjas.length > 0 },
    { id: 'bag', icon: 'bag', label: 'Bag', hasDot: hasReadyShards },
    { id: 'challenge', icon: 'challenge', label: 'Training', center: true, hasDot: true },
    { id: 'tower', icon: 'trial', label: 'Trial', hasDot: true },
    { id: 'guild', icon: 'guild', label: 'Guild', hasDot: true },
    { id: 'beast', icon: 'beast', label: 'Tailed Beast' },
  ];

  return (
    <div className="relative w-full h-[100dvh] bg-[#080608] flex items-center justify-center overflow-hidden">
      {/* Ambient full-viewport backdrop for desktop framing */}
      <img
        src={TITLE_BG_URL}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-30 blur-md scale-105 select-none"
      />
      <div className="pointer-events-none absolute inset-0 bg-radial from-transparent via-[#0b0708]/70 to-[#050304]/95" />

      <div className="relative z-10 w-full max-w-[460px] h-full md:h-[94dvh] md:max-h-[900px] md:rounded-3xl md:border-2 md:border-[#f7c948]/45 bg-[#120d0b] overflow-hidden flex flex-col shadow-[0_0_60px_rgba(0,0,0,0.95)]">
        {/* TITLE SCREEN */}
        {gamePhase === 'TITLE' && (
          <div className="absolute inset-0 z-50 bg-[#0b0d18] flex flex-col justify-between p-4 pt-safe pb-safe overflow-hidden">
            <img
              src={TITLE_BG_URL}
              alt="Shinobi Warriors Overlooking Konoha"
              referrerPolicy="no-referrer"
              className="pointer-events-none absolute inset-0 w-full h-full object-cover select-none"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#070913]/80 via-[#070913]/10 to-[#080910]/95" />

            <div className="relative z-10 flex justify-between items-start">
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => {
                    sfx.tap();
                    showToast(`${t('Account', lang)}: ${state.player.name}`);
                  }}
                  className="w-11 h-11 rounded-full bg-[#120e0c]/88 border border-[#f7c948] flex flex-col items-center justify-center text-sm active:scale-95 shadow-lg"
                >
                  👤<span className="text-[7px] text-[#ffe799] font-extrabold">{t('Account', lang)}</span>
                </button>
                <button
                  onClick={() => {
                    sfx.tap();
                    openModal(
                      t('Notice', lang),
                      <p className="text-xs leading-relaxed">
                        {lang === 'uk'
                          ? 'Сервер 1 активний! Повна підтримка iOS та Android, тактичні бої 6 на 6, призови, вівтар пробудження 14 зірок та рейтинг Каґе.'
                          : 'Server 1 is live! Full iOS & Android support, active turn-based Jutsu combat, VIP 0-10 benefits, Summons Array, Ninja Altar 14-Star Awakening, and Kage Ranked Match.'}
                      </p>
                    );
                  }}
                  className="w-11 h-11 rounded-full bg-[#120e0c]/88 border border-[#f7c948] flex flex-col items-center justify-center text-sm active:scale-95 shadow-lg"
                >
                  📢<span className="text-[7px] text-[#ffe799] font-extrabold">{t('Notice', lang)}</span>
                </button>
              </div>
              <div className="flex flex-col items-end gap-1.5">
                <div className="bg-black/75 backdrop-blur-xs border border-[#f7c948] rounded-xl px-3 py-1.5 text-xs font-bold text-[#ffe799] shadow-lg">
                  {t('Login:', lang)} {state.player.name}
                </div>
                <div className="flex items-center gap-1 bg-black/80 border border-[#f7c948]/80 rounded-xl p-0.5 shadow-lg">
                  <button
                    onClick={() => {
                      sfx.tap();
                      setState((p) => ({ ...p, lang: 'uk' }));
                      showToast('Мову змінено на Українську 🇺🇦');
                    }}
                    className={`px-2 py-1 rounded-lg text-[10px] font-black transition-colors ${
                      lang === 'uk' ? 'bg-[#f7c948] text-[#2b190d]' : 'text-stone-300'
                    }`}
                  >
                    🇺🇦 УКР
                  </button>
                  <button
                    onClick={() => {
                      sfx.tap();
                      setState((p) => ({ ...p, lang: 'en' }));
                      showToast('Language: English 🇬🇧');
                    }}
                    className={`px-2 py-1 rounded-lg text-[10px] font-black transition-colors ${
                      lang === 'en' ? 'bg-[#f7c948] text-[#2b190d]' : 'text-stone-300'
                    }`}
                  >
                    🇬🇧 ENG
                  </button>
                </div>
              </div>
            </div>

            <div className="relative z-10 text-center mt-28 sm:mt-36 mb-auto space-y-1.5">
              <div className="inline-flex flex-col items-center">
                <div className="relative rounded-2xl p-0.5 bg-gradient-to-b from-[#fff3b0] via-[#f7c948] to-[#9b4a00] shadow-[0_8px_28px_rgba(247,201,72,0.45)]">
                  <img
                    src={EMBLEM_ICON_URL}
                    alt="Shinobi Dawn Crest"
                    referrerPolicy="no-referrer"
                    className="w-20 h-20 rounded-[14px] object-cover block"
                  />
                </div>
                <div className="-mt-2.5">
                  <TitleEmblemSvg />
                </div>
              </div>
            </div>

            <div className="relative z-10 space-y-2.5">
              <div className="flex justify-center gap-2 items-end">
                {['sasuke', 'naruto', 'kakashi', 'madara'].map((id, i) => (
                  <div
                    key={id}
                    className={`rounded-xl overflow-hidden border-2 border-[#f7c948] shadow-xl bg-[#1a1210] ${
                      i === 1 ? '-translate-y-1.5 scale-105' : ''
                    }`}
                  >
                    <ShinobiPortrait id={id} size={i === 1 ? 58 : 46} />
                  </div>
                ))}
              </div>
              <div className="bg-black/68 border-y border-[#8c5d30] py-1.5 px-2 text-xs text-[#ffe3a3] italic text-center">
                {t('"There is no point accepting a fate I do not desire."', lang)}
              </div>

              <button
                onClick={openServerSelect}
                className="w-full bg-[#0f0c0a]/90 border border-[#f7c948] rounded-xl px-3.5 py-2.5 flex justify-between items-center text-xs active:scale-[0.99]"
              >
                <span>
                  <span className="text-emerald-400">●</span> <b>{state.server}</b>
                </span>
                <span className="text-emerald-400 font-extrabold">{t('Switch Server ▾', lang)}</span>
              </button>

              <button
                onClick={enterGame}
                className="w-full min-h-[52px] rounded-xl border-2 border-[#fff3b0] bg-gradient-to-b from-[#ffcf40] to-[#d47e00] text-[#3a1900] text-xl font-display font-black shadow-lg active:scale-[0.98] transition-transform"
              >
                {t('Start Game', lang)}
              </button>

              <div className="text-center text-[10px] text-stone-300/80">
                {t('Tap "Start Game" or press Enter · iOS / Android', lang)}
              </div>
            </div>
          </div>
        )}

        {/* LOADING */}
        {gamePhase === 'LOADING' && (
          <div className="absolute inset-0 z-50 bg-[#0b0807] flex flex-col justify-end overflow-hidden">
            <img
              src={LOADING_SPLASH_URL}
              alt="Shinobi Squad Loading"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-black/30" />
            <div className="relative z-10 px-6 pb-10 space-y-3">
              <div className="text-center">
                <div className="text-[11px] uppercase tracking-[0.25em] text-[#ffd966] font-extrabold">
                  {t('Shinobi Dawn', lang)}
                </div>
                <div className="font-display font-black text-xl text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                  {t('Entering Konoha...', lang)}
                </div>
              </div>
              <div className="h-3 w-full rounded-full bg-black/75 border border-[#f7c948]/60 overflow-hidden p-0.5 shadow-lg">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#ff7700] via-[#ffcf40] to-[#fff3b0] transition-all duration-1000"
                  style={{ width: '92%' }}
                />
              </div>
              <div className="text-center text-[10px] text-stone-200/90 font-semibold">
                {t('Loading Shinobi Data, Formations & Chakra Network...', lang)}
              </div>
            </div>
          </div>
        )}

        {/* TOP HUD */}
        <header className="relative z-30 bg-seigaiha-green pt-safe shrink-0 shadow-[0_3px_10px_rgba(0,0,0,0.55)]">
          <div className="px-2 pt-1.5 pb-1 flex items-center gap-2">
            {/* Circular Gold-Framed Avatar with Bottom Level Plate */}
            <button
              onClick={() => {
                sfx.tap();
                setPersonalSpaceOpen(true);
              }}
              className="relative shrink-0 active:scale-95 pb-1"
              aria-label={state.player.name}
            >
              <div className="w-12 h-12 rounded-full border-2 border-[#f7c948] overflow-hidden bg-[#1a140f] shadow-[0_0_0_2px_#7a5116,0_3px_8px_rgba(0,0,0,0.75)]">
                <ShinobiPortrait id={profileAvatarId} size={48} />
              </div>
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 bg-[#16100b] border border-[#e3b84f] text-[#fff4d4] text-[9.5px] font-game font-bold px-2 py-[0.5px] rounded shadow-md leading-tight">
                {state.player.level}
              </span>
            </button>

            {/* Right Stack: Name + VIP + Currencies on Row 1, Battle Power + Server Time + Menu on Row 2 */}
            <div className="flex-1 min-w-0 flex flex-col gap-0.5">
              <div className="flex items-center justify-between gap-1">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="font-game font-bold text-[13px] text-white text-stroke-sm truncate">
                    {state.player.name}
                  </span>
                  <button
                    onClick={() => {
                      sfx.tap();
                      openBenefit('vip');
                    }}
                    className="bg-gradient-to-b from-[#693a12] to-[#2e1607] border border-[#e5b84b] rounded px-1.5 py-[1px] text-[10px] font-game font-bold text-[#ffcf40] text-stroke-sm shrink-0 active:scale-95"
                  >
                    VIP {state.player.vip}
                  </button>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <div className="flex items-center gap-1 bg-[#0a130c]/88 border border-[#65794d] rounded-md pl-1 pr-0.5 py-[1px] text-[10.5px] font-game font-bold text-white text-stroke-sm">
                    <GameSvgIcon id="coin" size={14} />
                    <span>{fmtNum(state.player.gold)}</span>
                    <button
                      onClick={openAdminModal}
                      className="w-4 h-4 rounded-sm bg-gradient-to-b from-[#ffe26a] to-[#d4860f] border border-[#fff2a8] text-[#4a1e04] text-[11px] font-black leading-none flex items-center justify-center active:scale-95"
                      aria-label="Add Copper"
                    >
                      +
                    </button>
                  </div>
                  <div className="flex items-center gap-1 bg-[#0a130c]/88 border border-[#65794d] rounded-md pl-1 pr-0.5 py-[1px] text-[10.5px] font-game font-bold text-white text-stroke-sm">
                    <GameSvgIcon id="gem" size={14} />
                    <span>{state.player.gems}</span>
                    <button
                      onClick={() => openBenefit('topup')}
                      className="w-4 h-4 rounded-sm bg-gradient-to-b from-[#ffe26a] to-[#d4860f] border border-[#fff2a8] text-[#4a1e04] text-[11px] font-black leading-none flex items-center justify-center active:scale-95"
                      aria-label="Add Gems"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-1.5">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="bg-gradient-to-b from-[#ef4444] to-[#991b1b] border border-[#fca5a5]/60 rounded px-1.5 py-[0.5px] text-[9.5px] font-game font-bold italic text-white text-stroke-sm -skew-x-6 shrink-0">
                    Battle
                  </span>
                  <span className="font-game font-bold text-[16px] leading-none text-white text-stroke-dark tracking-wide truncate">
                    {cp.toLocaleString()}
                  </span>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <span className="text-[8.5px] font-game font-semibold text-white/95 text-stroke-sm whitespace-nowrap">
                    {t('Server Time:', lang)} UTC-4 {serverTime}
                  </span>
                  <button
                    onClick={() => {
                      sfx.tap();
                      setHudMenuOpen((v) => !v);
                    }}
                    className={`w-6 h-5 rounded border flex items-center justify-center text-[11px] font-bold active:scale-95 transition-colors ${
                      hudMenuOpen
                        ? 'bg-[#f7c948] border-white text-[#2b190d]'
                        : 'bg-[#102617]/90 border-[#d4a448] text-[#ffe799]'
                    }`}
                    aria-label="Utility Menu"
                  >
                    ☰
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Compact Utility Dropdown Menu (ENG/УКР, BGM, Guide, Admin) */}
          {hudMenuOpen && (
            <div className="absolute right-2 top-[calc(100%-2px)] z-40 bg-[#112416]/96 border-2 border-[#d4a448] rounded-xl p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.85)] flex items-center gap-1">
              <button
                onClick={() => {
                  const nextLang = lang === 'uk' ? 'en' : 'uk';
                  sfx.tap();
                  setState((p) => ({ ...p, lang: nextLang }));
                  setHudMenuOpen(false);
                  showToast(nextLang === 'uk' ? 'Мову змінено на Українську 🇺🇦' : 'Language switched to English 🇬🇧');
                }}
                className="bg-[#231914] border border-[#f7c948]/85 text-[#ffe799] text-[10px] font-game font-bold px-2 py-1 rounded-lg active:scale-95 whitespace-nowrap"
              >
                {lang === 'uk' ? '🇺🇦 УКР' : '🇬🇧 ENG'}
              </button>
              <button
                onClick={() => {
                  const next = sfx.toggleMenuMusic();
                  setMusicOn(next);
                  setHudMenuOpen(false);
                  showToast(next ? (lang === 'uk' ? 'Музика Конохи увімк.' : 'Menu BGM: Calm Konoha On') : (lang === 'uk' ? 'Звук вимкнено' : 'Menu BGM: Muted'));
                }}
                className={`border text-[10px] font-game font-bold px-2 py-1 rounded-lg active:scale-95 whitespace-nowrap ${
                  musicOn
                    ? 'bg-[#1f3b26] border-emerald-400/80 text-emerald-100'
                    : 'bg-[#251c19] border-stone-500/80 text-stone-300'
                }`}
              >
                {musicOn ? `🎵 ${t('BGM', lang)}` : `🔇 ${t('Mute', lang)}`}
              </button>
              <button
                onClick={() => {
                  sfx.tap();
                  setHudMenuOpen(false);
                  setTutorialOpen(true);
                }}
                className="bg-[#231914] border border-[#f7c948]/85 text-[#ffe799] text-[10px] font-game font-bold px-2 py-1 rounded-lg active:scale-95 whitespace-nowrap"
              >
                📖 {t('Guide', lang)}
              </button>
              <button
                onClick={() => {
                  setHudMenuOpen(false);
                  openAdminModal();
                }}
                className="flex items-center gap-1 bg-gradient-to-r from-[#b8251e] to-[#e86b24] border border-[#f7c948] text-white text-[10px] font-game font-bold px-2 py-1 rounded-lg active:scale-95 whitespace-nowrap"
              >
                <img src={EMBLEM_ICON_URL} alt="" className="w-3.5 h-3.5 rounded-full object-cover" />
                <span>{t('Admin S1', lang)}</span>
              </button>
            </div>
          )}

          {/* Thin Green EXP Progress Bar Directly Under Header */}
          <div className="w-full h-[4px] bg-[#08150c] border-t border-[#285e36]">
            <div
              className="h-full bg-gradient-to-r from-[#22c55e] via-[#4ade80] to-[#a3e635] transition-all duration-300"
              style={{
                width: `${Math.min(100, Math.max(6, Math.round((state.player.exp / Math.max(1, state.player.maxExp)) * 100)))}%`,
              }}
            />
          </div>
        </header>

        {/* SEPARATE THIN ANNOUNCEMENT MARQUEE STRIP UNDER HEADER */}
        <button
          type="button"
          onClick={() => {
            sfx.tap();
            openModal(
              t('Notice', lang),
              <div className="space-y-2 text-xs leading-relaxed">
                <p>
                  {lang === 'uk'
                    ? 'Сервер 1 активний! Покрокова бойова RPG: формування 3×3, призов звірів, Вівтар пробудження 14★ та щоденна Арена Каґе.'
                    : 'Server 1 is live! Active turn-based Jutsu combat, 3×3 formations, Summons Array, Ninja Altar 14-Star Awakening, and Kage Ranked Match.'}
                </p>
                {state.guild.announcement && (
                  <p className="text-amber-900 font-bold border-t border-[#cbb68f] pt-1.5">
                    📢 {state.guild.announcement}
                  </p>
                )}
              </div>
            );
          }}
          className="relative z-20 w-full h-[20px] shrink-0 bg-[#120b07]/95 border-b border-[#8c5d30]/75 overflow-hidden flex items-center text-left"
          aria-label={t('Notice', lang)}
        >
          <span className="shrink-0 bg-[#8c1f16] border-r border-[#f7c948]/70 px-1.5 h-full flex items-center text-[9px] font-game font-bold text-[#ffe799] z-10 shadow-sm">
            📢
          </span>
          <div className="flex-1 overflow-hidden relative h-full flex items-center">
            <div className="animate-marquee text-[10px] font-game font-semibold text-[#ffe8a3] tracking-wide">
              <span className="px-6">
                {lang === 'uk'
                  ? `S1 · Коноха: ${state.guild.announcement}  •  Проходьте етапи для вибивання спорядження та каменів кузні!  •  ${state.seekingRecords[0] || ''}`
                  : `S1 · Konoha: ${state.guild.announcement}  •  Clear stages to farm Gear & Forge Stones!  •  ${state.seekingRecords[0] || ''}`}
              </span>
              <span className="px-6" aria-hidden="true">
                {lang === 'uk'
                  ? `S1 · Коноха: ${state.guild.announcement}  •  Проходьте етапи для вибивання спорядження та каменів кузні!  •  ${state.seekingRecords[0] || ''}`
                  : `S1 · Konoha: ${state.guild.announcement}  •  Clear stages to farm Gear & Forge Stones!  •  ${state.seekingRecords[0] || ''}`}
              </span>
            </div>
          </div>
        </button>

        {/* MAIN VIEWPORT */}
        <main className="relative flex-1 overflow-hidden flex flex-col">
          {screen === 'konoha' && (
            <KonohaMap
              lang={lang}
              onNavigate={navigate}
              onOpenBenefit={openBenefit}
              onOpenIdle={openIdleModal}
              onOpenQuests={openQuestModal}
              onOpenChat={openChatModal}
              onOpenMenuWindow={openMenuWindow}
              onOpenRanking={openRankingModal}
            />
          )}
          {screen === 'ninja' && (
            <NinjaHubScreen
              state={state}
              selectedUid={selectedUid}
              onSelectNinja={setSelectedUid}
              onNavigate={navigate}
              onUpdateState={setState}
              onToast={showToast}
              onOpenModal={openModal}
              onCloseModal={closeModal}
            />
          )}
          {screen === 'detail' && (
            <NinjaDetailScreen
              state={state}
              selectedUid={selectedUid}
              onSelectNinja={setSelectedUid}
              onNavigate={navigate}
              onUpdateState={setState}
              onToast={showToast}
              onOpenModal={openModal}
              onCloseModal={closeModal}
            />
          )}
          {screen === 'lineup' && (
            <LineupScreen
              state={state}
              selectedUid={selectedUid}
              onSelectNinja={setSelectedUid}
              onNavigate={navigate}
              onUpdateState={setState}
              onToast={showToast}
              onOpenModal={openModal}
              onCloseModal={closeModal}
            />
          )}
          {screen === 'altar' && (
            <AltarScreen
              state={state}
              selectedUid={selectedUid}
              onSelectNinja={setSelectedUid}
              onNavigate={navigate}
              onUpdateState={setState}
              onToast={showToast}
              onOpenModal={openModal}
              onCloseModal={closeModal}
            />
          )}
          {screen === 'bag' && (
            <BagScreen
              state={state}
              onNavigate={navigate}
              onUpdateState={setState}
              onToast={showToast}
              onOpenModal={openModal}
              onCloseModal={closeModal}
            />
          )}
          {screen === 'shop' && (
            <ShopScreen
              state={state}
              onNavigate={navigate}
              onUpdateState={setState}
              onToast={showToast}
              onOpenModal={openModal}
              onCloseModal={closeModal}
            />
          )}
          {screen === 'recruit' && (
            <RecruitScreen
              state={state}
              onNavigate={navigate}
              onUpdateState={setState}
              onToast={showToast}
              onOpenModal={openModal}
              onCloseModal={closeModal}
            />
          )}
          {screen === 'kinjutsu' && (
            <KinjutsuScreen
              state={state}
              onNavigate={navigate}
              onUpdateState={setState}
              onToast={showToast}
              onOpenModal={openModal}
              onCloseModal={closeModal}
            />
          )}
          {screen === 'lucky' && (
            <LuckyScreen
              state={state}
              onNavigate={navigate}
              onUpdateState={setState}
              onToast={showToast}
              onOpenModal={openModal}
              onCloseModal={closeModal}
            />
          )}
          {screen === 'workshop' && (
            <WorkshopScreen
              state={state}
              onNavigate={navigate}
              onUpdateState={setState}
              onToast={showToast}
              onOpenModal={openModal}
              onCloseModal={closeModal}
            />
          )}
          {screen === 'challenge' && (
            <ChallengeScreen
              state={state}
              benefitTab={benefitTab}
              onSetBenefitTab={setBenefitTab}
              onNavigate={navigate}
              onStartBattle={startLiveBattle}
              onUpdateState={setState}
              onToast={showToast}
              onOpenIdle={openIdleModal}
              onOpenQuests={openQuestModal}
              onOpenModal={openModal}
              onCloseModal={closeModal}
            />
          )}
          {screen === 'tower' && (
            <TowerScreen
              state={state}
              benefitTab={benefitTab}
              onSetBenefitTab={setBenefitTab}
              onNavigate={navigate}
              onStartBattle={startLiveBattle}
              onUpdateState={setState}
              onToast={showToast}
              onOpenIdle={openIdleModal}
              onOpenQuests={openQuestModal}
              onOpenModal={openModal}
              onCloseModal={closeModal}
            />
          )}
          {screen === 'guild' && (
            <GuildScreen
              state={state}
              benefitTab={benefitTab}
              onSetBenefitTab={setBenefitTab}
              onNavigate={navigate}
              onStartBattle={startLiveBattle}
              onUpdateState={setState}
              onToast={showToast}
              onOpenIdle={openIdleModal}
              onOpenQuests={openQuestModal}
              onOpenModal={openModal}
              onCloseModal={closeModal}
            />
          )}
          {screen === 'beast' && (
            <BeastScreen
              state={state}
              benefitTab={benefitTab}
              onSetBenefitTab={setBenefitTab}
              onNavigate={navigate}
              onStartBattle={startLiveBattle}
              onUpdateState={setState}
              onToast={showToast}
              onOpenIdle={openIdleModal}
              onOpenQuests={openQuestModal}
              onOpenModal={openModal}
              onCloseModal={closeModal}
            />
          )}
          {screen === 'war' && (
            <WarScreen
              state={state}
              benefitTab={benefitTab}
              onSetBenefitTab={setBenefitTab}
              onNavigate={navigate}
              onStartBattle={startLiveBattle}
              onUpdateState={setState}
              onToast={showToast}
              onOpenIdle={openIdleModal}
              onOpenQuests={openQuestModal}
              onOpenModal={openModal}
              onCloseModal={closeModal}
            />
          )}
          {screen === 'benefit' && (
            <BenefitScreen
              state={state}
              benefitTab={benefitTab}
              onSetBenefitTab={setBenefitTab}
              onNavigate={navigate}
              onStartBattle={startLiveBattle}
              onUpdateState={setState}
              onToast={showToast}
              onOpenIdle={openIdleModal}
              onOpenQuests={openQuestModal}
              onOpenModal={openModal}
              onCloseModal={closeModal}
            />
          )}
        </main>

        {/* BOTTOM NAVIGATION */}
        <nav className="relative z-30 h-[64px] pb-safe bg-seigaiha-green border-t-2 border-[#d4a448] grid grid-cols-7 items-center px-1 shrink-0 shadow-[0_-4px_14px_rgba(0,0,0,0.6)]">
          {bottomTabs.map((tab) => {
            const active = screen === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  sfx.tap();
                  setScreen(tab.id);
                }}
                className={`min-h-[44px] flex flex-col items-center justify-center py-0.5 transition-transform active:scale-95 ${
                  tab.center ? '-mt-4' : ''
                }`}
              >
                <div className="relative">
                  <div
                    className={
                      tab.center
                        ? `w-13 h-13 rounded-full bg-[radial-gradient(circle_at_35%_30%,#ff5c38_0%,#b91c1c_58%,#590b0b_100%)] border-2 border-[#fde047] flex items-center justify-center shadow-[0_0_16px_rgba(239,68,68,0.85),0_4px_10px_rgba(0,0,0,0.75)] ${
                            active ? 'ring-2 ring-[#fff5b8]' : ''
                          }`
                        : `w-9 h-9 rounded-full bg-gradient-to-b from-[#332719] to-[#17110b] border-2 flex items-center justify-center shadow-[inset_0_1px_2px_rgba(255,240,170,0.28),0_2px_5px_rgba(0,0,0,0.65)] ${
                            active ? 'border-[#ffe57f] ring-2 ring-[#f7c948]/60' : 'border-[#d8a744]'
                          }`
                    }
                  >
                    <GameSvgIcon id={tab.icon} size={tab.center ? 26 : 21} />
                  </div>
                  <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-gradient-to-b from-[#ff5e57] to-[#b91c1c] border border-white/90 shadow-xs" />
                </div>
                <span
                  className={`font-game font-black text-[9.5px] leading-none tracking-tight whitespace-nowrap ${
                    tab.center
                      ? '-mt-2 px-1.5 py-[1.5px] rounded bg-gradient-to-b from-[#fde047] to-[#d97706] border border-[#5c210e] text-[#2b1204] shadow-xs'
                      : active
                      ? 'mt-0.5 text-[#fde047] text-stroke-sm'
                      : 'mt-0.5 text-white text-stroke-sm'
                  }`}
                >
                  {t(tab.label, lang)}
                </span>
              </button>
            );
          })}
        </nav>

        {/* BATTLE ARENA */}
        {battleTarget && (
          <BattleArena
            battle={battleTarget}
            playerNinjas={squadForBattle}
            beast={activeBeastObj}
            beastPlus={state.beastPlus[activeBeastObj.id] ?? activeBeastObj.plus}
            lang={lang}
            onClose={() => setBattleTarget(null)}
            onFinish={(won, rewardGold, rewardGems, dmgDealt, turnCount) => {
              const title = battleTarget.title;
              if (won) {
                sfx.coin();
                const stageCfg = battleTarget.stage ? getStageConfig(battleTarget.stage) : undefined;
                const speedBonusMet = Boolean(battleTarget.maxTurns && (turnCount ?? 15) <= battleTarget.maxTurns);
                const bonusGems = (battleTarget.isDailyTrial ? 120 : 0) + (speedBonusMet ? 100 : 0);
                const bonusPills = (battleTarget.isDailyTrial ? 120 : 0) + (stageCfg?.rewardPills || 0);
                const bonusPoints = battleTarget.isArena ? 250 : 0;
                const bonusStones = stageCfg?.rewardForgeStones ?? 4;
                const droppedGear = rollStageGearDrop(
                  battleTarget.stage || state.player.stage,
                  state.nextGearId || 200,
                  Boolean(battleTarget.stage)
                );

                setState((prev) => {
                  const leveledPlayer = gainAccountExp(
                    {
                      ...prev.player,
                      gold: prev.player.gold + rewardGold,
                      gems: prev.player.gems + rewardGems + bonusGems,
                      pills: prev.player.pills + bonusPills,
                      forgeStones: (prev.player.forgeStones || 0) + bonusStones,
                      pointCoins: prev.player.pointCoins + bonusPoints,
                      scrolls: prev.player.scrolls + (speedBonusMet ? 2 : 0),
                      stage: title.includes('Stage') ? prev.player.stage + 1 : prev.player.stage,
                      floorRoad: title.includes('Road To Ninja') ? prev.player.floorRoad + 1 : prev.player.floorRoad,
                      floorPaths: title.includes('The Six Paths')
                        ? prev.player.floorPaths + 1
                        : prev.player.floorPaths,
                    },
                    battleTarget.isGuildBoss ? 480 : 350
                  );

                  let nextGuild = prev.guild;
                  if (battleTarget.isGuildBoss) {
                    const nextGExp = prev.guild.exp + 180;
                    const leveledUp = nextGExp >= prev.guild.maxExp;
                    nextGuild = {
                      ...prev.guild,
                      exp: leveledUp ? nextGExp - prev.guild.maxExp : nextGExp,
                      level: leveledUp ? prev.guild.level + 1 : prev.guild.level,
                    };
                  } else if (battleTarget.isClanWar) {
                    nextGuild = {
                      ...prev.guild,
                      warPoints: prev.guild.warPoints + 180,
                    };
                  }

                  return {
                    ...prev,
                    player: leveledPlayer,
                    guild: nextGuild,
                    gearInventory: droppedGear ? [droppedGear, ...(prev.gearInventory || [])] : prev.gearInventory || [],
                    nextGearId: droppedGear ? (prev.nextGearId || 200) + 1 : prev.nextGearId || 200,
                    ninjaShards: stageCfg
                      ? {
                          ...prev.ninjaShards,
                          [stageCfg.shardTid]: (prev.ninjaShards[stageCfg.shardTid] || 0) + stageCfg.shardQty,
                        }
                      : prev.ninjaShards,
                    dailyActivity: Math.min(100, prev.dailyActivity + 15),
                    chat: battleTarget.isGuildBoss || battleTarget.isClanWar
                      ? [
                          ...prev.chat,
                          {
                            channel: 'Guild',
                            user: prev.player.name,
                            level: leveledPlayer.level,
                            serverTag: 'Guild',
                            msg: `Cleared ${title} dealing ${fmtNum(dmgDealt)} total DMG!`,
                            reportTitle: `${title} · ${fmtNum(dmgDealt)} DMG`,
                          },
                        ]
                      : prev.chat,
                  };
                });
                showToast(
                  lang === 'uk'
                    ? `Перемога! +${fmtNum(rewardGold)} Міді · 🔨+${bonusStones}${droppedGear ? ` · ${droppedGear.icon} ${t(droppedGear.name, lang)}` : ''}${speedBonusMet ? ' · ⚡ Бліц!' : ''}`
                    : `Victory! +${fmtNum(rewardGold)} Copper · 🔨+${bonusStones}${droppedGear ? ` · ${droppedGear.icon} ${droppedGear.name}` : ''}${speedBonusMet ? ' · ⚡ Speed!' : ''}`
                );
              } else if (battleTarget.isGuildBoss) {
                setState((prev) => ({
                  ...prev,
                  player: { ...prev.player, gold: prev.player.gold + Math.round(rewardGold * 0.4) },
                }));
                showToast(
                  lang === 'uk'
                    ? `Рейд завершено! Шкода: ${fmtNum(dmgDealt)} (+Мідь за участь)`
                    : `Boss Raid ended! Dealt ${fmtNum(dmgDealt)} DMG (+Participation Copper)`
                );
              }
              setBattleTarget(null);
            }}
          />
        )}

        {/* PERSONAL SPACE, IMAGE/MODEL VIEWER, TITLE & SYSTEM SETTING */}
        {personalSpaceOpen && (
          <PersonalSpaceModal
            state={state}
            profileAvatarId={profileAvatarId}
            equippedTitleId={equippedTitleId}
            musicOn={musicOn}
            onChangeAvatar={(id) => setProfileAvatarId(id)}
            onChangeTitle={(id) => setEquippedTitleId(id)}
            onToggleMusic={() => {
              const next = sfx.toggleMenuMusic();
              setMusicOn(next);
              showToast(next ? 'Menu BGM: Calm Konoha On' : 'Menu BGM: Muted');
            }}
            onChangeLang={(lang) => {
              setState((p) => ({ ...p, lang }));
              showToast(lang === 'uk' ? 'Мову змінено на Українську 🇺🇦' : 'Language switched to English 🇬🇧');
            }}
            onRename={(name) => {
              setState((p) => ({ ...p, player: { ...p.player, name } }));
              showToast(`Renamed to ${name}!`);
            }}
            onInspectNinja={(uid) => {
              setSelectedUid(uid);
              setScreen('detail');
            }}
            onReturnToTitle={() => {
              sfx.stopMenuMusic();
              setGamePhase('TITLE');
            }}
            onToast={showToast}
            onClose={() => setPersonalSpaceOpen(false)}
          />
        )}

        {/* MULTI-CHANNEL SERVER & LOCAL CHAT */}
        {chatOpen && (
          <div
            onClick={() => setChatOpen(false)}
            className="absolute inset-0 z-40 bg-black/82 flex items-center justify-center p-3"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-h-[85%] flex flex-col bg-[#f5e7cb] text-[#2b190d] border-3 border-[#7d4e24] rounded-2xl p-3 shadow-2xl space-y-2.5"
            >
              <div className="flex items-center justify-between border-b-2 border-[#cbb68f] pb-2">
                <h3 className="font-display font-black text-sm text-[#5c210e]">
                  💬 {lang === 'uk' ? 'Канали чату шинобі' : 'Shinobi Chat Channels'}
                </h3>
                <button
                  onClick={() => {
                    sfx.tap();
                    setChatOpen(false);
                  }}
                  className="w-7 h-7 rounded-full bg-[#b8251e] text-white font-black text-xs"
                  aria-label="Close chat"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-6 gap-1 bg-[#231814] p-1 rounded-xl shrink-0">
                {(['World', 'Cross', 'Local', 'Guild', 'Private', 'System'] as ChatChannel[]).map((ch) => (
                  <button
                    key={ch}
                    onClick={() => {
                      sfx.tap();
                      setChatChannel(ch);
                    }}
                    className={`py-1.5 rounded-lg text-[9.5px] font-extrabold transition-colors ${
                      chatChannel === ch ? 'bg-[#f7c948] text-[#2b190d]' : 'text-stone-300'
                    }`}
                  >
                    {t(ch, lang)}
                  </button>
                ))}
              </div>

              <div className="bg-[#fff9ed] border border-[#cbb68f] rounded-xl p-2.5 h-56 overflow-y-auto space-y-2 text-xs">
                {state.chat
                  .filter((c) => c.channel === chatChannel)
                  .map((c, i) => (
                    <div key={i} className="bg-white border border-[#e3d2b1] rounded-lg p-2 space-y-1 shadow-xs">
                      <div className="flex items-center justify-between text-[10px]">
                        <div className="flex items-center gap-1.5 font-extrabold text-[#5c210e]">
                          {c.serverTag && (
                            <span className="px-1.5 py-0.2 rounded bg-amber-900 text-amber-100 text-[8.5px]">
                              {c.serverTag}
                            </span>
                          )}
                          <span>{c.user}</span>
                          {c.level && (
                            <span className="text-amber-700 font-num">{t(`Lv.${c.level}`, lang)}</span>
                          )}
                        </div>
                        <span className="text-[9px] text-stone-400">{t(c.channel, lang)}</span>
                      </div>
                      <p className="text-[11px] text-[#2b190d] leading-snug">{c.msg}</p>
                      {c.reportTitle && (
                        <button
                          onClick={() => {
                            sfx.tap();
                            showToast(`${lang === 'uk' ? 'Бойовий звіт' : 'Battle Report'}: ${c.reportTitle}`);
                          }}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#231814] border border-[#f7c948] text-[9.5px] font-bold text-[#ffd966]"
                        >
                          ⚔️ [{lang === 'uk' ? 'Звіт бою' : 'Battle Report'}] {c.reportTitle}
                        </button>
                      )}
                    </div>
                  ))}
                {state.chat.filter((c) => c.channel === chatChannel).length === 0 && (
                  <div className="text-center py-8 text-[11px] text-amber-900/70 font-bold">
                    {lang === 'uk' ? 'У цьому каналі ще немає повідомлень.' : `No messages in ${chatChannel} channel yet. Say hello!`}
                  </div>
                )}
              </div>

              {chatChannel === 'System' ? (
                <div className="text-center text-[10.5px] font-bold text-amber-900/80 py-1">
                  {lang === 'uk' ? 'Системні оголошення лише для читання.' : 'System notices are read-only broadcasts.'}
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const val = chatInput.trim();
                    if (!val) return;
                    sfx.tap();
                    setState((prev) => ({
                      ...prev,
                      chat: [
                        ...prev.chat,
                        {
                          channel: chatChannel,
                          user: prev.player.name,
                          level: prev.player.level,
                          serverTag: chatChannel === 'Cross' ? 'S1' : chatChannel === 'Local' ? 'Local' : chatChannel,
                          msg: val,
                        },
                      ],
                    }));
                    setChatInput('');
                  }}
                  className="flex gap-2"
                >
                  <input
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder={lang === 'uk' ? `Написати в канал ${t(chatChannel, lang)}...` : `Message ${chatChannel} channel...`}
                    className="flex-1 px-3 py-2 rounded-lg border border-[#8c5d30] bg-white text-[#2b190d] text-xs"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-lg bg-gradient-to-b from-[#479bff] to-[#1c58b3] border border-[#ffd86b] text-white font-extrabold text-xs"
                  >
                    {t('Send', lang)}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {/* INTERACTIVE SHINOBI TRAINING TUTORIAL */}
        {tutorialOpen && (
          <div className="absolute inset-0 z-45 bg-black/84 flex items-center justify-center p-3">
            {(() => {
              const stepIdx = Math.min(TUTORIAL_STEPS.length - 1, state.tutorialStep);
              const step = TUTORIAL_STEPS[stepIdx];
              const isLast = stepIdx >= TUTORIAL_STEPS.length - 1;

              const claimStep = (navigateTarget: boolean) => {
                sfx.ultimate();
                setState((prev) => {
                  const p = prev.player;
                  let nextP = { ...p };
                  if (stepIdx === 0) {
                    nextP = { ...nextP, gold: nextP.gold + 50000, gems: nextP.gems + 200 };
                  } else if (stepIdx === 1) {
                    nextP = { ...nextP, scrolls: nextP.scrolls + 5, pills: nextP.pills + 100 };
                  } else if (stepIdx === 2) {
                    nextP = gainAccountExp({ ...nextP, gems: nextP.gems + 300 }, 500);
                  } else {
                    nextP = { ...nextP, wishCoins: nextP.wishCoins + 5, gold: nextP.gold + 100000 };
                  }
                  return {
                    ...prev,
                    player: nextP,
                    tutorialStep: isLast ? stepIdx : stepIdx + 1,
                    tutorialDone: isLast ? true : prev.tutorialDone,
                  };
                });
                showToast(`Training Step ${stepIdx + 1} Reward: ${step.rewardText}`);
                if (isLast || navigateTarget) {
                  setTutorialOpen(false);
                  if (navigateTarget && step.targetScreen) {
                    setScreen(step.targetScreen);
                  }
                }
              };

              return (
                <div className="w-full bg-[#f5e7cb] text-[#2b190d] border-3 border-[#f7c948] rounded-2xl p-3.5 shadow-2xl space-y-3">
                  <div className="flex items-center justify-between border-b-2 border-[#cbb68f] pb-2">
                    <div>
                      <div className="text-[10px] font-black text-amber-800 uppercase tracking-wide">
                        {t(step.subtitle, lang)}
                      </div>
                      <h3 className="font-display font-black text-sm text-[#5c210e]">{t(step.title, lang)}</h3>
                    </div>
                    <button
                      onClick={() => {
                        sfx.tap();
                        setState((p) => ({ ...p, tutorialDone: true }));
                        setTutorialOpen(false);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-stone-700 text-white text-[10px] font-extrabold"
                    >
                      {t('Skip', lang)}
                    </button>
                  </div>

                  <div className="flex gap-1.5">
                    {TUTORIAL_STEPS.map((_, idx) => (
                      <div
                        key={idx}
                        className={`flex-1 h-1.5 rounded-full ${
                          idx <= stepIdx ? 'bg-[#d47e00]' : 'bg-[#cbb68f]'
                        }`}
                      />
                    ))}
                  </div>

                  <div className="bg-[radial-gradient(circle_at_center,#4a1b14_0%,#1c0a08_100%)] text-white border-2 border-[#f7c948]/70 rounded-xl p-3 flex items-center gap-3">
                    <div className="rounded-xl overflow-hidden border-2 border-[#f7c948] shrink-0">
                      <ShinobiPortrait id="kakashi" size={56} />
                    </div>
                    <div className="text-[11px] leading-relaxed text-amber-50">{step.body}</div>
                  </div>

                  <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2.5 space-y-1 text-[11px]">
                    <div className="font-extrabold text-[#5c210e]">💡 {t('How to Earn Resources', lang)}</div>
                    <p className="text-amber-950/90 leading-snug">{step.resourceTip}</p>
                    <div className="pt-1 font-num font-black text-emerald-700">
                      🎁 {t('Training Reward:', lang)} {t(step.rewardText, lang)}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {step.targetScreen && (
                      <button
                        onClick={() => claimStep(true)}
                        className="min-h-[42px] rounded-xl bg-gradient-to-b from-[#479bff] to-[#1c58b3] border border-[#ffd86b] text-white font-extrabold text-xs active:scale-95"
                      >
                        {t('Claim & Go Open', lang)}
                      </button>
                    )}
                    <button
                      onClick={() => claimStep(false)}
                      className={`${step.targetScreen ? '' : 'col-span-2'} min-h-[42px] rounded-xl bg-gradient-to-b from-[#48c958] to-[#247d2f] border border-[#ffd86b] text-white font-extrabold text-xs active:scale-95`}
                    >
                      {isLast ? t('Finish Training ✓', lang) : t('Claim & Next ›', lang)}
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* MAIN MENU DEDICATED WINDOWS */}
        {activeMenuWindow && (
          <MainMenuWindowModal
            windowId={activeMenuWindow}
            state={state}
            onUpdateState={setState}
            onNavigate={navigate}
            onOpenBenefit={openBenefit}
            onToast={showToast}
            onClose={() => setActiveMenuWindow(null)}
          />
        )}

        {/* MODAL */}
        {modal && (
          <div
            onClick={closeModal}
            className="absolute inset-0 z-40 bg-black/82 flex items-center justify-center p-3"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-h-[85%] overflow-y-auto bg-[#f5e7cb] text-[#2b190d] border-3 border-[#7d4e24] rounded-2xl p-3.5 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b-2 border-[#cbb68f] pb-2 mb-2.5">
                <h3 className="font-display font-black text-sm text-[#5c210e]">{modal.title}</h3>
                <button
                  onClick={closeModal}
                  className="w-7 h-7 rounded-full bg-[#b8251e] text-white font-black text-xs"
                  aria-label="Close modal"
                >
                  ✕
                </button>
              </div>
              {modal.content}
            </div>
          </div>
        )}

        {/* TOAST */}
        {toastMsg && (
          <div className="pointer-events-none absolute top-22 left-1/2 -translate-x-1/2 z-50 bg-black/92 border border-[#f7c948] text-[#ffe89e] px-3.5 py-1.5 rounded-full text-[11px] font-extrabold whitespace-nowrap shadow-lg">
            {toastMsg}
          </div>
        )}
      </div>
    </div>
  );
}
