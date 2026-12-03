import React, { useEffect, useState } from 'react';
import { TEMPLATES, fmtNum } from '../data/shinobiData';
import { GameState, ScreenName } from '../types/game';
import { sfx } from '../utils/audio';
import { t, tName } from '../data/translations';
import { MainMenuWindowId } from './KonohaMap';
import { ItemSvgIcon, ShinobiPortrait } from './ShinobiArt';

interface MainMenuWindowModalProps {
  windowId: MainMenuWindowId;
  state: GameState;
  onUpdateState: (updater: (prev: GameState) => GameState) => void;
  onNavigate: (screen: ScreenName) => void;
  onOpenBenefit: (tab: 'topup' | 'vip' | 'daily' | 'privilege') => void;
  onToast: (msg: string) => void;
  onClose: () => void;
}

type ActivityTab = 'signin' | 'supervalue' | 'seal' | 'weekly' | 'monthly' | 'limited';

export const MainMenuWindowModal: React.FC<MainMenuWindowModalProps> = ({
  windowId,
  state,
  onUpdateState,
  onNavigate,
  onOpenBenefit,
  onToast,
  onClose,
}) => {
  const lang = state.lang || 'uk';
  const initialActivityTab: ActivityTab =
    windowId === 'seal'
      ? 'seal'
      : windowId === 'weekly'
        ? 'weekly'
        : windowId === 'exclusive'
          ? 'supervalue'
          : windowId === 'megasummon'
            ? 'limited'
            : 'monthly';

  const [activityTab, setActivityTab] = useState<ActivityTab>(initialActivityTab);
  const [claimedSignInDays, setClaimedSignInDays] = useState<number[]>([1, 2, 3]);
  const [claimedLimited, setClaimedLimited] = useState<string[]>([]);
  const [equippedTitle, setEquippedTitle] = useState('God of Shinobi');
  const [sealClaimed, setSealClaimed] = useState(false);
  const [maskOpened, setMaskOpened] = useState(false);
  const [pickedLeafCards, setPickedLeafCards] = useState<number[]>([]);
  const [treasureLevels, setTreasureLevels] = useState<Record<string, number>>({
    Bashosen: 4,
    'Benihisago Gourd': 3,
    'Seven-Star Sword': 5,
    'Amber Pot': 2,
  });

  useEffect(() => {
    setActivityTab(initialActivityTab);
  }, [initialActivityTab]);

  const isPassWindow =
    windowId === 'monthly' ||
    windowId === 'weekly' ||
    windowId === 'seal' ||
    windowId === 'exclusive' ||
    windowId === 'megasummon';

  const renderHeaderTitle = () => {
    switch (windowId) {
      case 'monthly':
      case 'weekly':
      case 'seal':
      case 'exclusive':
        return `📅 ${t('Events & Monthly Limits', lang)}`;
      case 'megasummon':
        return `🌀 ${t('Limited Events & Mega Summon', lang)}`;
      case 'title':
        return `🎖️ ${t('Title Hall', lang)}`;
      case 'maskgift':
        return `🎭 ${t("Mask's Gift", lang)}`;
      case 'firstgift':
        return `🎀 ${t('First Gift', lang)}`;
      case 'treasure':
        return `💎 ${t('Treasure Hall', lang)}`;
      case 'resonance':
        return `⚡ ${t('Ninja Resonance', lang)}`;
      case 'draws10k':
        return `🎁 ${t('Free!! 10,000 Shinobi Draws', lang)}`;
      case 'dailyquests':
        return `📋 ${t('Daily Activity & Quests', lang)}`;
      default:
        return 'Event';
    }
  };

  return (
    <div onClick={onClose} className="absolute inset-0 z-40 bg-black/82 flex items-center justify-center p-3">
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-h-[86%] overflow-y-auto bg-[#f5e7cb] text-[#2b190d] border-3 border-[#7d4e24] rounded-2xl p-3.5 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b-2 border-[#cbb68f] pb-2 mb-2.5">
          <h3 className="font-display font-black text-sm text-[#5c210e]">{renderHeaderTitle()}</h3>
          <button
            onClick={() => {
              sfx.tap();
              onClose();
            }}
            className="w-7 h-7 rounded-full bg-[#b8251e] text-white font-black text-xs"
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        {/* MONTHLY PASS / WEEKLY / NINJA SEAL S1 / SIGN-IN / SUPER VALUE */}
        {isPassWindow && (
          <div className="space-y-3 text-xs">
            <div className="flex gap-1 bg-[#231814] p-1 rounded-xl overflow-x-auto no-scrollbar">
              {([
                ['limited', t('Limited', lang)],
                ['signin', t('Sign-In', lang)],
                ['supervalue', t('Super Value', lang)],
                ['seal', t('Seal S1', lang)],
                ['weekly', t('Weekly', lang)],
                ['monthly', t('Monthly', lang)],
              ] as const).map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => {
                    sfx.tap();
                    setActivityTab(id);
                  }}
                  className={`flex-1 min-w-[54px] py-1.5 rounded-lg text-[9.5px] font-extrabold whitespace-nowrap px-1.5 ${
                    activityTab === id ? 'bg-[#f7c948] text-[#2b190d]' : 'text-stone-300'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {activityTab === 'monthly' && (
              <div className="space-y-2.5">
                <div className="bg-gradient-to-br from-[#34495e] to-[#1a252f] text-white border-2 border-[#f7c948] rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-display font-black text-sm text-[#ffd966]">{t('Glory Monthly Pass', lang)}</div>
                      <div className="text-[10.5px] text-sky-200">
                        {lang === 'uk' ? 'Забирайте 150 самоцвітів щодня 30 днів' : 'Claim 150 Gold every day for 30 days'}
                      </div>
                    </div>
                    <span className="font-num font-black text-xs bg-black/50 border border-[#f7c948] px-2 py-0.5 rounded-full">
                      0.00/4.99
                    </span>
                  </div>
                  <div className="h-2 bg-black/50 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-sky-400 to-cyan-300 w-[12%]" />
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10.5px] text-amber-200">
                      {lang === 'uk' ? 'Миттєво: +300 Самоцвітів · +5 Сувоїв' : 'Instant: +300 Gems · +5 Scrolls'}
                    </span>
                    <button
                      onClick={() => {
                        sfx.coin();
                        onUpdateState((p) => ({
                          ...p,
                          player: { ...p.player, gems: p.player.gems + 300, scrolls: p.player.scrolls + 5 },
                        }));
                        onToast(lang === 'uk' ? 'Місячну перепустку активовано! (+300 Самоцвітів, +5 Сувоїв)' : 'Glory Monthly Pass activated! (+300 Gems, +5 Scrolls)');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-gradient-to-b from-[#48c958] to-[#247d2f] border border-[#ffd86b] font-extrabold text-[11px]"
                    >
                      $4.99 {lang === 'uk' ? 'Активувати' : 'Activate'}
                    </button>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-[#5c1914] to-[#220a09] text-white border-2 border-[#f7c948] rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-display font-black text-sm text-[#ffd966]">{t('Supreme Monthly Pass', lang)}</div>
                      <div className="text-[10.5px] text-amber-200">
                        {lang === 'uk' ? 'Забирайте 300 самоцвітів і 1 сувій кіндзюцу щодня' : 'Claim 300 Gold & 1 Kinjutsu Scroll daily'}
                      </div>
                    </div>
                    <span className="font-num font-black text-xs bg-black/50 border border-[#f7c948] px-2 py-0.5 rounded-full text-emerald-300">
                      9.99/14.99
                    </span>
                  </div>
                  <div className="h-2 bg-black/50 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 w-[68%]" />
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10.5px] text-amber-200">
                      {lang === 'uk' ? 'Активно · залишилось 24 дні' : 'Active · 24 days remaining'}
                    </span>
                    <button
                      onClick={() => {
                        sfx.coin();
                        onUpdateState((p) => ({
                          ...p,
                          player: {
                            ...p.player,
                            gems: p.player.gems + 300,
                            kinjutsuScrolls: p.player.kinjutsuScrolls + 1,
                          },
                        }));
                        onToast(lang === 'uk' ? 'Щоденна нагорода: +300 Самоцвітів та +1 Сувій кіндзюцу!' : 'Daily Supreme Pass reward claimed: +300 Gems & +1 Kinjutsu Scroll!');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-gradient-to-b from-[#ff962e] to-[#b84a0b] border border-[#ffd86b] font-extrabold text-[11px]"
                    >
                      {t('Claim Daily', lang)}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activityTab === 'weekly' && (
              <div className="space-y-2.5">
                {[
                  {
                    title: t('Weekly Ninja Scroll Card', lang),
                    desc: lang === 'uk' ? '10 елітних сувоїв одразу + 3 сувої щодня (7д)' : '10 Adv. Scrolls instantly + 3 Scrolls daily (7d)',
                    price: '$2.99',
                    rewardGems: 180,
                    rewardScrolls: 10,
                  },
                  {
                    title: t('Weekly Resource Supply Card', lang),
                    desc: lang === 'uk' ? '+1М Міді та 200 Пігулок щодня 7 днів' : '+1M Copper & 200 Pills daily for 7 days',
                    price: '$4.99',
                    rewardGems: 320,
                    rewardScrolls: 15,
                  },
                ].map((wk) => (
                  <div key={wk.title} className="bg-[#fff8ea] border-2 border-[#cbb68f] rounded-xl p-3 flex items-center justify-between gap-2">
                    <div>
                      <div className="font-extrabold text-xs text-[#5c210e]">{wk.title}</div>
                      <div className="text-[10.5px] text-amber-900/80">{wk.desc}</div>
                    </div>
                    <button
                      onClick={() => {
                        sfx.coin();
                        onUpdateState((p) => ({
                          ...p,
                          player: {
                            ...p.player,
                            gems: p.player.gems + wk.rewardGems,
                            scrolls: p.player.scrolls + wk.rewardScrolls,
                          },
                        }));
                        onToast(`${wk.title}: +${wk.rewardGems} ${t('Gems', lang)}, +${wk.rewardScrolls} ${t('Scrolls', lang)}!`);
                      }}
                      className="px-3 py-2 rounded-lg bg-gradient-to-b from-[#48c958] to-[#247d2f] border border-[#ffd86b] text-white font-extrabold shrink-0"
                    >
                      {wk.price}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {activityTab === 'seal' && (
              <div className="space-y-2.5">
                <div className="bg-gradient-to-r from-[#3a1c0e] to-[#1e0e08] text-white border-2 border-[#f7c948] rounded-xl p-3 flex items-center justify-between">
                  <div>
                    <div className="font-display font-black text-sm text-[#ffd966]">{t('Ninja Seal S1', lang)} · {t('Lv.28', lang)}</div>
                    <div className="text-[10px] text-amber-200">
                      {lang === 'uk' ? 'Виконуйте квести, щоб відкрити Мадару та печатки кіндзюцу' : 'Complete daily quests to unlock Madara & Kinjutsu Seals'}
                    </div>
                  </div>
                  <div className="rounded-lg overflow-hidden border border-[#f7c948]">
                    <ShinobiPortrait id="madara" size={44} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  {[
                    { lv: 10, free: `200 ${t('Gems', lang)}`, adv: `5x ${lang === 'uk' ? 'Сувій кіндзюцу' : 'Kinjutsu Scroll'}` },
                    { lv: 20, free: `5x ${lang === 'uk' ? 'Еліт. сувій' : 'Adv. Scroll'}`, adv: `30x ${tName('madara', 'Uchiha Madara', lang)}` },
                    { lv: 28, free: `500K ${t('Copper', lang)}`, adv: lang === 'uk' ? 'Червоний 5★ кунай' : 'Red 5-Star Kunai' },
                  ].map((tier) => (
                    <div key={tier.lv} className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2 flex items-center justify-between text-[11px]">
                      <span className="font-num font-black text-amber-900 w-12">{t(`Lv.${tier.lv}`, lang)}</span>
                      <span className="flex-1 text-stone-700">{t('Free', lang)}: <b>{tier.free}</b></span>
                      <span className="flex-1 text-amber-800 font-bold text-right">{lang === 'uk' ? 'Печатка' : 'Seal'}: {tier.adv}</span>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => {
                    if (sealClaimed) return onToast(lang === 'uk' ? 'Нагороди печатки S1 вже забрано!' : 'Seal S1 tier rewards already claimed!');
                    sfx.ultimate();
                    setSealClaimed(true);
                    onUpdateState((p) => ({
                      ...p,
                      player: {
                        ...p.player,
                        gems: p.player.gems + 200,
                        scrolls: p.player.scrolls + 5,
                        kinjutsuScrolls: p.player.kinjutsuScrolls + 5,
                        gold: p.player.gold + 500000,
                      },
                    }));
                    onToast(lang === 'uk' ? 'Нагороди печатки S1 забрано! (+200 Самоцвітів, +5 Сувоїв)' : 'Ninja Seal S1 rewards claimed! (+200 Gems, +5 Scrolls, +500K Copper)');
                  }}
                  className="w-full min-h-[42px] rounded-xl bg-gradient-to-b from-[#ff962e] to-[#b84a0b] border border-[#ffd86b] text-white font-extrabold"
                >
                  {sealClaimed ? t('✓ S1 Tier Claimed', lang) : t('Claim All Available Seal Rewards', lang)}
                </button>
              </div>
            )}

            {activityTab === 'signin' && (
              <div className="space-y-2.5">
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { day: 1, label: `100 ${t('Gems', lang)}` },
                    { day: 2, label: `2x ${t('Scrolls', lang)}` },
                    { day: 3, label: `250K ${t('Copper', lang)}` },
                    { day: 4, label: `150 ${t('Pills', lang)}` },
                    { day: 5, label: `1x ${t('Kinjutsu', lang)}` },
                    { day: 6, label: `300 ${t('Gems', lang)}` },
                    { day: 7, label: `5★ ${tName('naruto', 'Naruto', lang)}` },
                    { day: 8, label: `2x ${lang === 'uk' ? 'Монета' : 'Wish Coin'}` },
                  ].map((d) => {
                    const done = claimedSignInDays.includes(d.day);
                    return (
                      <button
                        key={d.day}
                        onClick={() => {
                          if (done) return onToast(lang === 'uk' ? `День ${d.day} вже відмічено!` : `Day ${d.day} already signed in!`);
                          sfx.coin();
                          setClaimedSignInDays((prev) => [...prev, d.day]);
                          onUpdateState((p) => ({
                            ...p,
                            player: {
                              ...p.player,
                              gems: p.player.gems + 150,
                              scrolls: p.player.scrolls + 2,
                              pills: p.player.pills + 100,
                            },
                          }));
                          onToast(`${t(`Day ${d.day}`, lang)}: ${d.label}!`);
                        }}
                        className={`rounded-xl p-2 border-2 text-center ${
                          done
                            ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                            : 'bg-[#fff8ea] border-[#c48e44] active:scale-95'
                        }`}
                      >
                        <div className="text-[10px] font-black">{t(`Day ${d.day}`, lang)}</div>
                        <div className="text-lg my-0.5">{done ? '✅' : '🎁'}</div>
                        <div className="text-[9px] font-bold truncate">{d.label}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activityTab === 'supervalue' && (
              <div className="space-y-2">
                <div className="bg-gradient-to-r from-[#5c1914] to-[#280b0a] text-white border border-[#f7c948] rounded-xl p-3 flex items-center justify-between">
                  <div>
                    <div className="font-extrabold text-[#ffd966]">{t('Exclusive Super Value Rebate', lang)}</div>
                    <div className="text-[10.5px] text-amber-100">
                      {lang === 'uk' ? `Спеціальні набори синхронізовані з VIP${state.player.vip}` : `Special bundles & Privilege Shop synced with VIP${state.player.vip}`}
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      onClose();
                      onOpenBenefit('daily');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#f7c948] text-[#2b190d] font-extrabold text-[11px] shrink-0"
                  >
                    {t('Open Shop', lang)}
                  </button>
                </div>
                <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2.5 flex items-center justify-between">
                  <div>
                    <div className="font-extrabold">{t('Kinjutsu Seal Pack (80% Off)', lang)}</div>
                    <div className="text-[10.5px] text-amber-900/75">10x {t('Kinjutsu', lang)} + 500 {t('Gems', lang)}</div>
                  </div>
                  <button
                    onClick={() => {
                      sfx.coin();
                      onUpdateState((p) => ({
                        ...p,
                        player: {
                          ...p.player,
                          kinjutsuScrolls: p.player.kinjutsuScrolls + 10,
                          gems: p.player.gems + 500,
                        },
                      }));
                      onToast(lang === 'uk' ? 'Отримано +10 сувоїв кіндзюцу та +500 самоцвітів!' : 'Claimed +10 Kinjutsu Scrolls & +500 Gems!');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-gradient-to-b from-[#48c958] to-[#247d2f] border border-[#ffd86b] text-white font-extrabold"
                  >
                    {t('Claim', lang)}
                  </button>
                </div>
              </div>
            )}
            {activityTab === 'limited' && (
              <div className="space-y-2.5">
                <div className="bg-[radial-gradient(circle_at_center,#4a1b54_0%,#17081c_100%)] text-white border-2 border-[#f7c948] rounded-xl p-2.5 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-display font-black text-xs text-[#ffd966]">
                      {t('Weekly Rotating Limited Events', lang)}
                    </div>
                    <div className="text-[10px] text-amber-100/85">
                      {t('Advanced Summon Gift', lang)} · {t('Ninja Star-Up Gift', lang)} · {t('Kinjutsu Master Trial', lang)}
                    </div>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button
                      onClick={() => {
                        onClose();
                        onNavigate('recruit');
                      }}
                      className="px-2 py-1 rounded-lg bg-[#479bff] text-white font-extrabold text-[10px]"
                    >
                      {t('Recruit', lang)}
                    </button>
                    <button
                      onClick={() => {
                        onClose();
                        onNavigate('kinjutsu');
                      }}
                      className="px-2 py-1 rounded-lg bg-[#a64dff] text-white font-extrabold text-[10px]"
                    >
                      {t('Kinjutsu', lang)}
                    </button>
                  </div>
                </div>

                {[
                  {
                    id: 'adv_summon',
                    title: t('Advanced Summon Gift', lang),
                    current: state.player.pity,
                    unit: lang === 'uk' ? 'Призовів' : 'Summons',
                    tiers: [50, 100, 150, 200, 300, 400, 500],
                    go: 'recruit' as ScreenName,
                    rewardLabel: `+5 ${t('Scrolls', lang)} & +250 ${t('Gems', lang)}`,
                    gems: 250,
                    scrolls: 5,
                  },
                  {
                    id: 'star_gift',
                    title: t('Ninja Star-Up Gift', lang),
                    current: Math.max(...state.ninjas.map((n) => n.stars), 5),
                    unit: lang === 'uk' ? '★ Макс' : '★ Max',
                    tiers: [5, 6, 9, 10, 11, 12],
                    go: 'ninja' as ScreenName,
                    rewardLabel: `+400 ${t('Pills', lang)} & +300 ${t('Gems', lang)}`,
                    gems: 300,
                    scrolls: 0,
                  },
                  {
                    id: 'kinjutsu_trial',
                    title: t('Kinjutsu Master Trial', lang),
                    current: Math.max(18, state.player.kinjutsuEmblems),
                    unit: lang === 'uk' ? 'Призовів' : 'Recruits',
                    tiers: [10, 20, 35, 60, 90, 120, 160],
                    go: 'kinjutsu' as ScreenName,
                    rewardLabel: `+3 ${t('Kinjutsu', lang)} & +300 ${t('Gems', lang)}`,
                    gems: 300,
                    scrolls: 3,
                  },
                ].map((ev) => {
                  const nextTier = ev.tiers.find((tier) => !claimedLimited.includes(`${ev.id}-${tier}`)) || ev.tiers[ev.tiers.length - 1];
                  const canClaim = ev.current >= nextTier && !claimedLimited.includes(`${ev.id}-${nextTier}`);
                  return (
                    <div key={ev.id} className="bg-[#fff8ea] border-2 border-[#cbb68f] rounded-xl p-2.5 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-[#5c210e]">{ev.title}</span>
                        <span className="font-num font-black text-[10.5px] text-amber-800">
                          {ev.current}/{nextTier} {ev.unit}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {ev.tiers.map((tier) => {
                          const key = `${ev.id}-${tier}`;
                          const done = claimedLimited.includes(key);
                          const ready = ev.current >= tier && !done;
                          return (
                            <span
                              key={tier}
                              className={`px-1.5 py-0.5 rounded font-num text-[9px] font-black border ${
                                done
                                  ? 'bg-emerald-700 text-white border-emerald-800'
                                  : ready
                                    ? 'bg-amber-400 text-[#2b190d] border-amber-700'
                                    : 'bg-[#f3e4c6] text-stone-600 border-[#cbb68f]'
                              }`}
                            >
                              {tier}
                              {ev.id === 'star_gift' ? '★' : ''}
                            </span>
                          );
                        })}
                      </div>
                      <div className="flex items-center justify-between pt-0.5">
                        <span className="text-[10px] text-amber-900/80 font-bold">{ev.rewardLabel}</span>
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => {
                              onClose();
                              onNavigate(ev.go);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-[#231814] text-[#ffd966] font-extrabold text-[10px]"
                          >
                            {t('Go', lang)}
                          </button>
                          <button
                            onClick={() => {
                              if (!canClaim) return onToast(lang === 'uk' ? `Спочатку досягніть ${nextTier}!` : `Reach ${nextTier} ${ev.unit} first!`);
                              sfx.ultimate();
                              setClaimedLimited((prev) => [...prev, `${ev.id}-${nextTier}`]);
                              onUpdateState((p) => ({
                                ...p,
                                player: {
                                  ...p.player,
                                  gems: p.player.gems + ev.gems,
                                  scrolls: p.player.scrolls + (ev.id === 'adv_summon' ? ev.scrolls : 0),
                                  kinjutsuScrolls: p.player.kinjutsuScrolls + (ev.id === 'kinjutsu_trial' ? ev.scrolls : 0),
                                  pills: p.player.pills + (ev.id === 'star_gift' ? 400 : 0),
                                },
                              }));
                              onToast(`${ev.title} (${nextTier}): ${ev.rewardLabel}!`);
                            }}
                            className={`px-2.5 py-1 rounded-lg font-extrabold text-[10px] border border-[#ffd86b] ${
                              canClaim
                                ? 'bg-gradient-to-b from-[#48c958] to-[#247d2f] text-white'
                                : 'bg-stone-300 text-stone-600'
                            }`}
                          >
                            {t('Claim', lang)}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TITLE HALL */}
        {windowId === 'title' && (
          <div className="space-y-2.5 text-xs">
            <div className="bg-[#231814] text-white border border-[#f7c948] rounded-xl p-2.5 flex items-center justify-between">
              <span>{t('Equipped Title:', lang)}</span>
              <b className="text-[#ffd966]">👑 {t(equippedTitle, lang)}</b>
            </div>
            {[
              { name: 'God of Shinobi', bonus: lang === 'uk' ? 'Атака всіх ніндзя +12%, Здоровʼя +10%' : 'All Ninjas ATK +12%, HP +10%', icon: '🔥' },
              { name: 'Yellow Flash', bonus: lang === 'uk' ? 'Швидкість загону +120, Ухилення +8%' : 'Squad SPD +120, Dodge +8%', icon: '⚡' },
              { name: 'Akatsuki Leader', bonus: lang === 'uk' ? 'Крит. шанс +10%, Чиста шкода +12%' : 'Crit Rate +10%, True DMG +12%', icon: '☁️' },
              { name: 'Sage of Six Paths', bonus: lang === 'uk' ? 'Фінальна шкода +15%, Опір контролю +15%' : 'Final DMG +15%, Control RES +15%', icon: '☯️' },
            ].map((tl) => (
              <div
                key={tl.name}
                className={`rounded-xl p-2.5 border flex items-center justify-between ${
                  equippedTitle === tl.name ? 'bg-amber-100 border-amber-600' : 'bg-[#fff8ea] border-[#cbb68f]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-xl">{tl.icon}</span>
                  <div>
                    <div className="font-extrabold">{t(tl.name, lang)}</div>
                    <div className="text-[10.5px] text-amber-900/75">{tl.bonus}</div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    sfx.coin();
                    setEquippedTitle(tl.name);
                    onUpdateState((p) => ({ ...p, workshopPower: p.workshopPower + 10000 }));
                    onToast(`${t(tl.name, lang)} — ${t('Equipped', lang)}! (+10K)`);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-gradient-to-b from-[#ff962e] to-[#b84a0b] border border-[#ffd86b] text-white font-extrabold text-[11px]"
                >
                  {equippedTitle === tl.name ? t('Equipped', lang) : t('Equip', lang)}
                </button>
              </div>
            ))}
          </div>
        )}

        {/* MASK'S GIFT */}
        {windowId === 'maskgift' && (
          <div className="space-y-3 text-xs">
            <div className="bg-[radial-gradient(circle_at_center,#5c1914_0%,#1c0c0a_100%)] text-white border-2 border-[#f7c948] rounded-xl p-3 flex items-center gap-3">
              <div className="rounded-xl overflow-hidden border-2 border-[#f7c948] shrink-0">
                <ShinobiPortrait id="obito" size={62} />
              </div>
              <div>
                <div className="font-display font-black text-sm text-[#ffd966]">{t("Masked Man's Secret Gift", lang)}</div>
                <p className="text-[11px] text-amber-100/90 mt-0.5">
                  {lang === 'uk'
                    ? 'Сховище відкрито! Заберіть 3 сувої кіндзюцу, 500 самоцвітів і 1 монету бажань.'
                    : 'Daily gift vault unlocked! Claim 3x Kinjutsu Scrolls, 500 Gems & 1x Wish Coin.'}
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                if (maskOpened) return onToast(lang === 'uk' ? 'Подарунок Маски вже забрано сьогодні!' : "Mask's Gift already claimed today!");
                sfx.ultimate();
                setMaskOpened(true);
                onUpdateState((p) => ({
                  ...p,
                  player: {
                    ...p.player,
                    gems: p.player.gems + 500,
                    kinjutsuScrolls: p.player.kinjutsuScrolls + 3,
                    wishCoins: p.player.wishCoins + 1,
                  },
                }));
                onToast(lang === 'uk' ? 'Отримано подарунок Маски: +500 Самоцвітів, +3 Сувої кіндзюцу!' : "Claimed Mask's Gift: +500 Gems, +3 Kinjutsu Scrolls, +1 Wish Coin!");
              }}
              className="w-full min-h-[44px] rounded-xl bg-gradient-to-b from-[#48c958] to-[#247d2f] border border-[#ffd86b] text-white font-extrabold"
            >
              {maskOpened ? `✓ ${t('Claimed', lang)}` : t('Open Mystery Mask Gift', lang)}
            </button>
          </div>
        )}

        {/* FIRST GIFT */}
        {windowId === 'firstgift' && (
          <div className="space-y-3 text-xs">
            <div className="bg-[radial-gradient(circle_at_center,#781e14_0%,#240b09_100%)] text-white border-2 border-[#f7c948] rounded-xl p-3 flex items-center gap-3">
              <div className="rounded-xl overflow-hidden border-2 border-[#f7c948] shrink-0">
                <ShinobiPortrait id="madara" size={64} />
              </div>
              <div>
                <div className="font-display font-black text-sm text-[#ffd966]">{t('First Recharge Bonus', lang)}</div>
                <div className="text-[11px] text-amber-100">
                  {lang === 'uk'
                    ? `Отримайте 5★ ${tName('madara', 'Uchiha Madara', lang)} + Набір 5★ куная`
                    : 'Recruit 5★ Uchiha Madara + Red 5-Star Kunai Set'}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2">
                <div className="font-extrabold">{t('Day 1', lang)}</div>
                <div className="text-[10px] text-amber-800 mt-1">5★ {tName('madara', 'Uchiha Madara', lang)}</div>
              </div>
              <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2 flex flex-col items-center">
                <div className="font-extrabold">{t('Day 2', lang)}</div>
                <ItemSvgIcon type="kunai" size={24} />
                <div className="text-[10px] text-amber-800">{t('Crimson Kunai', lang)}</div>
              </div>
              <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2">
                <div className="font-extrabold">{t('Day 3', lang)}</div>
                <div className="text-[10px] text-amber-800 mt-1">10x {t('Scrolls', lang)}</div>
              </div>
            </div>
            <button
              onClick={() => {
                sfx.ultimate();
                const madaraTpl = TEMPLATES[0];
                onUpdateState((p) => ({
                  ...p,
                  player: { ...p.player, gems: p.player.gems + 600, scrolls: p.player.scrolls + 10 },
                  ninjas: [...p.ninjas, { uid: p.nextUid, tid: madaraTpl.id, level: 1, stars: 5, adv: 1 }],
                  nextUid: p.nextUid + 1,
                }));
                onClose();
                onToast(
                  lang === 'uk'
                    ? `Перший подарунок отримано! Приєднався 5★ ${tName('madara', 'Uchiha Madara', lang)} + 600 Самоцвітів!`
                    : 'First Gift claimed! Recruited 5★ Uchiha Madara + 600 Gems!'
                );
              }}
              className="w-full min-h-[44px] rounded-xl bg-gradient-to-b from-[#ff962e] to-[#b84a0b] border border-[#ffd86b] text-white font-extrabold"
            >
              {t('Claim First Gift Pack', lang)}
            </button>
          </div>
        )}

        {/* TREASURE HALL */}
        {windowId === 'treasure' && (
          <div className="space-y-2.5 text-xs">
            <div className="text-[11px] text-amber-900 font-bold">
              {t('Sage of Six Paths Sacred Tools', lang)} · {t('Copper', lang)}: <b className="font-num">{fmtNum(state.player.gold)}</b>
            </div>
            {Object.entries(treasureLevels).map(([name, lv]) => (
              <div key={name} className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2.5 flex items-center justify-between">
                <div>
                  <div className="font-extrabold">{t(name, lang)} <span className="text-amber-700 font-num">{t(`Lv.${lv}`, lang)}</span></div>
                  <div className="text-[10px] text-amber-900/75">{t('ATK', lang)} +{lv * 1800} · HP +{lv * 22000}</div>
                </div>
                <button
                  onClick={() => {
                    if (state.player.gold < 40000) return onToast(lang === 'uk' ? 'Потрібно 40К міді!' : 'Need 40K Copper!');
                    sfx.coin();
                    setTreasureLevels((prev) => ({ ...prev, [name]: prev[name] + 1 }));
                    onUpdateState((p) => ({
                      ...p,
                      player: { ...p.player, gold: p.player.gold - 40000 },
                      workshopPower: p.workshopPower + 12000,
                    }));
                    onToast(`${t(name, lang)} ➔ ${t(`Lv.${lv + 1}`, lang)}! (+12K)`);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-gradient-to-b from-[#ff962e] to-[#b84a0b] border border-[#ffd86b] text-white font-extrabold"
                >
                  {t('Temper (40K)', lang)}
                </button>
              </div>
            ))}
          </div>
        )}

        {/* NINJA RESONANCE */}
        {windowId === 'resonance' && (
          <div className="space-y-3 text-xs">
            <div className="bg-[radial-gradient(circle_at_center,#1b4353_0%,#0c1a24_100%)] text-white border-2 border-[#f7c948] rounded-xl p-3 text-center space-y-2">
              <div className="font-display font-black text-sm text-[#ffd966]">{t('Ninja Resonance Crystal', lang)}</div>
              <div className="text-[11px] text-cyan-200">
                {lang === 'uk' ? 'Топ-6 ніндзя встановлюють рівень резонансу:' : 'Top 6 Ninjas establish Resonance Level:'}{' '}
                <b className="text-white font-num">{t('Lv.280', lang)}</b>
              </div>
              <div className="flex justify-center gap-1.5 pt-1">
                {state.ninjas.slice(0, 6).map((n) => (
                  <div key={n.uid} className="rounded-lg overflow-hidden border border-[#f7c948]">
                    <ShinobiPortrait id={n.tid} size={40} />
                  </div>
                ))}
              </div>
            </div>
            <button
              onClick={() => {
                sfx.ultimate();
                onUpdateState((p) => ({
                  ...p,
                  ninjas: p.ninjas.map((n) => (n.level < 205 ? { ...n, level: 205 } : n)),
                  workshopPower: p.workshopPower + 15000,
                }));
                onClose();
                onToast(
                  lang === 'uk'
                    ? 'Резонанс синхронізовано! Усі резервні ніндзя підняті до 205+ рів.!'
                    : 'Resonance synced! All reserve ninjas raised to Lv.205+ (+15K CP)'
                );
              }}
              className="w-full min-h-[44px] rounded-xl bg-gradient-to-b from-[#479bff] to-[#1c58b3] border border-[#ffd86b] text-white font-extrabold"
            >
              {t('Sync Resonance Crystal', lang)}
            </button>
          </div>
        )}

        {/* FREE 10,000 DRAWS & 1000 FREE DRAWS 3-CARD LEAF PICKER */}
        {windowId === 'draws10k' && (
          <div className="space-y-2.5 text-xs">
            {/* Video feature: 1000 Free Draws! 3-card Konoha Leaf Pick */}
            <div className="bg-[radial-gradient(circle_at_center,#1b5936_0%,#0c2416_100%)] text-white border-2 border-[#f7c948] rounded-xl p-2.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="font-display font-black text-sm text-[#ffd966]">🍃 {t('1000 Free Draws!', lang)}</div>
                  <div className="text-[10px] text-emerald-200">{t('Pick a Leaf Card for instant Draw x10!', lang)}</div>
                </div>
                <span className="font-num font-black text-[11px] bg-black/45 px-2 py-0.5 rounded-full border border-emerald-400">
                  {pickedLeafCards.length}/3
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[0, 1, 2].map((cardIdx) => {
                  const picked = pickedLeafCards.includes(cardIdx);
                  const rewards = [
                    { label: `10x ${t('Scrolls', lang)}`, scrolls: 10, gems: 100 },
                    { label: `200 ${t('Gems', lang)} + 5x`, scrolls: 5, gems: 200 },
                    { label: `10x ${t('Scrolls', lang)} + 5★`, scrolls: 10, gems: 150 },
                  ][cardIdx];
                  return (
                    <button
                      key={cardIdx}
                      onClick={() => {
                        if (picked) return;
                        sfx.ultimate();
                        setPickedLeafCards((prev) => [...prev, cardIdx]);
                        onUpdateState((p) => ({
                          ...p,
                          player: {
                            ...p.player,
                            scrolls: p.player.scrolls + rewards.scrolls,
                            gems: p.player.gems + rewards.gems,
                          },
                          bag: cardIdx === 2 ? p.bag.map((b) => (b.id === 'shard_5' ? { ...b, qty: b.qty + 15 } : b)) : p.bag,
                        }));
                        onToast(`${t('Draw x10', lang)}: ${rewards.label}!`);
                      }}
                      className={`rounded-xl p-2 border-2 flex flex-col items-center justify-center gap-1 transition-transform active:scale-95 ${
                        picked
                          ? 'bg-emerald-900/75 border-emerald-400 text-emerald-100'
                          : 'bg-gradient-to-b from-[#2f854d] to-[#174d2b] border-[#f7c948] text-white shadow-md'
                      }`}
                    >
                      <span className="text-2xl">{picked ? '✅' : '🍃'}</span>
                      <span className="font-extrabold text-[10px] text-[#ffe799]">
                        {picked ? rewards.label : t('Draw x10', lang)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-[radial-gradient(circle_at_center,#7d1b12_0%,#240907_100%)] text-white border-2 border-[#f7c948] rounded-xl p-3 flex items-center justify-between gap-2">
              <div>
                <div className="font-display font-black text-sm text-[#ffd966]">
                  {t('Free!! 10,000 Shinobi Draws', lang)}
                </div>
                <div className="text-[10.5px] text-amber-100/90 mt-0.5">
                  {t('Clear Stages to unlock 10x Adv. Scrolls & Gems per milestone!', lang)}
                </div>
              </div>
              <div className="text-right font-num shrink-0">
                <div className="text-sm font-black text-[#ffd966]">
                  {fmtNum(state.claimed10kDraws.length * 1000)}/10,000
                </div>
                <div className="text-[9px] text-amber-200">{t(`Stage ${state.player.stage}`, lang)}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((m) => {
                const claimed = state.claimed10kDraws.includes(m);
                const unlocked = state.player.stage >= m;
                const bonusShards = m === 5 || m === 10 ? 25 : 0;
                return (
                  <div
                    key={m}
                    className={`rounded-xl p-2.5 border-2 flex flex-col justify-between gap-1.5 ${
                      claimed
                        ? 'bg-emerald-50 border-emerald-500'
                        : unlocked
                          ? 'bg-[#fff8ea] border-[#f7c948]'
                          : 'bg-stone-200/80 border-stone-400 opacity-85'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-num font-black text-[#5c210e]">{m * 1000} {lang === 'uk' ? 'Приз.' : 'Draws'}</span>
                      <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-amber-900 text-amber-100">
                        {t(`Stage ${m}`, lang)}
                      </span>
                    </div>
                    <div className="text-[10px] text-amber-900 font-bold">
                      +10 {t('Scrolls', lang)} · +200 {t('Gems', lang)}
                      {bonusShards ? ` · +${bonusShards} 5★ ${t('Shards', lang)}` : ''}
                    </div>
                    <button
                      onClick={() => {
                        if (claimed) return onToast(lang === 'uk' ? 'Етап вже забрано!' : 'Milestone already claimed!');
                        if (!unlocked) return onToast(lang === 'uk' ? `Спочатку пройдіть Етап ${m}!` : `Clear Stage ${m} in Challenge first!`);
                        sfx.ultimate();
                        onUpdateState((p) => ({
                          ...p,
                          claimed10kDraws: [...p.claimed10kDraws, m],
                          player: {
                            ...p.player,
                            scrolls: p.player.scrolls + 10,
                            gems: p.player.gems + 200,
                          },
                          bag: bonusShards
                            ? p.bag.map((b) => (b.id === 'shard_5' ? { ...b, qty: b.qty + bonusShards } : b))
                            : p.bag,
                        }));
                        onToast(`${m * 1000}: +10 ${t('Scrolls', lang)}, +200 ${t('Gems', lang)}!`);
                      }}
                      className={`w-full min-h-[34px] rounded-lg font-extrabold text-[10.5px] border border-[#ffd86b] ${
                        claimed
                          ? 'bg-emerald-700 text-white'
                          : unlocked
                            ? 'bg-gradient-to-b from-[#48c958] to-[#247d2f] text-white active:scale-95'
                            : 'bg-stone-500 text-white'
                      }`}
                    >
                      {claimed ? t('✓ Claimed', lang) : unlocked ? t('Claim Free', lang) : t(`Stage ${m}`, lang)}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* DAILY ACTIVITY & CHESTS */}
        {windowId === 'dailyquests' && (
          <div className="space-y-3 text-xs">
            <div className="bg-gradient-to-br from-[#1f3b2c] to-[#0e1d15] text-white border-2 border-[#f7c948] rounded-xl p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-display font-black text-sm text-[#ffd966]">{t('Daily Activity', lang)}</span>
                <span className="font-num font-black text-xs text-emerald-300">{state.dailyActivity}/100</span>
              </div>
              <div className="h-2.5 bg-black/55 rounded-full overflow-hidden border border-white/15">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all"
                  style={{ width: `${Math.min(100, state.dailyActivity)}%` }}
                />
              </div>
              <div className="grid grid-cols-4 gap-1.5 pt-0.5">
                {[
                  { pts: 25, label: `150 ${t('Gems', lang)}`, gems: 150, scrolls: 1, gold: 40000, pills: 50 },
                  { pts: 50, label: `3 ${t('Scrolls', lang)}`, gems: 100, scrolls: 3, gold: 60000, pills: 80 },
                  { pts: 75, label: `120 ${t('Pills', lang)}`, gems: 150, scrolls: 2, gold: 80000, pills: 120 },
                  { pts: 100, label: `1x ${t('Kinjutsu', lang)}`, gems: 300, scrolls: 5, gold: 150000, pills: 150 },
                ].map((chest) => {
                  const opened = state.dailyClaimedChests.includes(chest.pts);
                  const ready = state.dailyActivity >= chest.pts && !opened;
                  return (
                    <button
                      key={chest.pts}
                      onClick={() => {
                        if (opened) return onToast(lang === 'uk' ? `Скриня на ${chest.pts} очок вже відкрита!` : `${chest.pts} Activity Chest already opened!`);
                        if (state.dailyActivity < chest.pts) {
                          return onToast(lang === 'uk' ? `Наберіть ${chest.pts} активності!` : `Reach ${chest.pts} Daily Activity first!`);
                        }
                        sfx.ultimate();
                        onUpdateState((p) => ({
                          ...p,
                          dailyClaimedChests: [...p.dailyClaimedChests, chest.pts],
                          player: {
                            ...p.player,
                            gems: p.player.gems + chest.gems,
                            scrolls: p.player.scrolls + chest.scrolls,
                            gold: p.player.gold + chest.gold,
                            pills: p.player.pills + chest.pills,
                            kinjutsuScrolls: p.player.kinjutsuScrolls + (chest.pts === 100 ? 1 : 0),
                          },
                        }));
                        onToast(`${chest.pts}: +${chest.gems} ${t('Gems', lang)}, +${chest.scrolls} ${t('Scrolls', lang)}!`);
                      }}
                      className={`rounded-xl p-1.5 border text-center active:scale-95 ${
                        opened
                          ? 'bg-emerald-900/70 border-emerald-400 text-emerald-100'
                          : ready
                            ? 'bg-amber-600/80 border-[#ffd966] text-white animate-pulse'
                            : 'bg-black/45 border-stone-600 text-stone-300'
                      }`}
                    >
                      <div className="text-base">{opened ? '✅' : ready ? '🎁' : '🧰'}</div>
                      <div className="font-num font-black text-[10px]">{chest.pts}</div>
                      <div className="text-[8.5px] truncate">{chest.label}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              {[
                { id: 'dq_stage', title: t('Clear 1 Stage Challenge', lang), reward: `+25 · +30K ${t('Copper', lang)} · +80 ${t('Gems', lang)}`, target: 'challenge' as ScreenName },
                { id: 'dq_recruit', title: t('Visit Recruit Ninja Sanctuary', lang), reward: `+25 · +2 ${t('Scrolls', lang)} · +60 ${t('Gems', lang)}`, target: 'recruit' as ScreenName },
                { id: 'dq_shop', title: t('Claim Free Pack in Shop -> Daily Sale', lang), reward: `+25 · +50 ${t('Pills', lang)} · +80 ${t('Gems', lang)}`, target: 'shop' as ScreenName },
                { id: 'dq_guild', title: t('Challenge Lv.1+ Guild Boss or Clan War', lang), reward: `+25 · +40K ${t('Copper', lang)} · +100 ${t('Gems', lang)}`, target: 'guild' as ScreenName },
                { id: 'dq_beast', title: t('Feed or Upgrade Tailed Beast', lang), reward: `+25 · +100 ${t('Pills', lang)} · +80 ${t('Gems', lang)}`, target: 'beast' as ScreenName },
              ].map((dq) => {
                const done = state.dailyDoneQuests.includes(dq.id);
                return (
                  <div
                    key={dq.id}
                    className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-extrabold text-[#5c210e] truncate">{dq.title}</div>
                      <div className="text-[10px] text-amber-900/80">{dq.reward}</div>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      {!done && (
                        <button
                          onClick={() => {
                            sfx.tap();
                            onClose();
                            onNavigate(dq.target);
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-[#231814] text-[#ffd966] font-extrabold text-[10px]"
                        >
                          {t('Go', lang)}
                        </button>
                      )}
                      <button
                        onClick={() => {
                          if (done) return onToast(lang === 'uk' ? 'Завдання вже виконано!' : 'Daily task already completed!');
                          sfx.coin();
                          onUpdateState((p) => ({
                            ...p,
                            dailyDoneQuests: [...p.dailyDoneQuests, dq.id],
                            dailyActivity: Math.min(100, p.dailyActivity + 25),
                            player: {
                              ...p.player,
                              gold: p.player.gold + 35000,
                              gems: p.player.gems + 80,
                              pills: p.player.pills + 60,
                              scrolls: p.player.scrolls + (dq.id === 'dq_recruit' ? 2 : 0),
                            },
                          }));
                          onToast(`${dq.title} (+25)`);
                        }}
                        className={`px-2.5 py-1.5 rounded-lg font-extrabold text-[10px] border border-[#ffd86b] ${
                          done
                            ? 'bg-emerald-700 text-white'
                            : 'bg-gradient-to-b from-[#48c958] to-[#247d2f] text-white'
                        }`}
                      >
                        {done ? t('✓ Done', lang) : t('Complete', lang)}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
