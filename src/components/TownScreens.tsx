import React, { useState } from 'react';
import {
  ALTAR_BG_URL,
  DEFAULT_NINJA_SHARDS,
  GEAR_QUALITY_STYLE,
  GEAR_SLOT_META,
  GEAR_TEMPLATES,
  TEMPLATES,
  calcCP,
  calcGearItemStats,
  calcGearUpgradeCost,
  canSynthesize3to1,
  fmtNum,
  quickSynthesizeAll3to1,
  synthesize3to1,
} from '../data/shinobiData';
import { t, tFaction, tName } from '../data/translations';
import { BagItem, GameState, GearInstance, GearSlot, NinjaTemplate, ScreenName } from '../types/game';
import { sfx } from '../utils/audio';
import { GearIconView, ItemSvgIcon, ShinobiPortrait } from './ShinobiArt';

interface TownScreensProps {
  state: GameState;
  onNavigate: (screen: ScreenName) => void;
  onUpdateState: (updater: (prev: GameState) => GameState) => void;
  onToast: (msg: string) => void;
  onOpenModal: (title: string, content: React.ReactNode) => void;
  onCloseModal: () => void;
}

const FACTION_KANJI_MAP: Record<string, { kanji: string; bg: string; border: string }> = {
  Union: { kanji: '連', bg: '#b71c1c', border: '#ef5350' },
  Shippu: { kanji: '疾', bg: '#1b5e20', border: '#4caf50' },
  Rogue: { kanji: '叛', bg: '#01579b', border: '#29b6f6' },
  Kage: { kanji: '影', bg: '#d97706', border: '#fbbf24' },
  Awakened: { kanji: '覺', bg: '#4a148c', border: '#ab47bc' },
  Super: { kanji: '超', bg: '#bf360c', border: '#ff7043' },
};

const SHARD_ORDER = [
  'kabuto', 'kakashi', 'kankuro', 'tenten', 'lee',
  'sasuke', 'naruto', 'mei', 'jiraiya', 'minato',
  'ay', 'onoki', 'tobirama', 'tsunade', 'killer_bee',
  'pain', 'obito', 'hanzo', 'madara', 'itachi',
  'gaara', 'gaara_war', 'hinata', 'sakura', 'shikamaru',
  'nagato', 'orochimaru', 'zabuza', 'kisame', 'deidara',
  'kakuzu', 'suigetsu', 'yamato', 'kimimaro', 'sai',
  'konan', 'karin', 'jugo', 'hashirama', 'guy',
  'temari', 'neji', 'naruto_kcm', 'naruto_sage', 'kakashi_dms',
];

export const BagScreen: React.FC<TownScreensProps> = ({
  state,
  onNavigate,
  onUpdateState,
  onToast,
  onOpenModal,
}) => {
  const lang = state.lang || 'uk';
  const [bagFilter, setBagFilter] = useState<'gear' | 'item' | 'shard' | 'special' | 'summons' | 'acc'>('shard');
  const [selectedShardTid, setSelectedShardTid] = useState<string | null>(null);
  const [dismantleModalOpen, setDismantleModalOpen] = useState(false);
  const [synthesizing, setSynthesizing] = useState(false);
  const [targetHeroUid, setTargetHeroUid] = useState<number>(() => state.ninjas[0]?.uid || 1);

  const shardsMap = state.ninjaShards || DEFAULT_NINJA_SHARDS;
  const gearInventory = state.gearInventory || [];
  const targetHero = state.ninjas.find((n) => n.uid === targetHeroUid) || state.ninjas[0];

  const handleEquipGearFromBag = (gear: GearInstance) => {
    if (!targetHero) return;
    sfx.coin();
    const targetTpl = TEMPLATES.find((x) => x.id === targetHero.tid);
    onUpdateState((prev) => {
      const hero = prev.ninjas.find((n) => n.uid === targetHero.uid);
      const prevEquipped = hero?.equippedGear?.[gear.slot];
      const nextInv = (prev.gearInventory || []).filter((g) => g.gid !== gear.gid);
      if (prevEquipped) nextInv.unshift(prevEquipped);
      return {
        ...prev,
        gearInventory: nextInv,
        ninjas: prev.ninjas.map((n) =>
          n.uid === targetHero.uid
            ? { ...n, equippedGear: { ...(n.equippedGear || {}), [gear.slot]: gear } }
            : n
        ),
      };
    });
    const heroLabel = targetTpl ? tName(targetTpl.id, targetTpl.name, lang) : `#${targetHero.uid}`;
    onToast(
      lang === 'uk'
        ? `✅ ${t(gear.name, lang)} одягнено на ${heroLabel}!`
        : `✅ Equipped ${gear.name} on ${heroLabel}!`
    );
  };

  const handleUpgradeGearFromBag = (gear: GearInstance) => {
    if (gear.level >= 30) return onToast(lang === 'uk' ? 'Макс. рівень 30!' : 'Max Lv.30!');
    const cost = calcGearUpgradeCost(gear.level);
    if (state.player.gold < cost.copper) {
      return onToast(lang === 'uk' ? `Потрібно ${fmtNum(cost.copper)} Міді!` : `Need ${fmtNum(cost.copper)} Copper!`);
    }
    if ((state.player.forgeStones || 0) < cost.stones) {
      return onToast(
        lang === 'uk'
          ? `Потрібно ${cost.stones} Каменів спорядження (падають в Тренуванні)!`
          : `Need ${cost.stones} Forge Stones (dropped in Training)!`
      );
    }
    sfx.coin();
    onUpdateState((prev) => ({
      ...prev,
      player: {
        ...prev.player,
        gold: prev.player.gold - cost.copper,
        forgeStones: (prev.player.forgeStones || 0) - cost.stones,
      },
      gearInventory: (prev.gearInventory || []).map((g) =>
        g.gid === gear.gid ? { ...g, level: g.level + 1 } : g
      ),
    }));
    onToast(`🔨 ${t(gear.name, lang)} -> Lv.${gear.level + 1}!`);
  };

  const handle3to1SynthFromBag = (tplId: string) => {
    sfx.coin();
    let createdName = '';
    onUpdateState((prev) => {
      const res = synthesize3to1(tplId, prev.gearInventory || [], prev.nextGearId || 300);
      if (!res.success || !res.createdItem) return prev;
      createdName = res.createdItem.name;
      return {
        ...prev,
        gearInventory: res.nextInventory,
        nextGearId: res.nextGid,
      };
    });
    if (createdName) {
      onToast(
        lang === 'uk'
          ? `✨ 3-в-1: створено ${t(createdName, lang)}!`
          : `✨ 3-in-1: Created ${createdName}!`
      );
    }
  };

  const handleQuickSynthAllFromBag = () => {
    sfx.coin();
    let count = 0;
    onUpdateState((prev) => {
      const res = quickSynthesizeAll3to1(prev.gearInventory || [], prev.nextGearId || 300);
      count = res.synthesizedCount;
      if (count === 0) return prev;
      return {
        ...prev,
        gearInventory: res.nextInventory,
        nextGearId: res.nextGid,
      };
    });
    if (count > 0) {
      onToast(
        lang === 'uk'
          ? `✨ Швидкий синтез: покращено ${count} предметів на вищий рівень!`
          : `✨ Quick Forge: Upgraded ${count} items to next tier!`
      );
    } else {
      onToast(
        lang === 'uk'
          ? 'Немає 3 однакових предметів для покращення!'
          : 'No 3 identical items available to forge!'
      );
    }
  };

  // Prepare ordered list of shards matching reference mobile layout
  const allTids = Array.from(
    new Set([
      ...SHARD_ORDER,
      ...Object.keys(shardsMap),
      ...TEMPLATES.map((t) => t.id),
    ])
  );

  const shardEntries = allTids
    .map((tid) => {
      const template = TEMPLATES.find((t) => t.id === tid) || {
        id: tid,
        name: tid.charAt(0).toUpperCase() + tid.slice(1).replace('_', ' '),
        faction: 'Union' as const,
        role: 'Shinobi · Burst',
        hp: 2000000,
        atk: 250000,
        def: 3000,
        spd: 2800,
        stars: 5,
        skills: [{ name: 'Secret Technique', type: 'Active Skill' as const, cd: 'CD 3', desc: 'Powerful ninjutsu.' }],
      };
      const count = shardsMap[tid] ?? 0;
      return { id: tid, template, count };
    })
    .filter((entry) => entry.count > 0 || SHARD_ORDER.includes(entry.id));

  const readyShardCount = shardEntries.filter((s) => s.count >= 50).length;
  const totalExcess = Object.entries(shardsMap).reduce((sum, [_, c]) => sum + Math.max(0, c - 50), 0);

  const items = state.bag.filter((i) => i.qty > 0 && i.cat === bagFilter);

  const catLabels: Record<typeof bagFilter, string> = {
    gear: t('Gear', lang),
    item: t('Item', lang),
    shard: t('Shard', lang),
    special: t('Special', lang),
    summons: t('Summons', lang),
    acc: t('Acc', lang),
  };

  const synthesizeNinja = (tid: string, countToSpend = 50) => {
    const template = TEMPLATES.find((t) => t.id === tid);
    if (!template) return;
    const currentShards = shardsMap[tid] ?? 0;
    if (currentShards < countToSpend) {
      onToast(
        lang === 'uk'
          ? `Потрібно ${countToSpend} осколків! Зараз: ${currentShards}`
          : `Need ${countToSpend} shards! Currently: ${currentShards}`
      );
      return;
    }
    const copies = Math.floor(countToSpend / 50);
    sfx.ultimate();
    sfx.victory();
    setSynthesizing(true);
    setTimeout(() => setSynthesizing(false), 900);

    onUpdateState((prev) => {
      const prevShards = prev.ninjaShards || DEFAULT_NINJA_SHARDS;
      const nextShards = {
        ...prevShards,
        [tid]: Math.max(0, (prevShards[tid] ?? 0) - countToSpend),
      };
      let nextUid = prev.nextUid;
      const newNinjas = [];
      for (let i = 0; i < copies; i++) {
        newNinjas.push({
          uid: nextUid++,
          tid,
          level: 1,
          stars: 5,
          adv: 1,
        });
      }
      return {
        ...prev,
        ninjaShards: nextShards,
        ninjas: [...prev.ninjas, ...newNinjas],
        nextUid,
      };
    });
    onToast(
      lang === 'uk'
        ? `🎉 Зібрано ${copies}x 5★ ${tName(template.id, template.name, lang)} (${tFaction(template.faction, lang)})!`
        : `🎉 Assembled ${copies}x 5★ ${template.name} (${template.faction})!`
    );
  };

  const dismantleExcessShards = () => {
    if (totalExcess <= 0) {
      onToast(
        lang === 'uk'
          ? 'Немає зайвих осколків (>50) для розпилення!'
          : 'No excess shards (>50) available to dismantle!'
      );
      return;
    }
    const gainedSoulCoins = totalExcess * 20;
    sfx.coin();
    onUpdateState((prev) => {
      const prevShards = prev.ninjaShards || DEFAULT_NINJA_SHARDS;
      const nextShards: Record<string, number> = {};
      for (const [k, v] of Object.entries(prevShards)) {
        nextShards[k] = Math.min(50, v);
      }
      return {
        ...prev,
        ninjaShards: nextShards,
        player: {
          ...prev.player,
          soulCoins: prev.player.soulCoins + gainedSoulCoins,
        },
      };
    });
    setDismantleModalOpen(false);
    onToast(
      lang === 'uk'
        ? `✨ Розпилено ${totalExcess} зайвих осколків за +${gainedSoulCoins} монет душ!`
        : `✨ Dismantled ${totalExcess} excess shards for +${gainedSoulCoins} Soul Coins!`
    );
  };

  const handleUseItem = (item: BagItem) => {
    if (!item.use) {
      sfx.tap();
      onOpenModal(
        t(item.name, lang),
        <div className="space-y-2 text-xs">
          <p>{t(item.desc, lang)}</p>
          <p className="font-bold font-num">{t('Owned', lang)}: {item.qty}</p>
        </div>
      );
      return;
    }

    sfx.coin();
    if (item.id === 'shard_5' && item.qty < 50) {
      onToast(
        lang === 'uk'
          ? 'Потрібно 50 осколків для призову 5★ ніндзя!'
          : 'Need 50 Shards to summon a 5★ Ninja!'
      );
      return;
    }

    const randomTemplate = TEMPLATES[Math.floor(Math.random() * TEMPLATES.length)];

    onUpdateState((prev) => {
      const nextBag = prev.bag.map((b) =>
        b.id === item.id ? { ...b, qty: b.qty - (item.id === 'shard_5' ? 50 : 1) } : b
      );
      const nextPlayer = { ...prev.player };
      let nextNinjas = prev.ninjas;
      let nextUid = prev.nextUid;
      let nextWorkshop = prev.workshopPower;

      if (item.id === 'opt_3') nextPlayer.gold += 250000;
      if (item.id === 'opt_5') nextPlayer.gold += 500000;
      if (item.id === 'opt_8') {
        nextPlayer.gems += 300;
        nextPlayer.scrolls += 5;
      }
      if (item.id === 'wish_coin') nextPlayer.gems += 300;
      if (item.id === 'adv_scroll') nextPlayer.scrolls += 10;
      if (item.id === 'kin_scroll') nextPlayer.kinjutsuScrolls += 5;
      if (item.id === 'sage_ring') nextPlayer.pills += 800;
      if (item.id === 'kage_kunai') nextWorkshop += 15000;
      if (item.id === 'shard_5') {
        nextNinjas = [...prev.ninjas, { uid: nextUid++, tid: randomTemplate.id, level: 1, stars: 5, adv: 1 }];
      }

      return {
        ...prev,
        player: nextPlayer,
        bag: nextBag,
        ninjas: nextNinjas,
        nextUid,
        workshopPower: nextWorkshop,
      };
    });

    if (item.id === 'shard_5') {
      onToast(
        lang === 'uk'
          ? `Призвано 5★ ${tName(randomTemplate.id, randomTemplate.name, lang)} з осколків!`
          : `Summoned 5★ ${randomTemplate.name} from Shards!`
      );
    } else {
      onToast(lang === 'uk' ? `Використано: ${t(item.name, lang)}!` : `Used: ${item.name}!`);
    }
  };

  const selectedTemplate = selectedShardTid ? TEMPLATES.find((t) => t.id === selectedShardTid) : null;
  const selectedCount = selectedShardTid ? (shardsMap[selectedShardTid] ?? 0) : 0;

  return (
    <div className="flex flex-col h-full bg-[#f3e4c6] text-[#2b190d] select-none relative overflow-hidden">
      {/* Top Mobile RPG Status Banner matching reference screenshot */}
      <div className="bg-[#1a1410] text-white shrink-0 border-b border-[#8c5d30]">
        <div className="px-3 pt-2 pb-1 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="relative">
              <div className="w-10 h-10 rounded-full border-2 border-[#f7c948] overflow-hidden bg-black/70 shadow-[0_0_8px_rgba(247,201,72,0.6)]">
                <ShinobiPortrait id="pain" size={40} className="w-full h-full object-cover" />
              </div>
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-[#2d1b11] border border-[#f7c948] text-[8px] font-num font-black text-amber-300 px-1 rounded-full leading-tight">
                {state.player.level || 198}
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-xs text-[#ffe799]">{state.player.name || 'Kasper'}</span>
                <span className="bg-[#5c2415] border border-[#f7c948] text-[8.5px] font-black text-[#ffd54f] px-1 rounded shadow-sm">
                  VIP {state.player.vip ?? 5}
                </span>
              </div>
              <div className="flex items-center gap-1 text-[10px] font-num font-black text-red-400">
                <span className="italic bg-red-800 text-[8px] text-white px-1 py-0.2 rounded font-sans">{t('Battle', lang)}</span>
                <span>{fmtNum(calcCP(state) || 8673953)}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-num font-black">
            <div className="flex items-center gap-1 bg-black/40 border border-[#8c5d30] px-1.5 py-0.5 rounded-lg text-amber-300">
              <span className="text-sm">🪙</span>
              <span>{fmtNum(state.player.gold)}</span>
              <span className="text-amber-500 font-bold">+</span>
            </div>
            <div className="flex items-center gap-1 bg-black/40 border border-[#8c5d30] px-1.5 py-0.5 rounded-lg text-amber-200">
              <span className="text-sm">💎</span>
              <span>{fmtNum(state.player.gems)}</span>
              <span className="text-amber-500 font-bold">+</span>
            </div>
          </div>
        </div>

        <div className="px-3 pb-1 text-[9px] text-stone-400 font-num flex justify-between items-center">
          <span>{t('Server: S1 · Konoha', lang)}</span>
          <span>{t('Server Time: UTC-4 14:59 12/01/2026', lang)}</span>
        </div>
      </div>

      {/* Decorative Character Banner illustration matching reference */}
      <div className="relative h-20 bg-gradient-to-r from-[#21432e] via-[#436b4b] to-[#1a3824] overflow-hidden shrink-0 border-b-2 border-[#8c5d30]">
        <img
          src={ALTAR_BG_URL}
          alt="Altar"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />
        <div className="relative z-10 h-full flex items-center justify-between px-4 text-white">
          <div>
            <div className="text-xs font-display font-black text-[#f7c948] drop-shadow-[0_1px_3px_#000]">
              {bagFilter === 'shard' ? t('Ninja Shard Assembly · Пазли Героїв', lang) : t('Ninja Equipment & Bag', lang)}
            </div>
            <div className="text-[10px] text-amber-100/90 font-medium drop-shadow-[0_1px_2px_#000]">
              {bagFilter === 'shard'
                ? lang === 'uk'
                  ? `Зберіть 50 осколків для синтезу 5★ шинобі (${readyShardCount} готово!)`
                  : `Collect 50 Shards to synthesize 5★ Shinobi (${readyShardCount} ready to assemble!)`
                : t('Manage combat gear, consumable scrolls, and ninja items', lang)}
            </div>
          </div>
          <div className="w-16 h-16 shrink-0 relative flex items-center justify-center">
            <span className="text-4xl filter drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]">⛩️</span>
          </div>
        </div>
      </div>

      {/* Tab Bar matching reference layout [Gear] [Item] [Shard] [Special] [Summons] [Acc] */}
      <div className="flex items-center bg-[#231814] border-b-2 border-[#8c5d30] px-1 py-1 shrink-0">
        <button
          onClick={() => {
            sfx.tap();
            const tabs: (typeof bagFilter)[] = ['gear', 'item', 'shard', 'special', 'summons', 'acc'];
            const idx = tabs.indexOf(bagFilter);
            setBagFilter(tabs[(idx - 1 + tabs.length) % tabs.length]);
          }}
          className="text-amber-500 font-black px-1.5 py-1 text-xs hover:text-amber-300"
        >
          ◀
        </button>
        <div className="flex-1 flex overflow-x-auto no-scrollbar gap-1 justify-around">
          {(['gear', 'item', 'shard', 'special', 'summons', 'acc'] as const).map((cat) => {
            const isShard = cat === 'shard';
            const hasReady = isShard && readyShardCount > 0;
            return (
              <button
                key={cat}
                onClick={() => {
                  sfx.tap();
                  setBagFilter(cat);
                }}
                className={`relative min-w-[50px] py-1 text-[10px] font-extrabold rounded-md transition-all ${
                  bagFilter === cat
                    ? 'text-[#2b190d] bg-gradient-to-b from-[#ffeed2] to-[#d8b47e] border-2 border-[#8c5d30] shadow-inner font-black'
                    : 'text-[#d7c4a8] hover:text-white bg-[#36241c] border border-[#52372a]'
                }`}
              >
                {catLabels[cat]}
                {hasReady && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-red-600 border border-white shadow animate-pulse" />
                )}
              </button>
            );
          })}
        </div>
        <button
          onClick={() => {
            sfx.tap();
            const tabs: (typeof bagFilter)[] = ['gear', 'item', 'shard', 'special', 'summons', 'acc'];
            const idx = tabs.indexOf(bagFilter);
            setBagFilter(tabs[(idx + 1) % tabs.length]);
          }}
          className="text-amber-500 font-black px-1.5 py-1 text-xs hover:text-amber-300"
        >
          ▶
        </button>
      </div>

      {/* Content Area */}
      {bagFilter === 'shard' ? (
        <div className="flex-1 overflow-y-auto p-1.5 pb-20 no-scrollbar">
          {/* 5-Column Grid matching reference screenshot IMG_9003 */}
          <div className="grid grid-cols-5 gap-1.5">
            {shardEntries.map(({ id, template, count }) => {
              const isReady = count >= 50;
              const fKanji = FACTION_KANJI_MAP[template.faction] || FACTION_KANJI_MAP.Union;

              return (
                <button
                  key={id}
                  onClick={() => {
                    sfx.tap();
                    setSelectedShardTid(id);
                  }}
                  className="group relative flex flex-col bg-[#140e0c] border-[1.5px] border-[#cbb68f] hover:border-[#f7c948] rounded-md overflow-hidden text-center transition-transform active:scale-95 shadow-[0_2px_4px_rgba(0,0,0,0.5)] focus:outline-none"
                >
                  {/* Top-left Faction Kanji badge */}
                  <div
                    className="absolute top-0.5 left-0.5 z-20 w-3.5 h-3.5 rounded text-[8.5px] font-black flex items-center justify-center text-white shadow"
                    style={{ backgroundColor: fKanji.bg, border: `1px solid ${fKanji.border}` }}
                    title={template.faction}
                  >
                    {fKanji.kanji}
                  </div>

                  {/* Top-right red notification dot when >= 50 */}
                  {isReady && (
                    <div className="absolute top-0.5 right-0.5 z-20 w-2.5 h-2.5 rounded-full bg-red-600 border border-white shadow animate-pulse" />
                  )}

                  {/* Character Portrait */}
                  <div className="relative w-full aspect-square bg-[#1f1510] overflow-hidden flex items-center justify-center">
                    <ShinobiPortrait id={id} size={64} className="w-full h-full object-cover object-top" />

                    {/* 5 Gold Stars row overlaid at bottom of portrait */}
                    <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent py-0.5 flex justify-center items-center">
                      <span className="text-[8px] font-black text-[#ffcf40] tracking-tighter drop-shadow-[0_1px_2px_#000]">
                        ★★★★★
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar with count/50 */}
                  <div
                    className={`w-full py-0.5 text-[8.5px] font-num font-black leading-tight truncate px-0.5 ${
                      isReady
                        ? 'bg-gradient-to-r from-[#4ade80] to-[#16a34a] text-white'
                        : count > 0
                        ? 'bg-gradient-to-r from-[#d97706] to-[#b45309] text-amber-100'
                        : 'bg-[#292524] text-stone-400'
                    }`}
                  >
                    {count}/50
                  </div>
                </button>
              );
            })}
          </div>

          {/* Floating Bottom-Right Dismantlement Button matching reference */}
          <button
            onClick={() => {
              sfx.tap();
              setDismantleModalOpen(true);
            }}
            className="fixed bottom-16 right-3 z-30 px-3.5 py-1.5 rounded-lg bg-gradient-to-b from-[#ffb300] via-[#ffa000] to-[#ff8f00] border-2 border-[#fff9c4] text-[#7f1d1d] font-black text-xs shadow-[0_4px_12px_rgba(0,0,0,0.6)] active:scale-95 transition-transform"
          >
            {t('Dismantlement', lang)}
          </button>
        </div>
      ) : bagFilter === 'gear' ? (
        <div className="flex-1 overflow-y-auto p-2.5 space-y-2.5 pb-16">
          <div className="bg-[#231814] text-amber-100 border border-[#8c5d30] rounded-xl px-2.5 py-2 flex items-center justify-between text-[11px] font-num gap-2">
            <div className="flex items-center gap-2">
              <span>🔨 {t('Forge Stones', lang)}: <b className="text-[#ffd966]">{state.player.forgeStones || 0}</b></span>
              <span>🎒 {t('Gear in Bag', lang)}: <b className="text-emerald-300">{gearInventory.length}</b></span>
            </div>
            <button
              onClick={handleQuickSynthAllFromBag}
              className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 border border-amber-200 text-black text-[10px] font-black active:scale-95 shadow shrink-0"
            >
              ⚡ {lang === 'uk' ? 'Швидкий синтез (3 шт)' : 'Quick Forge (3x)'}
            </button>
          </div>

          {state.ninjas.length > 0 && (
            <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2 space-y-1.5">
              <div className="text-[10px] font-extrabold text-[#5c210e]">
                {lang === 'uk' ? 'Оберіть героя для спорядження:' : 'Select hero to equip gear onto:'}
              </div>
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {state.ninjas.map((n) => {
                  const nt = TEMPLATES.find((x) => x.id === n.tid);
                  const active = targetHero?.uid === n.uid;
                  return (
                    <button
                      key={n.uid}
                      onClick={() => {
                        sfx.tap();
                        setTargetHeroUid(n.uid);
                      }}
                      className={`flex items-center gap-1 px-2 py-1 rounded-lg border shrink-0 text-[10px] font-bold ${
                        active
                          ? 'bg-[#2a1d17] border-[#f7c948] text-[#ffd966]'
                          : 'bg-white border-[#cbb68f] text-[#2b190d]'
                      }`}
                    >
                      <div className="w-5 h-5 rounded overflow-hidden">
                        <ShinobiPortrait id={n.tid} size={20} />
                      </div>
                      <span>{nt ? tName(nt.id, nt.name, lang) : n.tid}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            {gearInventory.map((g) => {
              const gs = calcGearItemStats(g);
              const upCost = calcGearUpgradeCost(g.level);
              const synth = canSynthesize3to1(g.templateId, gearInventory);
              return (
                <div
                  key={g.gid}
                  className="bg-[#fff8ea] border-2 border-[#b58442] rounded-xl p-2 flex items-center justify-between gap-2 shadow-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div className={`w-11 h-11 rounded-xl bg-[#1e1512] border-2 ${GEAR_QUALITY_STYLE[g.quality].border} flex items-center justify-center p-0.5 shrink-0 overflow-hidden`}>
                      <GearIconView icon={g.icon} fallback={GEAR_SLOT_META[g.slot].icon} size={36} />
                    </div>
                    <div className="min-w-0">
                      <div className="font-extrabold text-[11px] text-[#2b190d] truncate flex items-center gap-1">
                        <span>{t(g.name, lang)}</span>
                        <span className={`px-1 rounded text-[8px] font-black ${GEAR_QUALITY_STYLE[g.quality].badge}`}>
                          {t(g.quality, lang)}
                        </span>
                      </div>
                      <div className="text-[9.5px] text-amber-900 font-bold">
                        {t(GEAR_SLOT_META[g.slot].label, lang)} · <span className="font-num">Lv.{g.level}</span> · <span className="font-num text-red-700">⚔️+{fmtNum(gs.cp)}</span>
                      </div>
                      <div className="text-[8.5px] font-num text-stone-600 truncate">
                        ATK+{fmtNum(gs.atk)} · HP+{fmtNum(gs.hp)} · DEF+{fmtNum(gs.def)} · SPD+{gs.spd}
                      </div>
                      {synth.nextTemplate && (
                        <div className="text-[8.5px] text-amber-800 font-extrabold flex items-center gap-1 mt-0.5">
                          <span>✨ 3x ➔ {t(synth.nextTemplate.name, lang)}</span>
                          <span className={synth.canSynth ? 'text-emerald-700' : 'text-stone-500'}>
                            ({synth.count}/3)
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col gap-1 shrink-0">
                    <button
                      onClick={() => handleEquipGearFromBag(g)}
                      className="px-2.5 py-1 rounded-lg bg-gradient-to-b from-[#48c958] to-[#247d2f] border border-[#ffd86b] text-white text-[9.5px] font-extrabold active:scale-95"
                    >
                      {t('Equip', lang)}
                    </button>
                    {synth.canSynth && (
                      <button
                        onClick={() => handle3to1SynthFromBag(g.templateId)}
                        className="px-2 py-0.5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 border border-amber-200 text-black text-[9px] font-black active:scale-95 shadow"
                      >
                        {lang === 'uk' ? '✨ 3➔1' : '✨ 3➔1'}
                      </button>
                    )}
                    <button
                      onClick={() => handleUpgradeGearFromBag(g)}
                      className="px-2 py-0.5 rounded-lg bg-gradient-to-b from-[#479bff] to-[#1c58b3] border border-[#ffd86b] text-white text-[8.5px] font-extrabold active:scale-95"
                    >
                      🔨 {upCost.stones}
                    </button>
                  </div>
                </div>
              );
            })}
            {gearInventory.length === 0 && (
              <div className="text-center py-8 text-xs text-amber-900/75 font-bold bg-[#fff8ea] border border-[#cbb68f] rounded-xl">
                {lang === 'uk'
                  ? 'Інвентар спорядження порожній. Зніміть речі з героя або пройдіть Тренування!'
                  : 'Gear inventory is empty. Unequip gear from a hero or clear Training stages!'}
              </div>
            )}
          </div>

          {items.length > 0 && (
            <div className="grid grid-cols-4 gap-2 pt-1">
              {items.map((it) => (
                <button
                  key={it.id}
                  onClick={() => handleUseItem(it)}
                  className="relative bg-gradient-to-b from-[#4b382a] to-[#241912] border-2 border-[#b58442] rounded-xl p-2 text-center text-white active:scale-95 transition-transform min-h-[82px] flex flex-col items-center justify-between shadow-md"
                >
                  {it.use && (
                    <span className="absolute -top-1.5 -right-1 bg-[#38b249] text-white text-[9px] font-black px-1.5 py-0.5 rounded-md shadow">
                      {t('Use', lang)}
                    </span>
                  )}
                  <div className="text-xl mt-1">{it.icon}</div>
                  <div className="text-[9px] font-bold leading-tight line-clamp-2">{t(it.name, lang)}</div>
                  <span className="self-end text-[9.5px] font-num font-black text-[#f7c948]">{it.qty}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-2 p-2.5 overflow-y-auto flex-1 content-start pb-16">
          {items.map((it) => (
            <button
              key={it.id}
              onClick={() => handleUseItem(it)}
              className="relative bg-gradient-to-b from-[#4b382a] to-[#241912] border-2 border-[#b58442] rounded-xl p-2 text-center text-white active:scale-95 transition-transform min-h-[90px] flex flex-col items-center justify-between shadow-md"
            >
              {it.use && (
                <span className="absolute -top-1.5 -right-1 bg-[#38b249] text-white text-[9px] font-black px-1.5 py-0.5 rounded-md shadow">
                  {t('Use', lang)}
                </span>
              )}
              <div className="text-2xl mt-1">{it.icon}</div>
              <div className="text-[9.5px] font-bold leading-tight line-clamp-2">{t(it.name, lang)}</div>
              <span className="self-end text-[10px] font-num font-black text-[#f7c948]">{it.qty}</span>
            </button>
          ))}
          {items.length === 0 && (
            <div className="col-span-4 text-center py-12 text-xs text-amber-900/70 font-bold">
              {t('No items in this category.', lang)}
            </div>
          )}
        </div>
      )}

      {/* Synthesis Modal for Shards */}
      {selectedShardTid && selectedTemplate && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 animate-fade-in">
          <div className="w-full max-w-sm bg-gradient-to-b from-[#2a1b14] to-[#120a08] border-2 border-[#f7c948] rounded-2xl p-4 text-white shadow-2xl relative space-y-3">
            <button
              onClick={() => setSelectedShardTid(null)}
              className="absolute top-2.5 right-3 text-stone-400 hover:text-white font-black text-base"
            >
              ✕
            </button>

            <div className="flex items-center gap-3">
              <div className="relative w-16 h-16 rounded-xl border-2 border-[#f7c948] overflow-hidden bg-black/70 shadow-[0_0_12px_rgba(247,201,72,0.5)] shrink-0">
                <ShinobiPortrait id={selectedTemplate.id} size={64} className="w-full h-full object-cover" />
                <div
                  className="absolute top-1 left-1 w-4 h-4 rounded text-[9px] font-black flex items-center justify-center text-white"
                  style={{
                    backgroundColor:
                      FACTION_KANJI_MAP[selectedTemplate.faction]?.bg || '#b71c1c',
                  }}
                >
                  {FACTION_KANJI_MAP[selectedTemplate.faction]?.kanji || '忍'}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-1.5">
                  <div className="font-display font-black text-sm text-[#ffd54f]">
                    {tName(selectedTemplate.id, selectedTemplate.name, lang)}
                  </div>
                  <span className="text-[10px] text-amber-300">5★</span>
                </div>
                <div className="text-[10.5px] text-stone-300">{t(selectedTemplate.role, lang)}</div>
                <div className="text-[9.5px] text-amber-400 font-bold">
                  {t('Faction:', lang)} {tFaction(selectedTemplate.faction, lang)}
                </div>
              </div>
            </div>

            {/* Base Attributes */}
            <div className="grid grid-cols-4 gap-1.5 bg-black/50 border border-[#8c5d30] rounded-xl p-2 text-center text-[10px] font-num">
              <div>
                <div className="text-stone-400 text-[8.5px]">{t('HP', lang)}</div>
                <div className="font-black text-emerald-400">{fmtNum(selectedTemplate.hp)}</div>
              </div>
              <div>
                <div className="text-stone-400 text-[8.5px]">{t('ATK', lang)}</div>
                <div className="font-black text-red-400">{fmtNum(selectedTemplate.atk)}</div>
              </div>
              <div>
                <div className="text-stone-400 text-[8.5px]">{t('DEF', lang)}</div>
                <div className="font-black text-blue-400">{fmtNum(selectedTemplate.def)}</div>
              </div>
              <div>
                <div className="text-stone-400 text-[8.5px]">{t('SPD', lang)}</div>
                <div className="font-black text-purple-400">{selectedTemplate.spd}</div>
              </div>
            </div>

            {/* Main Skill preview */}
            {selectedTemplate.skills?.[0] && (
              <div className="bg-black/40 border border-stone-700 rounded-xl p-2 text-[10px] space-y-0.5">
                <div className="font-bold text-[#f7c948] flex justify-between">
                  <span>{selectedTemplate.skills[0].name}</span>
                  <span className="text-stone-400 text-[9px]">{t(selectedTemplate.skills[0].type, lang)}</span>
                </div>
                <p className="text-stone-300 text-[9.5px] leading-relaxed">
                  {selectedTemplate.skills[0].desc}
                </p>
              </div>
            )}

            {/* Shard Count Progress */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-xs font-num font-black">
                <span className="text-stone-300">{t('Shards Owned:', lang)}</span>
                <span className={selectedCount >= 50 ? 'text-emerald-400' : 'text-amber-400'}>
                  {selectedCount} / 50
                </span>
              </div>
              <div className="w-full h-2.5 bg-black/60 rounded-full border border-stone-700 overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    selectedCount >= 50
                      ? 'bg-gradient-to-r from-emerald-500 to-green-400'
                      : 'bg-gradient-to-r from-amber-600 to-amber-400'
                  }`}
                  style={{ width: `${Math.min(100, (selectedCount / 50) * 100)}%` }}
                />
              </div>
            </div>

            {/* Actions */}
            {selectedCount >= 50 ? (
              <div className="space-y-2 pt-1">
                <button
                  onClick={() => synthesizeNinja(selectedTemplate.id, 50)}
                  disabled={synthesizing}
                  className="w-full min-h-[42px] rounded-xl bg-gradient-to-b from-[#ff962e] to-[#b84a0b] border border-[#ffd86b] font-black text-xs text-white shadow-lg active:scale-95 transition-transform"
                >
                  ⭐ {t('Synthesize', lang)} 5★ {tName(selectedTemplate.id, selectedTemplate.name, lang)} (-50)
                </button>
                {selectedCount >= 100 && (
                  <button
                    onClick={() =>
                      synthesizeNinja(selectedTemplate.id, Math.floor(selectedCount / 50) * 50)
                    }
                    disabled={synthesizing}
                    className="w-full min-h-[36px] rounded-xl bg-gradient-to-b from-[#479bff] to-[#1c58b3] border border-[#7ce8ff] font-extrabold text-[11px] text-white active:scale-95"
                  >
                    ⚡ {t('Quick Synthesize All', lang)} ({Math.floor(selectedCount / 50)}x)
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-2 pt-1 text-center">
                <div className="text-[11px] text-amber-200">
                  {lang === 'uk' ? (
                    <>Потрібно ще <span className="font-bold text-white">{50 - selectedCount}</span> осколків для збирання!</>
                  ) : (
                    <>Need <span className="font-bold text-white">{50 - selectedCount}</span> more shards to assemble!</>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    onClick={() => {
                      setSelectedShardTid(null);
                      onNavigate('kinjutsu');
                    }}
                    className="py-1.5 px-1 rounded-lg bg-black/60 border border-[#f7c948] text-[9.5px] font-bold text-[#ffe799]"
                  >
                    ⛩️ {t('Kinjutsu Recruit', lang).split(' ')[0]}
                  </button>
                  <button
                    onClick={() => {
                      setSelectedShardTid(null);
                      onNavigate('shop');
                    }}
                    className="py-1.5 px-1 rounded-lg bg-black/60 border border-[#f7c948] text-[9.5px] font-bold text-[#ffe799]"
                  >
                    🏪 {t('Soul Shop', lang)}
                  </button>
                  <button
                    onClick={() => {
                      setSelectedShardTid(null);
                      onNavigate('lucky');
                    }}
                    className="py-1.5 px-1 rounded-lg bg-black/60 border border-[#f7c948] text-[9.5px] font-bold text-[#ffe799]"
                  >
                    🎡 {t('Lucky Seeking', lang)}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Dismantlement Modal */}
      {dismantleModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 animate-fade-in">
          <div className="w-full max-w-sm bg-gradient-to-b from-[#2a1b14] to-[#120a08] border-2 border-[#f7c948] rounded-2xl p-4 text-white shadow-2xl relative space-y-3 max-h-[85vh] flex flex-col">
            <button
              onClick={() => setDismantleModalOpen(false)}
              className="absolute top-2.5 right-3 text-stone-400 hover:text-white font-black text-base"
            >
              ✕
            </button>

            <div className="shrink-0 text-center space-y-1">
              <div className="font-display font-black text-sm text-[#ffd54f]">
                ✨ {lang === 'uk' ? 'Розпилення осколків' : 'Shard Dismantlement'}
              </div>
              <p className="text-[10.5px] text-stone-300">
                {t('Dismantle excess shards (>50) into Soul Coins at a rate of 1 shard = 20 Soul Coins', lang)}
              </p>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 border border-[#f7c948] text-xs font-num text-[#f7c948]">
                <span>{t('Current Soul Coins:', lang)}</span>
                <span className="font-black text-white">{fmtNum(state.player.soulCoins)} 👻</span>
              </div>
            </div>

            <div className="shrink-0 p-2.5 rounded-xl bg-amber-950/40 border border-[#f7c948]/60 space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-amber-200">{t('Excess Shards (>50 each):', lang)}</span>
                <span className="font-num font-black text-white">{totalExcess}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-emerald-300">{t('Soul Coins Return:', lang)}</span>
                <span className="font-num font-black text-emerald-400">+{fmtNum(totalExcess * 20)} 👻</span>
              </div>
              <button
                onClick={dismantleExcessShards}
                disabled={totalExcess <= 0}
                className={`w-full py-2 rounded-xl font-black text-xs transition-transform ${
                  totalExcess > 0
                    ? 'bg-gradient-to-b from-[#ff962e] to-[#b84a0b] border border-[#ffd86b] text-white active:scale-95 shadow-md'
                    : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                }`}
              >
                ⚡ {t('Quick Dismantle All Excess', lang)} (+{fmtNum(totalExcess * 20)})
              </button>
            </div>

            <div className="flex-1 overflow-y-auto no-scrollbar space-y-1.5 min-h-[140px] pr-1">
              <div className="text-[10px] font-bold text-stone-400">{t('Shinobi with Excess Shards:', lang)}</div>
              {shardEntries
                .filter((s) => s.count > 50)
                .map(({ id, template, count }) => {
                  const excess = count - 50;
                  return (
                    <div
                      key={id}
                      className="flex items-center justify-between p-2 rounded-xl bg-black/50 border border-stone-700 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg border border-[#f7c948] overflow-hidden bg-black/60 shrink-0">
                          <ShinobiPortrait id={id} size={32} className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <div className="font-bold text-amber-200 text-[11px]">{tName(id, template.name, lang)}</div>
                          <div className="text-[9.5px] text-stone-400 font-num">
                            {lang === 'uk' ? `Всього: ${count} · Надлишок: +${excess}` : `Total: ${count} · Excess: +${excess}`}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10.5px] font-black text-emerald-400 font-num">
                          +{excess * 20} 👻
                        </div>
                      </div>
                    </div>
                  );
                })}
              {shardEntries.filter((s) => s.count > 50).length === 0 && (
                <div className="text-center py-6 text-xs text-stone-400">
                  {t('No heroes with excess shards. All shards are at or below 50.', lang)}
                </div>
              )}
            </div>

            <div className="shrink-0 pt-1">
              <button
                onClick={() => {
                  setDismantleModalOpen(false);
                  onNavigate('shop');
                }}
                className="w-full min-h-[36px] rounded-xl bg-gradient-to-b from-[#479bff] to-[#1c58b3] border border-[#7ce8ff] font-extrabold text-xs text-white"
              >
                🏪 {t('Open Ninja Soul Shop', lang)}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const ShopScreen: React.FC<TownScreensProps> = ({
  state,
  onNavigate,
  onUpdateState,
  onToast,
}) => {
  const lang = state.lang || 'uk';
  const [shopTab, setShopTab] = useState<'dailysale' | 'item' | 'ninja' | 'point' | 'skill' | 'ninsoul'>('dailysale');
  const [pointSub, setPointSub] = useState<'Test' | 'Arena' | 'Guild' | 'Treasure' | 'Rank'>('Test');

  const tabLabels: Record<typeof shopTab, string> = {
    dailysale: t('Daily Sale', lang),
    item: t('Item', lang),
    ninja: t('Ninja', lang),
    point: t('Point', lang),
    skill: 'Навички',
    ninsoul: t('Ninsoul', lang),
  };

  interface ShopEntry {
    n: string;
    icon: React.ReactNode;
    c: number;
    curr: 'gems' | 'soulCoins' | 'pointCoins' | 'skillCoins' | 'wishCoins';
    discount?: string;
    limit?: string;
    tid?: string;
    poolIdx?: number;
    grant?: () => void;
  }

  const SKILL_SHOP_POOL: ShopEntry[] = [
    { n: 'Сувій провокації (Taunt)', icon: <ItemSvgIcon type="scroll" />, c: 2400, curr: 'skillCoins', limit: '0/1', grant: () => onUpdateState((p) => ({ ...p, player: { ...p.player, scrolls: p.player.scrolls + 2 }, workshopPower: p.workshopPower + 18000 })) },
    { n: 'Сувій крит-переслідування', icon: <ItemSvgIcon type="scroll" />, c: 2400, curr: 'skillCoins', limit: '0/1', grant: () => onUpdateState((p) => ({ ...p, player: { ...p.player, scrolls: p.player.scrolls + 2 }, workshopPower: p.workshopPower + 18000 })) },
    { n: 'Сувій люті (Rampage)', icon: <ItemSvgIcon type="kinjutsu" />, c: 2640, curr: 'skillCoins', limit: '0/1', grant: () => onUpdateState((p) => ({ ...p, player: { ...p.player, kinjutsuScrolls: p.player.kinjutsuScrolls + 1, scrolls: p.player.scrolls + 2 }, workshopPower: p.workshopPower + 21000 })) },
    { n: 'Сувій флуктуації', icon: <ItemSvgIcon type="scroll" />, c: 2640, curr: 'skillCoins', limit: '0/1', grant: () => onUpdateState((p) => ({ ...p, player: { ...p.player, scrolls: p.player.scrolls + 3 }, workshopPower: p.workshopPower + 21000 })) },
    { n: 'Сувій магічного комбо', icon: <ItemSvgIcon type="kinjutsu" />, c: 2880, curr: 'skillCoins', limit: '0/1', grant: () => onUpdateState((p) => ({ ...p, player: { ...p.player, kinjutsuScrolls: p.player.kinjutsuScrolls + 1, skillEssence: (p.player.skillEssence ?? 0) + 400 }, workshopPower: p.workshopPower + 24000 })) },
    { n: 'Сувій спокою (Serenity)', icon: <ItemSvgIcon type="scroll" />, c: 2400, curr: 'skillCoins', limit: '0/1', grant: () => onUpdateState((p) => ({ ...p, player: { ...p.player, scrolls: p.player.scrolls + 2, skillEssence: (p.player.skillEssence ?? 0) + 300 }, workshopPower: p.workshopPower + 18000 })) },
    { n: 'Сувій тіньового прориву', icon: <ItemSvgIcon type="kinjutsu" />, c: 3000, curr: 'skillCoins', limit: '0/1', grant: () => onUpdateState((p) => ({ ...p, player: { ...p.player, scrolls: p.player.scrolls + 4, skillEssence: (p.player.skillEssence ?? 0) + 500 }, workshopPower: p.workshopPower + 25000 })) },
    { n: 'Сувій очищення чакри', icon: <ItemSvgIcon type="scroll" />, c: 2200, curr: 'skillCoins', limit: '0/1', grant: () => onUpdateState((p) => ({ ...p, player: { ...p.player, scrolls: p.player.scrolls + 2, skillEssence: (p.player.skillEssence ?? 0) + 250 }, workshopPower: p.workshopPower + 16000 })) },
    { n: 'Сувій відбиття шкоди', icon: <ItemSvgIcon type="scroll" />, c: 2500, curr: 'skillCoins', limit: '0/1', grant: () => onUpdateState((p) => ({ ...p, player: { ...p.player, scrolls: p.player.scrolls + 2, skillEssence: (p.player.skillEssence ?? 0) + 350 }, workshopPower: p.workshopPower + 19500 })) },
    { n: 'Сувій прискорення', icon: <ItemSvgIcon type="kinjutsu" />, c: 2800, curr: 'skillCoins', limit: '0/1', grant: () => onUpdateState((p) => ({ ...p, player: { ...p.player, kinjutsuScrolls: p.player.kinjutsuScrolls + 1, scrolls: p.player.scrolls + 2 }, workshopPower: p.workshopPower + 22000 })) },
    { n: 'Сувій регенерації', icon: <ItemSvgIcon type="scroll" />, c: 2350, curr: 'skillCoins', limit: '0/1', grant: () => onUpdateState((p) => ({ ...p, player: { ...p.player, scrolls: p.player.scrolls + 3 }, workshopPower: p.workshopPower + 18500 })) },
    { n: 'Сувій абсолютної печатки', icon: <ItemSvgIcon type="kinjutsu" />, c: 3200, curr: 'skillCoins', limit: '0/1', grant: () => onUpdateState((p) => ({ ...p, player: { ...p.player, scrolls: p.player.scrolls + 5, skillEssence: (p.player.skillEssence ?? 0) + 600 }, workshopPower: p.workshopPower + 28000 })) },
  ];

  const skillRotation = state.skillShopRotation ?? 0;
  const skillBought = state.skillShopBought ?? [];
  const freeRefreshLeft = state.skillShopFreeRefresh ?? 3;
  const paidRefreshUsed = state.skillShopPaidRefresh ?? 0;

  const rotatedSkillSlots: ShopEntry[] = Array.from({ length: 6 }, (_, i) => {
    const idx = (skillRotation * 6 + i) % SKILL_SHOP_POOL.length;
    return { ...SKILL_SHOP_POOL[idx], poolIdx: i };
  });

  const pointSubCatalog: Record<typeof pointSub, ShopEntry[]> = {
    Test: [
      { n: 'Scroll Manual', icon: <ItemSvgIcon type="scroll" />, c: 2500, curr: 'pointCoins', limit: 'Weekly 0/5', grant: () => onUpdateState((p) => ({ ...p, player: { ...p.player, scrolls: p.player.scrolls + 5 } })) },
      { n: 'Summons Soul Orb x10', icon: <span className="text-2xl">🔮</span>, c: 70, curr: 'pointCoins', limit: 'Weekly 50/50', grant: () => onUpdateState((p) => ({ ...p, player: { ...p.player, summonOrbs: p.player.summonOrbs + 10 } })) },
      { n: 'Tailed Beast Skill Pill', icon: <ItemSvgIcon type="pill" />, c: 1200, curr: 'pointCoins', limit: 'Weekly 0/1', grant: () => onUpdateState((p) => ({ ...p, player: { ...p.player, pills: p.player.pills + 100 } })) },
      { n: 'T.B. Ascension Pill', icon: <ItemSvgIcon type="pill" />, c: 180, curr: 'pointCoins', limit: 'Daily 0/5', grant: () => onUpdateState((p) => ({ ...p, player: { ...p.player, pills: p.player.pills + 50 } })) },
      { n: 'Naruto Shard x50', icon: <ShinobiPortrait id="naruto" size={32} />, c: 43200, curr: 'pointCoins', tid: 'naruto' },
      { n: 'Uchiha Madara Shard x50', icon: <ShinobiPortrait id="madara" size={32} />, c: 52800, curr: 'pointCoins', tid: 'madara' },
    ],
    Arena: [
      { n: '5-Star Kage Shard', icon: <ShinobiPortrait id="minato" size={32} />, c: 960, curr: 'pointCoins', grant: () => onUpdateState((p) => ({ ...p, bag: p.bag.map((b) => (b.id === 'shard_5' ? { ...b, qty: b.qty + 10 } : b)) })) },
      { n: '5-Star Awakened Shard', icon: <ShinobiPortrait id="pain" size={32} />, c: 960, curr: 'pointCoins', grant: () => onUpdateState((p) => ({ ...p, bag: p.bag.map((b) => (b.id === 'shard_5' ? { ...b, qty: b.qty + 10 } : b)) })) },
      { n: 'Kinjutsu Ninja Scroll', icon: <ItemSvgIcon type="kinjutsu" />, c: 1920, curr: 'pointCoins', grant: () => onUpdateState((p) => ({ ...p, player: { ...p.player, kinjutsuScrolls: p.player.kinjutsuScrolls + 1 } })) },
      { n: 'Resurrection', icon: <ItemSvgIcon type="pill" />, c: 960, curr: 'pointCoins', grant: () => onUpdateState((p) => ({ ...p, player: { ...p.player, reincarnationScrolls: p.player.reincarnationScrolls + 1 } })) },
    ],
    Guild: [
      { n: 'Temari Shard x50', icon: <ShinobiPortrait id="temari" size={32} />, c: 14400, curr: 'pointCoins', tid: 'temari' },
      { n: 'Kankuro Shard x50', icon: <ShinobiPortrait id="kankuro" size={32} />, c: 14400, curr: 'pointCoins', tid: 'kankuro' },
      { n: 'Suigetsu Shard x50', icon: <ShinobiPortrait id="suigetsu" size={32} />, c: 14400, curr: 'pointCoins', tid: 'suigetsu' },
      { n: '3-Star Kage Blade', icon: <ItemSvgIcon type="kunai" />, c: 19200, curr: 'pointCoins', grant: () => onUpdateState((p) => ({ ...p, workshopPower: p.workshopPower + 22000 })) },
    ],
    Treasure: [
      { n: 'Kakashi Shard x50', icon: <ShinobiPortrait id="kakashi" size={32} />, c: 15360, curr: 'pointCoins', tid: 'kakashi' },
      { n: '3-Star Jonin Jacket', icon: <span className="text-2xl">🦺</span>, c: 3000, curr: 'pointCoins', grant: () => onUpdateState((p) => ({ ...p, workshopPower: p.workshopPower + 8000 })) },
      { n: '1-Star Jonin Mask', icon: <span className="text-2xl">🎭</span>, c: 1032, curr: 'pointCoins', grant: () => onUpdateState((p) => ({ ...p, workshopPower: p.workshopPower + 4500 })) },
      { n: '2-Star Jonin Blade', icon: <ItemSvgIcon type="kunai" />, c: 1752, curr: 'pointCoins', grant: () => onUpdateState((p) => ({ ...p, workshopPower: p.workshopPower + 6500 })) },
    ],
    Rank: [
      { n: 'Sai Shard x50', icon: <ShinobiPortrait id="sai" size={32} />, c: 38400, curr: 'pointCoins', tid: 'sai' },
      { n: 'Yamato Shard x50', icon: <ShinobiPortrait id="yamato" size={32} />, c: 38400, curr: 'pointCoins', tid: 'yamato' },
      { n: 'Kimimaro Shard x50', icon: <ShinobiPortrait id="kimimaro" size={32} />, c: 36000, curr: 'pointCoins', tid: 'kimimaro' },
      { n: 'Senju Tobirama Shard x50', icon: <ShinobiPortrait id="tobirama" size={32} />, c: 38400, curr: 'pointCoins', tid: 'tobirama' },
    ],
  };

  const catalog: Record<typeof shopTab, ShopEntry[]> = {
    dailysale: [
      { n: 'Starter Copper Pouch (300K)', icon: <ItemSvgIcon type="scroll" />, c: 50, curr: 'gems', discount: '90% OFF', limit: 'Daily 0/3', grant: () => onUpdateState((p) => ({ ...p, player: { ...p.player, gold: p.player.gold + 300000 } })) },
      { n: 'Adv. Recruit Bundle x5', icon: <ItemSvgIcon type="scroll" />, c: 120, curr: 'gems', discount: '75% OFF', limit: 'Daily 0/2', grant: () => onUpdateState((p) => ({ ...p, player: { ...p.player, scrolls: p.player.scrolls + 5 } })) },
      { n: 'Ascension Pill Box x250', icon: <ItemSvgIcon type="pill" />, c: 90, curr: 'gems', discount: '80% OFF', limit: 'Daily 0/3', grant: () => onUpdateState((p) => ({ ...p, player: { ...p.player, pills: p.player.pills + 250 } })) },
      { n: '5★ Ninja Shard x50', icon: <span className="text-2xl">🧩</span>, c: 220, curr: 'gems', discount: '65% OFF', limit: 'Daily 0/1', grant: () => onUpdateState((p) => ({ ...p, bag: p.bag.map((b) => (b.id === 'shard_5' ? { ...b, qty: b.qty + 50 } : b)) })) },
      { n: 'Summons Soul Orb x20', icon: <span className="text-2xl">🔮</span>, c: 110, curr: 'gems', discount: '70% OFF', limit: 'Daily 0/2', grant: () => onUpdateState((p) => ({ ...p, player: { ...p.player, summonOrbs: p.player.summonOrbs + 20 } })) },
      { n: 'Kinjutsu Scroll x2', icon: <ItemSvgIcon type="kinjutsu" />, c: 260, curr: 'gems', discount: '80% OFF', limit: 'Daily 0/1', grant: () => onUpdateState((p) => ({ ...p, player: { ...p.player, kinjutsuScrolls: p.player.kinjutsuScrolls + 2 } })) },
    ],
    item: [
      { n: 'Accessory Point x10', icon: <ItemSvgIcon type="kunai" />, c: 248, curr: 'gems', discount: '70%', limit: 'Daily 0/10', grant: () => onUpdateState((p) => ({ ...p, workshopPower: p.workshopPower + 8000 })) },
      { n: 'Arena Plate x10', icon: <ItemSvgIcon type="shuriken" />, c: 14, curr: 'gems', discount: '70%', limit: 'Daily 0/5', grant: () => onUpdateState((p) => ({ ...p, player: { ...p.player, pointCoins: p.player.pointCoins + 500 } })) },
      { n: '5-Star Shard x10', icon: <span className="text-2xl">🧩</span>, c: 30, curr: 'gems', discount: '60%', limit: 'Daily 0/5', grant: () => onUpdateState((p) => ({ ...p, bag: p.bag.map((b) => (b.id === 'shard_5' ? { ...b, qty: b.qty + 10 } : b)) })) },
      { n: 'Kinjutsu Conversion Point x20', icon: <ItemSvgIcon type="pill" />, c: 135, curr: 'gems', discount: '80%', limit: 'Daily 0/10', grant: () => onUpdateState((p) => ({ ...p, player: { ...p.player, kinjutsuPts: p.player.kinjutsuPts + 50 } })) },
      { n: 'Ascension Pill x20', icon: <ItemSvgIcon type="pill" />, c: 20, curr: 'gems', discount: '60%', limit: 'Daily 0/5', grant: () => onUpdateState((p) => ({ ...p, player: { ...p.player, pills: p.player.pills + 20 } })) },
      { n: 'Advanced Ninja Scroll', icon: <ItemSvgIcon type="scroll" />, c: 24, curr: 'gems', discount: '60%', limit: 'Daily 0/5', grant: () => onUpdateState((p) => ({ ...p, player: { ...p.player, scrolls: p.player.scrolls + 1 } })) },
      { n: 'Kinjutsu Ninja Scroll', icon: <ItemSvgIcon type="kinjutsu" />, c: 288, curr: 'gems', discount: '80%', limit: 'Daily 0/1', grant: () => onUpdateState((p) => ({ ...p, player: { ...p.player, kinjutsuScrolls: p.player.kinjutsuScrolls + 1 } })) },
      { n: 'Magatama Essence x1000', icon: <ItemSvgIcon type="magatama" />, c: 768, curr: 'gems', discount: '60%', limit: 'Daily 0/10', grant: () => onUpdateState((p) => ({ ...p, workshopPower: p.workshopPower + 22000 })) },
      { n: 'Adv. Treasure Seeking Coupon', icon: <span className="text-2xl">🎟️</span>, c: 576, curr: 'gems', discount: '60%', limit: 'Weekly 0/5', grant: () => onUpdateState((p) => ({ ...p, player: { ...p.player, wishCoins: p.player.wishCoins + 5 } })) },
      { n: 'Rollback Pill', icon: <ItemSvgIcon type="pill" />, c: 80, curr: 'gems', discount: '60%', limit: 'Weekly 0/25', grant: () => onUpdateState((p) => ({ ...p, player: { ...p.player, reincarnationScrolls: p.player.reincarnationScrolls + 2 } })) },
    ],
    ninja: [
      { n: 'Jiraiya [Sage] Shard', icon: <ShinobiPortrait id="jiraiya" size={32} />, c: 6000, curr: 'soulCoins', tid: 'jiraiya' },
      { n: 'Uchiha Madara Shard', icon: <ShinobiPortrait id="madara" size={32} />, c: 6000, curr: 'soulCoins', tid: 'madara' },
      { n: 'Kakuzu Shard', icon: <ShinobiPortrait id="kakuzu" size={32} />, c: 4000, curr: 'soulCoins', tid: 'kakuzu' },
      { n: 'Suigetsu Shard', icon: <ShinobiPortrait id="suigetsu" size={32} />, c: 4000, curr: 'soulCoins', tid: 'suigetsu' },
      { n: 'Kankuro Shard', icon: <ShinobiPortrait id="kankuro" size={32} />, c: 4000, curr: 'soulCoins', tid: 'kankuro' },
      { n: 'Guy Shard', icon: <ShinobiPortrait id="guy" size={32} />, c: 5000, curr: 'soulCoins', tid: 'guy' },
      { n: 'Yamato Shard', icon: <ShinobiPortrait id="yamato" size={32} />, c: 5000, curr: 'soulCoins', tid: 'yamato' },
      { n: 'Naruto Shard', icon: <ShinobiPortrait id="naruto" size={32} />, c: 5000, curr: 'soulCoins', tid: 'naruto' },
      { n: 'Zabuza Shard', icon: <ShinobiPortrait id="zabuza" size={32} />, c: 2000, curr: 'soulCoins', tid: 'zabuza' },
      { n: 'Tenten Shard', icon: <ShinobiPortrait id="tenten" size={32} />, c: 2000, curr: 'soulCoins', tid: 'tenten' },
    ],
    point: pointSubCatalog[pointSub],
    skill: rotatedSkillSlots,
    ninsoul: [
      { n: '5-Star Excellent Ninja Shard', icon: <span className="text-2xl">🧩</span>, c: 60, curr: 'wishCoins', grant: () => onUpdateState((p) => ({ ...p, bag: p.bag.map((b) => (b.id === 'shard_5' ? { ...b, qty: b.qty + 50 } : b)) })) },
      { n: 'Uchiha Madara Shard', icon: <ShinobiPortrait id="madara" size={32} />, c: 60, curr: 'wishCoins', tid: 'madara' },
      { n: 'Karin Shard', icon: <ShinobiPortrait id="karin" size={32} />, c: 50, curr: 'wishCoins', tid: 'karin' },
      { n: 'Konan Shard', icon: <ShinobiPortrait id="konan" size={32} />, c: 50, curr: 'wishCoins', tid: 'konan' },
      { n: 'Guy Shard', icon: <ShinobiPortrait id="guy" size={32} />, c: 40, curr: 'wishCoins', tid: 'guy' },
      { n: 'Naruto Shard', icon: <ShinobiPortrait id="naruto" size={32} />, c: 50, curr: 'wishCoins', tid: 'naruto' },
    ],
  };

  const currLabel: Record<ShopEntry['curr'], string> = {
    gems: '💎',
    soulCoins: '👻',
    pointCoins: '🏅',
    skillCoins: '📜',
    wishCoins: '🪙',
  };

  const buyEntry = (entry: ShopEntry) => {
    if (shopTab === 'skill' && typeof entry.poolIdx === 'number' && skillBought.includes(entry.poolIdx)) {
      return onToast('Цей сувій вже вивчено! Оновіть магазин.');
    }
    if (state.player[entry.curr] < entry.c) {
      return onToast(
        lang === 'uk'
          ? 'Недостатньо валюти! Фарміть на етапах, у завданнях або Адмін S1.'
          : 'Not enough currency! Farm in Stage, Daily Quests, or Admin S1.'
      );
    }
    sfx.coin();
    onUpdateState((prev) => {
      const nextPlayer = { ...prev.player, [entry.curr]: prev.player[entry.curr] - entry.c };
      let nextNinjas = prev.ninjas;
      let nextUid = prev.nextUid;
      if (entry.tid) {
        nextNinjas = [...prev.ninjas, { uid: nextUid++, tid: entry.tid, level: 1, stars: 5, adv: 1 }];
      }
      const nextBought =
        shopTab === 'skill' && typeof entry.poolIdx === 'number'
          ? [...new Set([...(prev.skillShopBought || []), entry.poolIdx])]
          : prev.skillShopBought;
      return { ...prev, player: nextPlayer, ninjas: nextNinjas, nextUid, skillShopBought: nextBought };
    });
    if (entry.grant) entry.grant();
    onToast(shopTab === 'skill' ? `Вивчено: ${entry.n}!` : lang === 'uk' ? `Придбано: ${t(entry.n, lang)}!` : `Purchased: ${entry.n}!`);
  };

  const handleFreeRefresh = () => {
    if (shopTab !== 'skill') {
      sfx.tap();
      return onToast(lang === 'uk' ? 'Товари магазину оновлено!' : 'Shop stock refreshed!');
    }
    if (freeRefreshLeft <= 0) {
      return onToast('Безкоштовні оновлення вичерпано (0/3). Скористайтесь платним!');
    }
    sfx.coin();
    onUpdateState((prev) => ({
      ...prev,
      skillShopBought: [],
      skillShopFreeRefresh: Math.max(0, (prev.skillShopFreeRefresh ?? 3) - 1),
      skillShopRotation: (prev.skillShopRotation ?? 0) + 1,
    }));
    onToast(`Асортимент оновлено безкоштовно! (${freeRefreshLeft - 1}/3)`);
  };

  const handlePaidRefresh = () => {
    if (paidRefreshUsed >= 20) {
      return onToast('Досягнуто ліміт платних оновлень на сьогодні (20/20)!');
    }
    if (state.player.gems < 50) {
      return onToast('Потрібно 50 💎 для платного оновлення!');
    }
    sfx.coin();
    onUpdateState((prev) => ({
      ...prev,
      player: { ...prev.player, gems: prev.player.gems - 50 },
      skillShopBought: [],
      skillShopPaidRefresh: (prev.skillShopPaidRefresh ?? 0) + 1,
      skillShopRotation: (prev.skillShopRotation ?? 0) + 1,
    }));
    onToast(`Магазин навичок оновлено! (${paidRefreshUsed + 1}/20)`);
  };

  return (
    <div className="flex flex-col h-full bg-[#f3e4c6] text-[#2b190d]">
      <div className="flex items-center bg-[#231814] border-b-2 border-[#8c5d30] overflow-x-auto no-scrollbar shrink-0">
        {(['dailysale', 'item', 'ninja', 'point', 'skill', 'ninsoul'] as const).map((tb) => (
          <button
            key={tb}
            onClick={() => {
              sfx.tap();
              setShopTab(tb);
            }}
            className={`flex-1 min-w-[58px] min-h-[40px] px-1.5 text-[10px] font-extrabold border-b-3 whitespace-nowrap ${
              shopTab === tb
                ? 'text-[#f7c948] bg-[#f7c948]/15 border-[#f7c948]'
                : 'text-[#c2b092] border-transparent'
            }`}
          >
            {tabLabels[tb]}
          </button>
        ))}
        <button
          onClick={() => onNavigate('konoha')}
          className="mr-1.5 my-1 px-2.5 py-1.5 rounded-lg bg-red-700 border border-[#ffd86b] text-white text-[10px] font-extrabold shrink-0"
        >
          {t('Back', lang)}
        </button>
      </div>

      {shopTab === 'point' && (
        <div className="flex justify-around p-1.5 bg-[#2c2019] border-b border-[#59412b] shrink-0 overflow-x-auto no-scrollbar gap-1">
          {(['Test', 'Arena', 'Guild', 'Treasure', 'Rank'] as const).map((p) => (
            <button
              key={p}
              onClick={() => {
                sfx.tap();
                setPointSub(p);
              }}
              className={`px-2 py-1 rounded-full border text-[10px] font-extrabold whitespace-nowrap ${
                pointSub === p ? 'border-[#f7c948] bg-[#5a3818] text-[#f7c948]' : 'border-[#785937] bg-[#1a120e] text-white'
              }`}
            >
              {t(p, lang)}
            </button>
          ))}
        </div>
      )}

      {shopTab === 'skill' && (
        <div className="mx-2.5 mt-2 bg-[#231814] border border-[#8c5d30] rounded-xl px-2.5 py-1.5 flex items-center justify-between gap-2 text-white shrink-0">
          <div className="text-[10px] font-game font-bold text-[#ffe26a]">
            Магазин сувоїв (6 слотів)
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[9.5px] font-num bg-black/50 border border-[#785937] px-1.5 py-0.5 rounded text-amber-200">
              Оновл.: {paidRefreshUsed}/20
            </span>
            <button
              onClick={handlePaidRefresh}
              className="px-2 py-0.5 rounded bg-gradient-to-b from-[#ff962e] to-[#b84a0b] border border-[#ffd86b] text-[9.5px] font-extrabold font-num active:scale-95"
            >
              50 💎
            </button>
          </div>
        </div>
      )}

      {shopTab === 'dailysale' && (
        <div className="mx-2.5 mt-2.5 bg-gradient-to-r from-[#5c1914] to-[#230b09] text-white border-2 border-[#f7c948] rounded-xl p-2.5 flex items-center justify-between gap-2 shrink-0">
          <div>
            <div className="font-display font-black text-xs text-[#ffd966]">
              {t('🎁 Free Daily Ninja Upgrade Pack', lang)}
            </div>
            <div className="text-[10px] text-amber-100/90">
              {t('+120K Copper · +150 Pills · +2 Adv. Scrolls', lang)}
            </div>
          </div>
          <button
            onClick={() => {
              if (state.dailySaleClaimed)
                return onToast(lang === 'uk' ? 'Щоденний подарунок вже отримано!' : 'Daily free pack already claimed!');
              sfx.ultimate();
              onUpdateState((p) => ({
                ...p,
                dailySaleClaimed: true,
                dailyActivity: Math.min(100, p.dailyActivity + 15),
                player: {
                  ...p.player,
                  gold: p.player.gold + 120000,
                  pills: p.player.pills + 150,
                  scrolls: p.player.scrolls + 2,
                },
              }));
              onToast(lang === 'uk' ? 'Забрано щоденний набір (+120K Міді, +150 Пігулок, +2 Сувої)!' : 'Claimed Free Daily Pack! (+120K Copper, +150 Pills, +2 Scrolls)');
            }}
            className={`px-3 py-1.5 rounded-lg border border-[#ffd86b] text-[10.5px] font-extrabold shrink-0 ${
              state.dailySaleClaimed
                ? 'bg-emerald-800 text-emerald-100'
                : 'bg-gradient-to-b from-[#48c958] to-[#247d2f] text-white active:scale-95'
            }`}
          >
            {state.dailySaleClaimed ? t('✓ Claimed', lang) : t('Claim Free', lang)}
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2 p-2.5 overflow-y-auto flex-1 content-start">
        {catalog[shopTab].map((it, idx) => {
          const isBoughtSkill =
            shopTab === 'skill' && typeof it.poolIdx === 'number' && skillBought.includes(it.poolIdx);
          return (
            <div
              key={idx}
              className={`relative bg-[#fff9ec] border-2 rounded-xl p-2.5 flex flex-col justify-between gap-2 ${
                isBoughtSkill ? 'border-emerald-700/70 opacity-85' : 'border-[#b58442]'
              }`}
            >
              {it.discount && (
                <span className="absolute -top-1.5 -left-1 bg-red-700 text-white text-[8.5px] font-black px-1.5 py-0.5 rounded">
                  {it.discount}
                </span>
              )}
              {isBoughtSkill && (
                <span className="absolute top-1.5 right-1.5 bg-emerald-700 border border-emerald-200 text-white text-[9px] font-game font-black px-1.5 py-0.5 rounded shadow">
                  Вивчено
                </span>
              )}
              <div className="flex items-center gap-2">
                <div className="shrink-0 rounded-lg overflow-hidden">{it.icon}</div>
                <div className="min-w-0">
                  <div className="text-[10.5px] font-extrabold leading-tight line-clamp-2">
                    {shopTab === 'skill' ? it.n : t(it.n, lang)}
                  </div>
                  {it.limit && (
                    <div className="text-[8.5px] text-amber-800 font-num font-bold">
                      {shopTab === 'skill'
                        ? `Ліміт: ${isBoughtSkill ? '1/1' : '0/1'}`
                        : t(it.limit, lang)}
                    </div>
                  )}
                </div>
              </div>
              <button
                onClick={() => buyEntry(it)}
                disabled={isBoughtSkill}
                className={`w-full min-h-[34px] rounded-lg border text-[10.5px] font-extrabold font-num ${
                  isBoughtSkill
                    ? 'bg-stone-600 border-stone-400 text-stone-200 cursor-not-allowed'
                    : 'bg-gradient-to-b from-[#ff962e] to-[#b84a0b] border-[#ffd86b] text-white active:scale-95'
                }`}
              >
                {isBoughtSkill
                  ? 'Вивчено ✓'
                  : `${shopTab === 'skill' ? 'Купити' : t('Buy', lang)} (${fmtNum(it.c)} ${currLabel[it.curr]})`}
              </button>
            </div>
          );
        })}
      </div>

      <div className="px-3 py-2 bg-[#231814] border-t border-[#8c5d30] flex items-center justify-between text-xs text-white font-num shrink-0">
        <span>
          {shopTab === 'dailysale' && `💎 ${state.player.gems} · 🪙 ${fmtNum(state.player.gold)}`}
          {shopTab === 'item' && `💎 ${state.player.gems}`}
          {shopTab === 'ninja' && `👻 ${state.player.soulCoins}`}
          {shopTab === 'point' && `🏅 ${state.player.pointCoins}`}
          {shopTab === 'skill' && `📜 ${fmtNum(state.player.skillCoins)} · ✨ ${fmtNum(state.player.skillEssence ?? 0)}`}
          {shopTab === 'ninsoul' && `🪙 ${state.player.wishCoins}`}
        </span>
        <button
          onClick={handleFreeRefresh}
          className="px-3 py-1 rounded-lg bg-gradient-to-b from-[#479bff] to-[#1c58b3] border border-[#ffd86b] text-[10.5px] font-extrabold active:scale-95"
        >
          {shopTab === 'skill'
            ? `Безкоштовне оновлення (${freeRefreshLeft}/3)`
            : t('Free Refresh', lang)}
        </button>
      </div>
    </div>
  );
};

export const RecruitScreen: React.FC<TownScreensProps> = ({
  state,
  onNavigate,
  onUpdateState,
  onToast,
  onOpenModal,
}) => {
  const lang = state.lang || 'uk';
  const [banner, setBanner] = useState<'advanced' | 'friendly' | 'basic'>('advanced');
  const [skipAnim, setSkipAnim] = useState(false);

  const bannerConfig = {
    advanced: {
      title: t('Advanced Recruit', lang),
      heroId: 'pain',
      subtitle: t('Guaranteed 5-star Ninja within 10 recruitments', lang),
      currencyLabel: `📜 ${t('Scrolls', lang)}`,
      currencyCount: state.player.scrolls,
    },
    friendly: {
      title: t('Friendly Recruit', lang),
      heroId: 'sasuke',
      subtitle: t('Use Friend Hearts to summon 2-5★ Shinobi allies', lang),
      currencyLabel: lang === 'uk' ? '❤️ Серця' : '❤️ Hearts',
      currencyCount: state.player.friendHearts,
    },
    basic: {
      title: t('Basic Recruit', lang),
      heroId: 'naruto',
      subtitle: t('Classic village recruitment (1-5★)', lang),
      currencyLabel: lang === 'uk' ? '🗒️ Баз. сувої' : '🗒️ Basic Scrolls',
      currencyCount: state.player.basicScrolls,
    },
  }[banner];

  const doRecruit = (times: number) => {
    const cost = banner === 'friendly' ? times * 100 : times;
    if (banner === 'advanced' && state.player.scrolls < cost)
      return onToast(lang === 'uk' ? 'Потрібні елітні сувої!' : 'Need Advanced Scrolls!');
    if (banner === 'friendly' && state.player.friendHearts < cost)
      return onToast(lang === 'uk' ? 'Потрібні дружні серця!' : 'Need Friend Hearts!');
    if (banner === 'basic' && state.player.basicScrolls < cost)
      return onToast(lang === 'uk' ? 'Потрібні базові сувої!' : 'Need Basic Scrolls!');

    sfx.ultimate();
    const pulled: NinjaTemplate[] = [];
    for (let i = 0; i < times; i++) {
      pulled.push(TEMPLATES[Math.floor(Math.random() * TEMPLATES.length)]);
    }
    onUpdateState((prev) => {
      let uid = prev.nextUid;
      const added = pulled.map((p) => ({
        uid: uid++,
        tid: p.id,
        level: 1,
        stars: banner === 'basic' ? 4 : 5,
        adv: 1,
      }));
      return {
        ...prev,
        player: {
          ...prev.player,
          scrolls: banner === 'advanced' ? prev.player.scrolls - cost : prev.player.scrolls,
          friendHearts: banner === 'friendly' ? prev.player.friendHearts - cost : prev.player.friendHearts,
          basicScrolls: banner === 'basic' ? prev.player.basicScrolls - cost : prev.player.basicScrolls,
          pity: banner === 'advanced' ? (prev.player.pity + times * 10) % 1000 : prev.player.pity,
        },
        ninjas: [...prev.ninjas, ...added],
        nextUid: uid,
      };
    });

    if (skipAnim) {
      onToast(
        `${lang === 'uk' ? 'Призвано' : 'Recruited'} x${times}: ${pulled.map((p) => tName(p.id, p.name, lang)).slice(0, 2).join(', ')}...`
      );
    } else {
      onOpenModal(
        `🎉 ${bannerConfig.title} x${times}`,
        <div className="grid grid-cols-5 gap-1.5">
          {pulled.map((p, i) => (
            <div
              key={i}
              className="bg-[#2b1e16] text-white border border-[#f7c948] rounded-lg p-1 text-center"
            >
              <div className="mx-auto w-10 h-10 rounded overflow-hidden">
                <ShinobiPortrait id={p.id} size={40} />
              </div>
              <div className="text-[8px] font-bold truncate mt-0.5">{tName(p.id, p.name, lang)}</div>
            </div>
          ))}
        </div>
      );
    }
  };

  return (
    <div className="relative flex-1 bg-[radial-gradient(circle_at_50%_35%,#5c1914_0%,#140808_100%)] p-3 flex flex-col justify-between text-center text-white overflow-hidden">
      <img
        src={ALTAR_BG_URL}
        alt="Shinobi Summon Sanctuary"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-35 select-none"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/60 via-black/35 to-black/75" />
      <div className="relative z-10 flex justify-between items-center text-xs font-num">
        <span>{bannerConfig.currencyLabel}: <b>{bannerConfig.currencyCount}</b></span>
        <span className="px-2 py-0.5 rounded-full bg-black/60 border border-[#f7c948] text-[#f7c948]">
          🔮 {state.player.pity}/1000
        </span>
      </div>

      <div className="relative z-10 space-y-2">
        <div className="inline-block rounded-2xl overflow-hidden border-2 border-[#f7c948] shadow-xl">
          <ShinobiPortrait id={bannerConfig.heroId} size={92} />
        </div>
        <h3 className="font-display font-black text-lg text-[#f7c948]">{bannerConfig.title}</h3>
        <p className="text-xs text-amber-100/85">{bannerConfig.subtitle}</p>
        <label className="inline-flex items-center gap-1.5 text-[11px] text-amber-200 cursor-pointer">
          <input
            type="checkbox"
            checked={skipAnim}
            onChange={(e) => setSkipAnim(e.target.checked)}
            className="accent-[#f7c948]"
          />
          {t('Skip animation', lang)}
        </label>
      </div>

      <div className="relative z-10 space-y-2">
        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={() => doRecruit(1)}
            className="min-h-[44px] rounded-xl bg-gradient-to-b from-[#48c958] to-[#247d2f] border border-[#ffd86b] font-extrabold text-sm active:scale-95"
          >
            {t('Recruit x1', lang)}
          </button>
          <button
            onClick={() => doRecruit(10)}
            className="min-h-[44px] rounded-xl bg-gradient-to-b from-[#ff962e] to-[#b84a0b] border border-[#ffd86b] font-extrabold text-sm active:scale-95"
          >
            {t('Recruit x10', lang)}
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {([
            ['advanced', t('Advanced Recruit', lang)],
            ['friendly', t('Friendly Recruit', lang)],
            ['basic', t('Basic Recruit', lang)],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              onClick={() => {
                sfx.tap();
                setBanner(key);
              }}
              className={`py-2 px-1 rounded-lg border text-[10px] font-extrabold ${
                banner === key
                  ? 'bg-[#5a3818] border-[#f7c948] text-[#f7c948]'
                  : 'bg-black/60 border-stone-600 text-stone-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          onClick={() => onNavigate('konoha')}
          className="w-full min-h-[38px] rounded-xl bg-gradient-to-b from-[#e03e36] to-[#8c1711] border border-[#ffd86b] font-extrabold text-xs"
        >
          {t('Back to Konoha', lang)}
        </button>
      </div>
    </div>
  );
};

export const KinjutsuScreen: React.FC<TownScreensProps> = ({
  state,
  onNavigate,
  onUpdateState,
  onToast,
  onOpenModal,
}) => {
  const lang = state.lang || 'uk';
  const [modeTab, setModeTab] = useState<'recruit' | 'conversion'>('recruit');
  const [faction, setFaction] = useState('Kage & Awakened');

  const doKinjutsu = (times: number) => {
    if (state.player.kinjutsuScrolls < times)
      return onToast(lang === 'uk' ? 'Потрібні сувої кіндзюцу!' : 'Need Kinjutsu Scrolls!');
    sfx.ultimate();
    const pool = TEMPLATES.filter((t) => {
      if (faction === 'Shippu') return t.faction === 'Shippu';
      if (faction === 'Rogue') return t.faction === 'Rogue';
      if (faction === 'Union') return t.faction === 'Union';
      return t.faction === 'Kage' || t.faction === 'Awakened' || t.faction === 'Super';
    });
    const pick = pool[Math.floor(Math.random() * pool.length)] || TEMPLATES[0];
    onUpdateState((prev) => ({
      ...prev,
      player: {
        ...prev.player,
        kinjutsuScrolls: prev.player.kinjutsuScrolls - times,
        kinjutsuPts: prev.player.kinjutsuPts + times * 15,
      },
      ninjas: [...prev.ninjas, { uid: prev.nextUid, tid: pick.id, level: 1, stars: 5, adv: 1 }],
      nextUid: prev.nextUid + 1,
    }));
    onOpenModal(
      `🎉 ${t('Kinjutsu Recruit', lang)}`,
      <div className="text-center space-y-2">
        <div className="inline-block rounded-xl overflow-hidden border-2 border-[#f7c948]">
          <ShinobiPortrait id={pick.id} size={72} />
        </div>
        <div className="font-extrabold text-sm">{tName(pick.id, pick.name, lang)} (5★)</div>
        <div className="text-xs text-amber-800">{t(pick.role, lang)}</div>
      </div>
    );
  };

  return (
    <div className="relative flex-1 bg-[radial-gradient(circle_at_50%_35%,#164d7a_0%,#0a1424_100%)] p-3 flex flex-col justify-between text-center text-white overflow-hidden">
      <img
        src={ALTAR_BG_URL}
        alt="Kinjutsu Temple Sanctuary"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-30 hue-rotate-180 select-none"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#071324]/70 via-transparent to-[#071324]/80" />
      <div className="relative z-10 space-y-2">
        <div className="flex justify-between items-center text-xs font-num">
          <span>🔮 {state.player.kinjutsuScrolls} · 🌀 {state.player.kinjutsuPts} · 🏷️ {state.player.kinjutsuEmblems}</span>
          <div className="flex gap-1.5">
            <button
              onClick={() => onNavigate('shop')}
              className="px-2 py-0.5 rounded bg-black/60 border border-[#f7c948] text-[9.5px] font-bold"
            >
              {t('Kinjutsu Shop', lang)}
            </button>
            <button
              onClick={() => onToast(lang === 'uk' ? 'Привілей кіндзюцу активний!' : 'Kinjutsu Privilege Active!')}
              className="px-2 py-0.5 rounded bg-black/60 border border-[#f7c948] text-[9.5px] font-bold"
            >
              {t('Privilege', lang)}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 bg-black/50 rounded-xl border border-[#7ce8ff]/40 overflow-hidden">
          <button
            onClick={() => setModeTab('recruit')}
            className={`py-1.5 text-xs font-extrabold ${
              modeTab === 'recruit' ? 'bg-amber-600/80 text-white' : 'text-stone-300'
            }`}
          >
            {t('Recruit', lang)}
          </button>
          <button
            onClick={() => setModeTab('conversion')}
            className={`py-1.5 text-xs font-extrabold ${
              modeTab === 'conversion' ? 'bg-amber-600/80 text-white' : 'text-stone-300'
            }`}
          >
            {t('Conversion', lang)}
          </button>
        </div>
      </div>

      {modeTab === 'recruit' ? (
        <>
          <div className="relative z-10">
            <div className="text-[10.5px] text-sky-200 mb-1.5">{t('Recruit random 4-star or 5-star ninja or their shards', lang)}</div>
            <div className="animate-chakra inline-block rounded-full overflow-hidden border-3 border-[#7ce8ff]">
              <ShinobiPortrait id="hashirama" size={92} />
            </div>
            <div className="font-display font-black text-base text-[#9be3ff] mt-1.5">
              {t('Please select a faction', lang)} · {tFaction(faction, lang)}
            </div>
          </div>

          <div className="relative z-10 grid grid-cols-4 gap-1.5">
            {['Shippu', 'Rogue', 'Union', 'Kage & Awakened'].map((f) => (
              <div
                key={f}
                className={`rounded-lg border p-1 flex flex-col justify-between gap-1 ${
                  faction === f ? 'bg-[#2a5b88] border-[#f7c948]' : 'bg-black/60 border-stone-600'
                }`}
              >
                <button
                  onClick={() => {
                    sfx.tap();
                    setFaction(f);
                  }}
                  className={`text-[9px] font-extrabold leading-tight py-1 ${
                    faction === f ? 'text-[#f7c948]' : 'text-stone-200'
                  }`}
                >
                  {tFaction(f, lang)}
                </button>
                <button
                  onClick={() =>
                    onOpenModal(
                      `${tFaction(f, lang)}`,
                      <div className="text-xs space-y-1">
                        {TEMPLATES.filter((t) =>
                          f === 'Kage & Awakened'
                            ? t.faction === 'Kage' || t.faction === 'Awakened' || t.faction === 'Super'
                            : t.faction === f
                        ).map((tpl) => (
                          <div key={tpl.id} className="bg-[#fff8ea] border border-[#cbb68f] rounded p-1.5 font-bold">
                            {tName(tpl.id, tpl.name, lang)} ({tpl.stars}★)
                          </div>
                        ))}
                      </div>
                    )
                  }
                  className="bg-black/70 rounded text-[8.5px] py-0.5 text-amber-200"
                >
                  {t('Check', lang)}
                </button>
              </div>
            ))}
          </div>

          <div className="relative z-10 space-y-2">
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => doKinjutsu(1)}
                className="min-h-[44px] rounded-xl bg-gradient-to-b from-[#ff962e] to-[#b84a0b] border border-[#ffd86b] font-extrabold text-sm active:scale-95"
              >
                {t('x1 Recruit', lang)}
              </button>
              <button
                onClick={() => doKinjutsu(10)}
                className="min-h-[44px] rounded-xl bg-gradient-to-b from-[#e03e36] to-[#8c1711] border border-[#ffd86b] font-extrabold text-sm active:scale-95"
              >
                {t('x10 Recruit', lang)}
              </button>
            </div>
            <button
              onClick={() => onNavigate('konoha')}
              className="w-full min-h-[38px] rounded-xl bg-gradient-to-b from-[#479bff] to-[#1c58b3] border border-[#ffd86b] font-extrabold text-xs"
            >
              {t('⬅️ Back to Konoha', lang)}
            </button>
          </div>
        </>
      ) : (
        <div className="relative z-10 flex-1 flex flex-col justify-between py-4 space-y-3">
          <div className="bg-black/60 border border-[#7ce8ff] rounded-2xl p-4 space-y-2">
            <div className="text-sm font-display font-black text-[#9be3ff]">{t('Kinjutsu Conversion', lang)}</div>
            <p className="text-xs text-sky-100/80">
              {t('Convert 5★ Ninja into another 5★ Ninja of the same faction using Kinjutsu Conversion Points.', lang)}
            </p>
            <div className="text-xs font-num text-[#f7c948]">
              {lang === 'uk' ? 'Очки конвертації:' : 'Conversion Points:'} {state.player.kinjutsuPts}
            </div>
          </div>
          <div className="space-y-2">
            <button
              onClick={() => {
                if (state.player.kinjutsuPts < 100)
                  return onToast(lang === 'uk' ? 'Потрібно 100 очок конвертації!' : 'Need 100 Conversion Points!');
                sfx.ultimate();
                const pick = TEMPLATES[Math.floor(Math.random() * TEMPLATES.length)];
                onUpdateState((p) => ({
                  ...p,
                  player: { ...p.player, kinjutsuPts: p.player.kinjutsuPts - 100 },
                  ninjas: [...p.ninjas, { uid: p.nextUid, tid: pick.id, level: 1, stars: 5, adv: 1 }],
                  nextUid: p.nextUid + 1,
                }));
                onToast(
                  lang === 'uk'
                    ? `Конвертовано у 5★ ${tName(pick.id, pick.name, lang)}!`
                    : `Converted into 5★ ${pick.name}!`
                );
              }}
              className="w-full min-h-[44px] rounded-xl bg-gradient-to-b from-[#ff962e] to-[#b84a0b] border border-[#ffd86b] font-extrabold text-sm"
            >
              {t('Convert Ninja (100 Pts)', lang)}
            </button>
            <button
              onClick={() => onNavigate('konoha')}
              className="w-full min-h-[38px] rounded-xl bg-gradient-to-b from-[#479bff] to-[#1c58b3] border border-[#ffd86b] font-extrabold text-xs"
            >
              {t('⬅️ Back to Konoha', lang)}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export const LuckyScreen: React.FC<TownScreensProps> = ({
  state,
  onNavigate,
  onUpdateState,
  onToast,
  onOpenModal,
}) => {
  const lang = state.lang || 'uk';
  const [spinning, setSpinning] = useState(false);

  const spinWheel = (times: number) => {
    if (spinning) return;
    if (state.player.wishCoins < 1)
      return onToast(lang === 'uk' ? 'Потрібні монети бажань! Заберіть у Адмін S1 👑' : 'Need Wish Coins! Claim in Admin S1 👑');
    sfx.ultimate();
    setSpinning(true);
    const spinAdd = 720 + Math.floor(Math.random() * 360);
    onUpdateState((prev) => ({
      ...prev,
      wheelAngle: prev.wheelAngle + spinAdd,
    }));

    setTimeout(() => {
      sfx.victory();
      const gemsWon = times * 80;
      const goldWon = times * 25000;
      onUpdateState((prev) => ({
        ...prev,
        player: {
          ...prev.player,
          wishCoins: Math.max(0, prev.player.wishCoins - Math.min(times, prev.player.wishCoins)),
          gems: prev.player.gems + gemsWon,
          gold: prev.player.gold + goldWon,
        },
        luckyLuck: (prev.luckyLuck + times * 10) % 1000,
        seekingRecords: [
          ...prev.seekingRecords.slice(-5),
          `${prev.player.name} got +${gemsWon} Gems & 5-Star Shard!`,
        ],
      }));
      setSpinning(false);
      onToast(
        lang === 'uk'
          ? `🎡 Виграно +${gemsWon} самоцвітів та +${fmtNum(goldWon)} міді!`
          : `🎡 Won +${gemsWon} Gems & +${fmtNum(goldWon)} Copper!`
      );
    }, 1050);
  };

  return (
    <div className="flex-1 bg-[radial-gradient(circle_at_50%_35%,#5c1914_0%,#140808_100%)] p-3 flex flex-col justify-between text-center text-white overflow-y-auto">
      <div className="flex justify-between items-center">
        <button
          onClick={() => onNavigate('konoha')}
          className="px-2.5 py-1.5 rounded-lg bg-black/70 border border-[#f7c948] text-xs font-bold text-[#ffe799]"
        >
          {t('⬅️ Back', lang)}
        </button>
        <div className="font-num font-black text-xs text-[#f7c948]">
          {t('Lucky Treasure', lang)} · {lang === 'uk' ? 'Удача:' : 'Luck:'} {state.luckyLuck}/1000
        </div>
        <button
          onClick={() => onNavigate('shop')}
          className="px-2.5 py-1.5 rounded-lg bg-black/70 border border-[#f7c948] text-xs font-bold text-[#ffe799]"
        >
          🏪 {t('Shop', lang)}
        </button>
      </div>

      <div className="flex bg-[#231814] rounded-lg border border-[#8c5d30] overflow-hidden shrink-0">
        <button
          onClick={() => onUpdateState((p) => ({ ...p, luckySuper: false }))}
          className={`flex-1 py-2 text-xs font-extrabold ${
            !state.luckySuper ? 'text-[#f7c948] bg-[#f7c948]/15' : 'text-stone-400'
          }`}
        >
          {t('Lucky Seeking', lang)}
        </button>
        <button
          onClick={() => onUpdateState((p) => ({ ...p, luckySuper: true }))}
          className={`flex-1 py-2 text-xs font-extrabold ${
            state.luckySuper ? 'text-[#f7c948] bg-[#f7c948]/15' : 'text-stone-400'
          }`}
        >
          {t('Super Seeking', lang)}
        </button>
      </div>

      <div className="relative w-50 h-50 mx-auto my-1">
        <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 text-xl z-10">🔻</div>
        <div
          className="w-full h-full rounded-full border-6 border-[#f7c948] flex items-center justify-center shadow-[0_0_22px_rgba(247,201,72,0.5)] transition-transform duration-1000 ease-out"
          style={{
            transform: `rotate(${state.wheelAngle}deg)`,
            background:
              'conic-gradient(#8e241b 0deg 45deg, #2b4c7e 45deg 90deg, #3c6e2f 90deg 135deg, #6b3878 135deg 180deg, #9c5914 180deg 225deg, #2b4c7e 225deg 270deg, #8e241b 270deg 315deg, #3c6e2f 315deg 360deg)',
          }}
        >
          <div className="w-16 h-16 rounded-full bg-[#1e1410] border-3 border-[#f7c948] flex flex-col items-center justify-center text-[9.5px] font-black text-[#f7c948] font-num">
            <span>{lang === 'uk' ? 'Пошук' : 'Seek'}</span>
            <span>x{state.player.wishCoins}</span>
          </div>
        </div>
      </div>

      <div className="bg-black/60 border border-[#f7c948]/70 rounded-xl p-2 text-[10px] text-left space-y-0.5 max-h-16 overflow-y-auto">
        <div className="flex justify-between font-bold text-[#f7c948]">
          <span>{t('Seeking Records', lang)}</span>
          <button
            onClick={() =>
              onOpenModal(
                t('Lucky Treasure', lang),
                <p className="text-xs">
                  {lang === 'uk'
                    ? 'Досягніть 100 / 300 / 500 / 700 / 1000 удачі для гарантованих скринь із Клинком Каґе та 5★ Осколками Пробудження!'
                    : 'Reach 100 / 300 / 500 / 700 / 1000 Luck for guaranteed Kage Blade & 5★ Awakened Shard chests!'}
                </p>
              )
            }
            className="underline"
          >
            {t('Details', lang)}
          </button>
        </div>
        {state.seekingRecords.slice(-3).map((r, i) => (
          <div key={i}>• {r}</div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        <button
          onClick={() => spinWheel(1)}
          disabled={spinning}
          className="min-h-[42px] rounded-xl bg-gradient-to-b from-[#ff962e] to-[#b84a0b] border border-[#ffd86b] font-extrabold text-[10.5px] active:scale-95"
        >
          {t('Seek 1 time(s)', lang)}
        </button>
        <button
          onClick={() => {
            sfx.tap();
            onToast(lang === 'uk' ? 'Колесо Скарбниці удачі оновлено!' : 'Lucky Treasure wheel refreshed!');
          }}
          className="min-h-[42px] rounded-xl bg-gradient-to-b from-[#479bff] to-[#1c58b3] border border-[#ffd86b] font-extrabold text-[10.5px]"
        >
          {t('Free Refresh', lang)}
        </button>
        <button
          onClick={() => spinWheel(state.luckySuper ? 10 : 15)}
          disabled={spinning}
          className="min-h-[42px] rounded-xl bg-gradient-to-b from-[#e03e36] to-[#8c1711] border border-[#ffd86b] font-extrabold text-[10.5px] active:scale-95"
        >
          {t(state.luckySuper ? 'Seek 10 time(s)' : 'Seek 15 time(s)', lang)}
        </button>
      </div>
    </div>
  );
};

export const WorkshopScreen: React.FC<TownScreensProps> = ({
  state,
  onNavigate,
  onUpdateState,
  onToast,
  onOpenModal,
}) => {
  const lang = state.lang || 'uk';
  const [synthTab, setSynthTab] = useState<'ninja' | 'magatama' | 'accessory' | 'gem'>('ninja');
  const [gearCat, setGearCat] = useState<GearSlot>('weapon');

  const gearInventory = state.gearInventory || [];

  const handleSynthesizeOne = (tplId: string) => {
    const check = canSynthesize3to1(tplId, gearInventory);
    if (!check.canSynth || !check.nextTemplate) {
      const curTpl = GEAR_TEMPLATES.find((g) => g.id === tplId);
      return onToast(
        lang === 'uk'
          ? `Потрібно 3 однакових ${curTpl ? t(curTpl.name, lang) : ''} (у вас ${check.count}/3)!`
          : `Need 3 identical items (you have ${check.count}/3)!`
      );
    }
    sfx.coin();
    let createdName = '';
    const powerGain = 15000;
    onUpdateState((prev) => {
      const res = synthesize3to1(tplId, prev.gearInventory || [], prev.nextGearId || 300);
      if (!res.success || !res.createdItem) return prev;
      createdName = res.createdItem.name;
      return {
        ...prev,
        gearInventory: res.nextInventory,
        nextGearId: res.nextGid,
        workshopPower: (prev.workshopPower || 0) + powerGain,
      };
    });
    if (createdName) {
      onToast(
        lang === 'uk'
          ? `✨ Синтезовано 3-в-1: створено ${t(createdName, lang)}! Сила кузні +${fmtNum(powerGain)}`
          : `✨ 3-in-1 Forge: Created ${createdName}! Forge CP +${fmtNum(powerGain)}`
      );
    }
  };

  const handleQuickSynthesizeAll = () => {
    sfx.coin();
    let count = 0;
    const powerGainPerItem = 15000;
    onUpdateState((prev) => {
      const res = quickSynthesizeAll3to1(prev.gearInventory || [], prev.nextGearId || 300);
      count = res.synthesizedCount;
      if (count === 0) return prev;
      return {
        ...prev,
        gearInventory: res.nextInventory,
        nextGearId: res.nextGid,
        workshopPower: (prev.workshopPower || 0) + count * powerGainPerItem,
      };
    });
    if (count > 0) {
      onToast(
        lang === 'uk'
          ? `✨ Швидкий синтез: покращено ${count} предметів на вищий рівень! Сила кузні +${fmtNum(count * powerGainPerItem)}`
          : `✨ Quick Forge: Upgraded ${count} items to next tier! Forge CP +${fmtNum(count * powerGainPerItem)}`
      );
    } else {
      onToast(
        lang === 'uk'
          ? 'Немає 3 однакових предметів для покращення! Пройдіть Тренування для здобуття зброї.'
          : 'No 3 identical items ready to forge! Clear Training stages for gear.'
      );
    }
  };

  const currentSlotTemplates = GEAR_TEMPLATES.filter((g) => {
    if (synthTab === 'magatama') {
      return g.slot === 'magatama1' || g.slot === 'magatama2';
    }
    return g.slot === gearCat;
  });

  return (
    <div className="flex-1 bg-[#f3e4c6] text-[#2b190d] flex flex-col overflow-hidden">
      {/* Top Main Navigation Tabs */}
      <div className="grid grid-cols-4 bg-[#231814] border-b-2 border-[#8c5d30] shrink-0">
        {([
          ['ninja', t('Ninja Synthesis', lang)],
          ['magatama', t('Magatama Synthesis', lang)],
          ['accessory', t('Accessory Synthesis', lang)],
          ['gem', t('Gem Synthesis', lang)],
        ] as const).map(([k, label]) => (
          <button
            key={k}
            onClick={() => {
              sfx.tap();
              setSynthTab(k);
            }}
            className={`py-2 px-1 text-[9px] font-extrabold border-b-2 truncate ${
              synthTab === k ? 'text-[#f7c948] bg-[#f7c948]/15 border-[#f7c948]' : 'text-stone-400 border-transparent'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Workshop Header & 3-in-1 Rule Banner */}
      <div className="bg-[radial-gradient(circle_at_50%_35%,#5c1914_0%,#140808_100%)] p-2.5 text-white space-y-2 shrink-0">
        <div className="flex justify-between items-center text-[11px]">
          <span className="font-bold text-[#f7c948] flex items-center gap-1.5">
            <span>🔨 {t('Forged Power', lang)}:</span>
            <span className="font-num text-emerald-300">+{fmtNum(state.workshopPower || 0)}</span>
          </span>
          <button
            onClick={() =>
              onOpenModal(
                t('3-in-1 Synthesis', lang),
                <div className="text-xs space-y-1.5 text-stone-200 p-1">
                  <div className="font-bold text-amber-300">📜 {lang === 'uk' ? 'Правила синтезу зброї:' : 'Gear Forge Rules:'}</div>
                  <div>• {lang === 'uk' ? 'Збирайте 3 однакові зброї з Тренування.' : 'Collect 3 identical weapons from Training.'}</div>
                  <div>• {lang === 'uk' ? '3 однакові предмети об’єднуються в 1 предмет вищого рівня / рангу.' : '3 identical items merge into 1 of the next tier.'}</div>
                  <div>• {lang === 'uk' ? 'Кунай Академії 1★ ➔ 2★ ➔ Клинок Ґеніна 1★ ➔ 2★ ➔ Сюрікен Чуніна 1★..3★ ➔ Летючий кунай Джоніна 1★..4★' : 'Academy Kunai 1★ ➔ 2★ ➔ Genin Blade 1★ ➔ 2★ ➔ Chunin Fuma 1★..3★ ➔ Jonin Kunai 1★..4★'}</div>
                </div>
              )
            }
            className="px-2 py-0.5 rounded bg-black/60 border border-[#f7c948] text-[9.5px] font-extrabold text-amber-200 active:scale-95"
          >
            ℹ️ {t('Rules', lang)}
          </button>
        </div>

        {/* 3-in-1 Visual Forge Crucible */}
        <div className="flex items-center justify-between bg-black/55 border border-[#8c5d30] rounded-xl px-3 py-1.5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#2a1712] border border-amber-500/60 flex items-center justify-center text-sm">
              🗡️
            </div>
            <span className="text-xs font-bold text-stone-300">+</span>
            <div className="w-8 h-8 rounded-lg bg-[#2a1712] border border-amber-500/60 flex items-center justify-center text-sm">
              🗡️
            </div>
            <span className="text-xs font-bold text-stone-300">+</span>
            <div className="w-8 h-8 rounded-lg bg-[#2a1712] border border-amber-500/60 flex items-center justify-center text-sm">
              🗡️
            </div>
            <span className="text-amber-400 font-black text-sm">➔</span>
            <div className="w-8 h-8 rounded-lg bg-amber-900/60 border-2 border-amber-400 flex items-center justify-center text-sm shadow">
              ⭐
            </div>
          </div>
          <button
            onClick={handleQuickSynthesizeAll}
            className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 border border-amber-200 text-black text-[10px] font-black active:scale-95 shadow shrink-0"
          >
            ⚡ {lang === 'uk' ? 'Синтез усього' : 'Forge All'}
          </button>
        </div>
      </div>

      {/* 8-Slot Category Navigation Bar */}
      {synthTab === 'ninja' && (
        <div className="grid grid-cols-6 bg-[#231814] border-b border-[#8c5d30] shrink-0 text-[8.5px]">
          {(['weapon', 'armor', 'hat', 'shoes', 'amulet', 'necklace'] as GearSlot[]).map((cat) => (
            <button
              key={cat}
              onClick={() => {
                sfx.tap();
                setGearCat(cat);
              }}
              className={`py-1.5 text-center font-extrabold border-b-2 truncate flex flex-col items-center justify-center gap-0.5 ${
                gearCat === cat ? 'text-[#f7c948] bg-[#f7c948]/15 border-[#f7c948]' : 'text-stone-400 border-transparent'
              }`}
            >
              <span>{GEAR_SLOT_META[cat].icon}</span>
              <span>{t(GEAR_SLOT_META[cat].ukLabel || GEAR_SLOT_META[cat].label, lang).slice(0, 5)}</span>
            </button>
          ))}
        </div>
      )}

      {/* Equipment List & 3-to-1 Recipe Cards */}
      <div className="p-2.5 overflow-y-auto flex-1 space-y-2">
        {currentSlotTemplates.map((item) => {
          const ownedCount = gearInventory.filter((g) => g.templateId === item.id).length;
          const nextTpl = item.nextTemplateId ? GEAR_TEMPLATES.find((g) => g.id === item.nextTemplateId) : undefined;
          const canForge = ownedCount >= 3 && Boolean(nextTpl);

          return (
            <div
              key={item.id}
              className={`border-2 rounded-xl p-2.5 flex items-center justify-between gap-2 shadow-xs transition-all ${
                canForge
                  ? 'bg-[#fff5dc] border-[#e69b00] ring-1 ring-amber-400/50'
                  : 'bg-[#fff8ea] border-[#b58442]/70'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className={`w-12 h-12 rounded-xl bg-[#1e1512] border-2 ${GEAR_QUALITY_STYLE[item.quality].border} flex items-center justify-center p-0.5 shrink-0 overflow-hidden shadow`}>
                  <GearIconView icon={item.icon} fallback={GEAR_SLOT_META[item.slot].icon} size={40} />
                </div>
                <div className="min-w-0">
                  <div className="font-extrabold text-[11.5px] text-[#2b190d] truncate flex items-center gap-1.5">
                    <span>{t(item.name, lang)}</span>
                    <span className={`px-1.5 py-0.2 rounded text-[8px] font-black ${GEAR_QUALITY_STYLE[item.quality].badge}`}>
                      {t(item.quality, lang)}
                    </span>
                  </div>
                  <div className="text-[10px] text-amber-900 font-bold mt-0.5">
                    <span className="text-red-700 font-num">⚔️ ATK +{item.baseAtk}</span> · <span className="text-stone-700 font-num">{lang === 'uk' ? 'Рейтинг' : 'Rating'}: {item.rating || item.baseAtk * 2}</span>
                  </div>
                  {nextTpl ? (
                    <div className="text-[9px] text-stone-700 font-extrabold flex items-center gap-1 mt-0.5">
                      <span>3x ➔</span>
                      <span className="text-amber-800 font-black">{t(nextTpl.name, lang)}</span>
                    </div>
                  ) : (
                    <div className="text-[9px] text-amber-800 font-black mt-0.5">
                      👑 {lang === 'uk' ? 'Максимальний ранг' : 'Max Tier'}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-col items-end gap-1 shrink-0">
                <div className={`text-[10px] font-num font-black px-1.5 py-0.5 rounded ${
                  canForge ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-stone-200 text-stone-700'
                }`}>
                  {lang === 'uk' ? 'У вас:' : 'Owned:'} <b className="text-[11px]">{ownedCount}/3</b>
                </div>
                {nextTpl ? (
                  <button
                    onClick={() => handleSynthesizeOne(item.id)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-black border transition-transform active:scale-95 shadow ${
                      canForge
                        ? 'bg-gradient-to-r from-amber-500 to-orange-500 border-amber-200 text-black shadow-md animate-pulse'
                        : 'bg-stone-200 border-stone-300 text-stone-400'
                    }`}
                  >
                    {lang === 'uk' ? 'Синтез 3➔1' : 'Forge 3➔1'}
                  </button>
                ) : (
                  <span className="text-[9px] font-black text-amber-700">✓ Max</span>
                )}
              </div>
            </div>
          );
        })}

        {currentSlotTemplates.length === 0 && (
          <div className="text-center py-10 text-xs font-bold text-amber-900/70">
            {lang === 'uk' ? 'Немає доступних рецептів синтезу.' : 'No forge recipes available.'}
          </div>
        )}
      </div>

      {/* Bottom Back Button */}
      <div className="p-2 bg-[#231914] border-t border-[#8c5d30]">
        <button
          onClick={() => onNavigate('konoha')}
          className="w-full min-h-[38px] rounded-xl bg-gradient-to-b from-[#e03e36] to-[#8c1711] border border-[#ffd86b] text-white font-extrabold text-xs active:scale-95"
        >
          {t('Back to Konoha', lang)}
        </button>
      </div>
    </div>
  );
};
