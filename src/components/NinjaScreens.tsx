import React, { useEffect, useState } from 'react';
import {
  ALTAR_BG_URL,
  ANIMAL_SUMMONS,
  EXQUISITE_ACCESSORIES,
  FACTIONS,
  FORMATIONS,
  GEAR_QUALITY_STYLE,
  GEAR_SLOTS_ORDER,
  GEAR_SLOT_META,
  LIBRARY_ITEMS,
  SENIOR_TALENTS,
  STAR_UP_COPY_COSTS,
  TAILED_BEASTS,
  TEMPLATES,
  TalentRoleCategory,
  calcGearItemStats,
  calcGearUpgradeCost,
  calcLibraryItemStats,
  calcNinjaCP,
  calcNinjaCombatStats,
  calcTemplateStatsAtLevel,
  canSynthesize3to1,
  fmtNum,
  quickSynthesizeAll3to1,
  synthesize3to1,
} from '../data/shinobiData';
import { FactionType, GameState, GearInstance, GearSlot, NinjaInstance, NinjaTemplate, ScreenName } from '../types/game';
import { Lang, t, tFaction, tName } from '../data/translations';
import { sfx } from '../utils/audio';
import { FactionHexIcon, GameSvgIcon, GearIconView, ItemSvgIcon, ShinobiModelHero, ShinobiPortrait, ShinobiSprite, SkillEmblemIcon, StarTierRow, SummonArt } from './ShinobiArt';

const FACTION_SCREEN_THEME: Record<
  FactionType,
  { bgStyle: string; lowerBgStyle: string; borderHex: string; badgeBg: string }
> = {
  Shippu: {
    bgStyle: 'radial-gradient(circle at 50% 42%, #246e3c 0%, #113b1f 58%, #071b0e 100%)',
    lowerBgStyle: 'radial-gradient(circle at 50% 0%, #154927 0%, #092211 100%)',
    borderHex: '#4ade80',
    badgeBg: 'bg-emerald-950/85 border-emerald-400/70 text-emerald-200',
  },
  Union: {
    bgStyle: 'radial-gradient(circle at 50% 42%, #8e2420 0%, #4b100e 58%, #1c0505 100%)',
    lowerBgStyle: 'radial-gradient(circle at 50% 0%, #5c1310 0%, #240706 100%)',
    borderHex: '#f87171',
    badgeBg: 'bg-red-950/85 border-red-400/70 text-red-200',
  },
  Rogue: {
    bgStyle: 'radial-gradient(circle at 50% 42%, #1d549c 0%, #0e2c59 58%, #061329 100%)',
    lowerBgStyle: 'radial-gradient(circle at 50% 0%, #143b75 0%, #071730 100%)',
    borderHex: '#60a5fa',
    badgeBg: 'bg-blue-950/85 border-blue-400/70 text-blue-200',
  },
  Kage: {
    bgStyle: 'radial-gradient(circle at 50% 42%, #b86812 0%, #683407 58%, #281202 100%)',
    lowerBgStyle: 'radial-gradient(circle at 50% 0%, #7d3e08 0%, #2e1502 100%)',
    borderHex: '#fbbf24',
    badgeBg: 'bg-amber-950/85 border-amber-400/70 text-amber-200',
  },
  Awakened: {
    bgStyle: 'radial-gradient(circle at 50% 42%, #682894 0%, #371252 58%, #150621 100%)',
    lowerBgStyle: 'radial-gradient(circle at 50% 0%, #48176b 0%, #1c082b 100%)',
    borderHex: '#c084fc',
    badgeBg: 'bg-purple-950/85 border-purple-400/70 text-purple-200',
  },
  Super: {
    bgStyle: 'radial-gradient(circle at 50% 42%, #9e3d10 0%, #541d07 58%, #210903 100%)',
    lowerBgStyle: 'radial-gradient(circle at 50% 0%, #682408 0%, #260b03 100%)',
    borderHex: '#fb923c',
    badgeBg: 'bg-orange-950/85 border-orange-400/70 text-orange-200',
  },
};

function getMaxLevelForStars(stars: number): number {
  if (stars <= 4) return 80;
  if (stars === 5) return 100;
  if (stars === 6) return 145;
  if (stars === 7) return 165;
  if (stars === 8) return 185;
  if (stars === 9) return 205;
  if (stars === 10) return 255;
  if (stars === 11) return 280;
  if (stars === 12) return 310;
  if (stars === 13) return 340;
  return 370;
}

function formatRoleWithSpec(role: string, lang: Lang): string {
  const parts = role.split(' · ');
  if (parts.length < 2) return t(role, lang);
  const cls = t(parts[0].trim(), lang);
  const specRaw = parts.slice(1).join(' · ').trim().replace(/^\[|\]$/g, '');
  const spec = t(specRaw, lang);
  return `${cls} (${spec})`;
}

const ShurikenSvg: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <svg viewBox="0 0 32 32" width={size} height={size} className="shrink-0" aria-hidden="true">
    <path
      d="M16 2 L19.5 11.5 L29 15 L19.5 18.5 L16 28 L12.5 18.5 L3 15 L12.5 11.5 Z"
      fill="#cfd8dc"
      stroke="#1e293b"
      strokeWidth="1.6"
    />
    <circle cx="16" cy="15" r="3.2" fill="#1e293b" stroke="#facc15" strokeWidth="1.1" />
  </svg>
);

function getWeaponBreakthroughCap(weapon?: GearInstance): number {
  if (!weapon) return 2;
  if (weapon.quality === 'Legendary') return 5;
  if (weapon.quality === 'Epic') return weapon.level >= 15 ? 5 : 4;
  if (weapon.quality === 'Rare') return 3;
  return 2;
}

function getBreakthroughCost(bonusLv: number): { scrolls: number; essence: number } {
  return {
    scrolls: Math.round(10 * Math.pow(bonusLv + 1, 1.5)),
    essence: 200 * (bonusLv + 1),
  };
}

function calcTotalBreakthroughRefund(bonusLevels: number[]): { scrolls: number; essence: number } {
  let totalScrolls = 0;
  let totalEssence = 0;
  bonusLevels.forEach((b) => {
    for (let k = 0; k < Math.max(0, b); k++) {
      const c = getBreakthroughCost(k);
      totalScrolls += c.scrolls;
      totalEssence += c.essence;
    }
  });
  return {
    scrolls: Math.floor(totalScrolls * 0.7),
    essence: Math.floor(totalEssence * 0.7),
  };
}

const SkillBreakthroughModalBody: React.FC<{
  ninjaUid: number;
  skillIdx: number;
  skillName: string;
  baseLv: number;
  initialBonusLv: number;
  weapon?: GearInstance;
  initialScrolls: number;
  initialEssence: number;
  onUpdateState: (fn: (prev: GameState) => GameState) => void;
  onToast: (msg: string) => void;
}> = ({
  ninjaUid,
  skillIdx,
  skillName,
  baseLv,
  initialBonusLv,
  weapon,
  initialScrolls,
  initialEssence,
  onUpdateState,
  onToast,
}) => {
  const [bonusLv, setBonusLv] = useState(initialBonusLv);
  const [scrolls, setScrolls] = useState(initialScrolls);
  const [essence, setEssence] = useState(initialEssence);

  const weaponCap = getWeaponBreakthroughCap(weapon);
  const isMax = bonusLv >= weaponCap || bonusLv >= 5;
  const cost = getBreakthroughCost(bonusLv);
  const hasScrolls = scrolls >= cost.scrolls;
  const hasEssence = essence >= cost.essence;

  const handleUpgrade = () => {
    if (isMax) return onToast('Досягнуто максимуму прориву для поточної зброї!');
    if (!hasScrolls) return onToast(`Недостатньо сувоїв (${scrolls}/${cost.scrolls})!`);
    if (!hasEssence) return onToast(`Недостатньо ресурсів (${essence}/${cost.essence})!`);

    sfx.ultimate();
    const nextBonus = bonusLv + 1;
    setBonusLv(nextBonus);
    setScrolls((s) => s - cost.scrolls);
    setEssence((e) => e - cost.essence);

    onUpdateState((prev) => ({
      ...prev,
      player: {
        ...prev.player,
        scrolls: Math.max(0, prev.player.scrolls - cost.scrolls),
        skillEssence: Math.max(0, (prev.player.skillEssence ?? 0) - cost.essence),
      },
      ninjas: prev.ninjas.map((n) => {
        if (n.uid !== ninjaUid) return n;
        const arr = [...(n.skillBonusLevels || [0, 0, 0, 0])];
        arr[skillIdx] = nextBonus;
        return { ...n, skillBonusLevels: arr };
      }),
    }));
    onToast(`${skillName}: Рів.${baseLv}+${nextBonus} (+6% до ефекту)!`);
  };

  return (
    <div className="space-y-2.5 text-xs">
      {/* Plaque with Shurikens */}
      <div className="bg-gradient-to-r from-[#2c1a10] via-[#4a2b17] to-[#2c1a10] border-2 border-[#f7c948] rounded-xl px-3 py-1.5 flex items-center justify-between text-[#ffe799] shadow">
        <ShurikenSvg size={18} />
        <span className="font-game font-bold text-[12px] tracking-wide">Прокачка навички</span>
        <ShurikenSvg size={18} />
      </div>

      {/* Weapon Icon + Breakthrough Limit */}
      <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2 flex items-center gap-2.5">
        <div className="w-10 h-10 rounded-lg bg-[#231814] border-2 border-[#f7c948] flex items-center justify-center text-xl shrink-0">
          {weapon ? weapon.icon : '🗡️'}
        </div>
        <div className="min-w-0">
          <div className="font-game font-bold text-[11px] text-[#5c210e]">
            Максимальний ефект прориву навички {skillIdx + 1}: <span className="text-[#b84a0b] font-num">Рів.{weaponCap}</span>
          </div>
          <div className="text-[10px] text-amber-900/75 truncate">
            {weapon ? `${weapon.name} (${t(weapon.quality, 'uk')})` : 'Екіпіруйте кращу зброю, щоб збільшити ліміт'}
          </div>
        </div>
      </div>

      {/* Level Transition Row */}
      <div className="bg-[#231814] border border-[#8c5d30] rounded-xl p-2.5 text-center text-white space-y-1">
        <div className="text-[10.5px] font-bold text-[#ffd966] truncate">{skillName}</div>
        <div className="flex items-center justify-center gap-3 font-num font-black text-base">
          <span className="text-amber-100">Рів.{baseLv}+{bonusLv}</span>
          <span className="text-[#f7c948] text-lg">→</span>
          <span className="text-emerald-300">
            {isMax ? 'МАКС.' : `Рів.${baseLv}+${bonusLv + 1}`}
          </span>
        </div>
        <div className="text-[10px] text-emerald-300 font-bold">
          Бонус ефекту: +{bonusLv * 6}% {!isMax && `→ +${(bonusLv + 1) * 6}% (+6%/рів.)`}
        </div>
      </div>

      {/* Two Cost Fields */}
      {!isMax && (
        <div className="grid grid-cols-2 gap-2 font-num">
          <div
            className={`rounded-xl border-2 p-2 flex items-center justify-between ${
              hasScrolls ? 'bg-emerald-50 border-emerald-500 text-emerald-800' : 'bg-red-50 border-red-500 text-red-700'
            }`}
          >
            <span className="text-[11px] font-game font-bold flex items-center gap-1">
              <ItemSvgIcon type="scroll" size={16} /> Свиток
            </span>
            <span className="font-black text-xs">
              {scrolls}/{cost.scrolls}
            </span>
          </div>
          <div
            className={`rounded-xl border-2 p-2 flex items-center justify-between ${
              hasEssence ? 'bg-emerald-50 border-emerald-500 text-emerald-800' : 'bg-red-50 border-red-500 text-red-700'
            }`}
          >
            <span className="text-[11px] font-game font-bold flex items-center gap-1">
              ✨ Ресурс
            </span>
            <span className="font-black text-xs">
              {essence}/{cost.essence}
            </span>
          </div>
        </div>
      )}

      <button
        onClick={handleUpgrade}
        disabled={isMax}
        className={`w-full min-h-[40px] rounded-xl border font-game font-bold text-xs shadow active:scale-95 ${
          isMax
            ? 'bg-stone-400 border-stone-500 text-stone-700 cursor-not-allowed'
            : 'bg-gradient-to-b from-[#ffd54f] to-[#d98a10] border-[#fff3b0] text-[#3a1a03]'
        }`}
      >
        {isMax ? 'Максимум досягнуто' : 'Підвищити'}
      </button>
    </div>
  );
};

const UltimateTransformModalBody: React.FC<{
  ninjaUid: number;
  skillName: string;
  skillDesc: string;
  initialTransformed: boolean;
  initialScrolls: number;
  initialEssence: number;
  onUpdateState: (fn: (prev: GameState) => GameState) => void;
  onToast: (msg: string) => void;
  onCloseModal: () => void;
}> = ({
  ninjaUid,
  skillName,
  skillDesc,
  initialTransformed,
  initialScrolls,
  initialEssence,
  onUpdateState,
  onToast,
  onCloseModal,
}) => {
  const [transformed, setTransformed] = useState(initialTransformed);
  const [scrolls, setScrolls] = useState(initialScrolls);
  const [essence, setEssence] = useState(initialEssence);

  const reqScrolls = 10;
  const reqEssence = 30000;
  const hasScrolls = scrolls >= reqScrolls;
  const hasEssence = essence >= reqEssence;

  const handleForget = () => {
    if (!transformed) {
      onToast('Навичка ще не трансформована.');
      onCloseModal();
      return;
    }
    sfx.tap();
    setTransformed(false);
    onUpdateState((p) => ({
      ...p,
      ninjas: p.ninjas.map((n) => (n.uid === ninjaUid ? { ...n, ultimateAwakened: false } : n)),
    }));
    onToast('Трансформацію навички забуто.');
  };

  const handleExtract = () => {
    if (!transformed) {
      return onToast('Спочатку покращте ультимативну навичку!');
    }
    const backScrolls = 7;
    const backEssence = 21000;
    sfx.coin();
    setTransformed(false);
    setScrolls((s) => s + backScrolls);
    setEssence((e) => e + backEssence);
    onUpdateState((p) => ({
      ...p,
      player: {
        ...p.player,
        scrolls: p.player.scrolls + backScrolls,
        skillEssence: (p.player.skillEssence ?? 0) + backEssence,
      },
      ninjas: p.ninjas.map((n) => (n.uid === ninjaUid ? { ...n, ultimateAwakened: false } : n)),
    }));
    onToast(`Витягнуто матеріали: +${backScrolls} сувоїв та +${fmtNum(backEssence)} есенції!`);
  };

  const handleTransform = () => {
    if (transformed) return onToast('Ультимативна навичка вже покращена!');
    if (!hasScrolls) return onToast(`Потрібно ${reqScrolls} сувоїв (є ${scrolls})!`);
    if (!hasEssence) return onToast(`Потрібно ${reqEssence} есенції (є ${essence})!`);

    sfx.ultimate();
    setTransformed(true);
    setScrolls((s) => s - reqScrolls);
    setEssence((e) => e - reqEssence);
    onUpdateState((p) => ({
      ...p,
      player: {
        ...p.player,
        scrolls: Math.max(0, p.player.scrolls - reqScrolls),
        skillEssence: Math.max(0, (p.player.skillEssence ?? 0) - reqEssence),
      },
      ninjas: p.ninjas.map((n) => (n.uid === ninjaUid ? { ...n, ultimateAwakened: true } : n)),
    }));
    onToast(`⚡ Ультимативна трансформація активована: ${skillName}!`);
  };

  return (
    <div className="space-y-2.5 text-xs">
      {/* Old Skill Card */}
      <div className="bg-[#fff8ea] border-2 border-[#cbb68f] rounded-xl p-2 flex items-start gap-2">
        <div className="w-10 h-10 rounded-lg border-2 border-[#8c5d30] overflow-hidden shrink-0 bg-[#1e1512]">
          <SkillEmblemIcon index={0} unlocked size={40} icon={skillName.includes('Rasenshuriken') ? '/assets/aistudio/image_f1292498_09d38a77.jpg' : undefined} />
        </div>
        <div className="min-w-0">
          <div className="font-game font-bold text-[#5c210e] text-[11px]">
            Стара навичка: {skillName}
          </div>
          <p className="text-[10.5px] text-[#3a2414] leading-snug line-clamp-2">{skillDesc}</p>
        </div>
      </div>

      {/* Yellow Chevron */}
      <div className="flex justify-center py-0.5">
        <svg viewBox="0 0 36 22" width="34" height="20" aria-hidden="true">
          <path d="M4 3 L18 14 L32 3" fill="none" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M8 9 L18 18 L28 9" fill="none" stroke="#ffd84d" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      {/* New Stronger Version Card */}
      <div
        className={`rounded-xl p-2.5 border-2 flex items-start gap-2 text-white ${
          transformed
            ? 'bg-gradient-to-b from-[#4e1d73] to-[#1e0a33] border-[#ffd84d] shadow-[0_0_12px_rgba(250,204,21,0.4)]'
            : 'bg-gradient-to-b from-[#3b2010] to-[#1d0e06] border-[#f7c948]'
        }`}
      >
        <div className="w-11 h-11 rounded-lg border-2 border-[#ffd84d] overflow-hidden shrink-0 bg-[#1e1512]">
          <SkillEmblemIcon index={0} unlocked size={44} icon={skillName.includes('Rasenshuriken') ? '/assets/aistudio/image_f1292498_09d38a77.jpg' : undefined} />
        </div>
        <div className="min-w-0">
          <div className="font-game font-bold text-[#ffd966] text-[11.5px]">
            [Пробуджено] {skillName} {transformed && '✓'}
          </div>
          <p className="text-[10.5px] text-amber-100 leading-snug mt-0.5">
            {skillDesc} Сила навички +35%, ігнорує 20% ЗАХ цілі та завдає додаткової Істинної шкоди!
          </p>
        </div>
      </div>

      {/* Cost Row: Scroll x/10 + Essence x/30000 */}
      <div className="grid grid-cols-2 gap-2 font-num">
        <div
          className={`rounded-xl border-2 p-2 flex items-center justify-between ${
            hasScrolls ? 'bg-emerald-50 border-emerald-500 text-emerald-800' : 'bg-red-50 border-red-500 text-red-700'
          }`}
        >
          <span className="text-[11px] font-game font-bold">📜 Свиток</span>
          <span className="font-black text-xs">
            {scrolls}/{reqScrolls}
          </span>
        </div>
        <div
          className={`rounded-xl border-2 p-2 flex items-center justify-between ${
            hasEssence ? 'bg-emerald-50 border-emerald-500 text-emerald-800' : 'bg-red-50 border-red-500 text-red-700'
          }`}
        >
          <span className="text-[11px] font-game font-bold">✨ Есенція</span>
          <span className="font-black text-xs">
            {essence}/{reqEssence}
          </span>
        </div>
      </div>

      {/* Action Buttons: Забути, Витягти, Підвищити */}
      <div className="grid grid-cols-3 gap-1.5">
        <button
          onClick={handleForget}
          className="min-h-[38px] rounded-xl bg-gradient-to-b from-[#e03e36] to-[#8c1711] border border-[#ffd86b] text-white font-game font-bold text-[11px] active:scale-95"
        >
          Забути
        </button>
        <button
          onClick={handleExtract}
          className="min-h-[38px] rounded-xl bg-gradient-to-b from-[#479bff] to-[#1c58b3] border border-[#ffd86b] text-white font-game font-bold text-[11px] active:scale-95"
        >
          Витягти
        </button>
        <button
          onClick={handleTransform}
          className="min-h-[38px] rounded-xl bg-gradient-to-b from-[#ffd54f] to-[#d98a10] border border-[#fff3b0] text-[#3a1a03] font-game font-black text-[11px] active:scale-95"
        >
          Підвищити
        </button>
      </div>
    </div>
  );
};

function getStarCardBorder(stars: number): string {
  if (stars >= 13) return 'border-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.45)]';
  if (stars >= 10) return 'border-red-500 shadow-[0_0_6px_rgba(239,68,68,0.35)]';
  if (stars >= 6) return 'border-purple-400 shadow-[0_0_6px_rgba(192,132,252,0.3)]';
  return 'border-[#9c7138]';
}

const GalleryInspectorBody: React.FC<{
  tpl: NinjaTemplate;
  initialLv: 1 | 175 | 255 | 370;
  lang: Lang;
}> = ({ tpl, initialLv, lang }) => {
  const [lv, setLv] = useState<1 | 175 | 255 | 370>(initialLv);
  const stats = calcTemplateStatsAtLevel(tpl, lv);

  return (
    <div className="space-y-2.5 text-xs">
      <div className="bg-[radial-gradient(circle_at_center,#4a1b14_0%,#1c0a08_100%)] text-white border-2 border-[#f7c948] rounded-xl p-2.5 flex items-center gap-3">
        <div className="px-1.5 py-0.5 rounded-xl bg-black/45 border border-[#f7c948]/40 shrink-0 flex items-center justify-center">
          <ShinobiModelHero id={tpl.id} height={112} />
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <div className="font-extrabold text-sm flex items-center gap-1.5 flex-wrap">
            <span>{tName(tpl.id, tpl.name, lang)}</span>
            <span className="px-1.5 py-0.5 rounded bg-black/60 border border-[#f7c948]/60 text-[9px] font-black text-[#ffd966] font-num">
              {t(`Lv.${lv}`, lang)}
            </span>
          </div>
          <div className="text-[10.5px] text-amber-200 font-bold">
            {FACTIONS[tpl.faction].icon} {tFaction(tpl.faction, lang)} · {t(tpl.role, lang)}
          </div>
          <div className="flex items-center gap-2 font-num text-[11px]">
            <span className="text-[#ffd966] font-black">⚔️ {t('Power:', lang)} {fmtNum(stats.cp)}</span>
            <StarTierRow stars={stats.stars} compact />
          </div>
        </div>
      </div>

      {/* Level Preview Switcher */}
      <div className="grid grid-cols-4 gap-1 bg-[#231814] p-1 rounded-xl">
        {([
          [1, 'Lv.1'],
          [175, 'Lv.175'],
          [255, 'Lv.255'],
          [370, 'Lv.370'],
        ] as const).map(([val, label]) => (
          <button
            key={val}
            onClick={() => {
              sfx.tap();
              setLv(val);
            }}
            className={`py-1.5 rounded-lg text-[10px] font-extrabold font-num ${
              lv === val ? 'bg-[#f7c948] text-[#2b190d]' : 'text-stone-300'
            }`}
          >
            {t(label, lang)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-1.5 font-num text-[11px]">
        <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-lg px-2.5 py-1.5 flex justify-between">
          <span>{t('HP', lang)}</span>
          <b className="text-emerald-800">{fmtNum(stats.hp)}</b>
        </div>
        <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-lg px-2.5 py-1.5 flex justify-between">
          <span>{t('ATK', lang)}</span>
          <b className="text-red-700">{fmtNum(stats.atk)}</b>
        </div>
        <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-lg px-2.5 py-1.5 flex justify-between">
          <span>{t('DEF', lang)}</span>
          <b>{fmtNum(stats.def)}</b>
        </div>
        <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-lg px-2.5 py-1.5 flex justify-between">
          <span>{t('SPD', lang)}</span>
          <b className="text-blue-800">{stats.spd}</b>
        </div>
      </div>

      <div className="space-y-1 max-h-44 overflow-y-auto pr-0.5">
        {tpl.skills.map((s) => (
          <div key={s.name} className="bg-[#fff8ea] border border-[#cbb68f] rounded-lg p-2">
            <div className="flex justify-between font-extrabold text-[10.5px] text-[#5c210e]">
              <span>{s.name}</span>
              <span className="text-amber-800">{t(s.type, lang)}</span>
            </div>
            <div className="text-[10px] text-amber-950/85 mt-0.5 leading-snug">{s.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

const GearSlotModalBody: React.FC<{
  ninjaUid: number;
  ninjaName: string;
  slot: GearSlot;
  equippedItem?: GearInstance;
  inventoryItems: GearInstance[];
  copper: number;
  forgeStones: number;
  lang: Lang;
  onUpdateState: (updater: (prev: GameState) => GameState) => void;
  onToast: (msg: string) => void;
  onCloseModal: () => void;
}> = ({
  ninjaUid,
  ninjaName,
  slot,
  equippedItem,
  inventoryItems,
  copper,
  forgeStones,
  lang,
  onUpdateState,
  onToast,
  onCloseModal,
}) => {
  const [curEquipped, setCurEquipped] = useState<GearInstance | undefined>(equippedItem);
  const [curCopper, setCurCopper] = useState(copper);
  const [curStones, setCurStones] = useState(forgeStones);
  const slotMeta = GEAR_SLOT_META[slot];
  const matchingInv = [...inventoryItems]
    .filter((g) => g.slot === slot)
    .sort((a, b) => calcGearItemStats(b).cp - calcGearItemStats(a).cp);

  const handleUpgradeEquipped = () => {
    if (!curEquipped) return;
    if (curEquipped.level >= 30) {
      return onToast(lang === 'uk' ? 'Максимальний рівень спорядження (30)!' : 'Gear reached Max Lv.30!');
    }
    const cost = calcGearUpgradeCost(curEquipped.level);
    if (curCopper < cost.copper) {
      return onToast(lang === 'uk' ? `Потрібно ${fmtNum(cost.copper)} Міді!` : `Need ${fmtNum(cost.copper)} Copper!`);
    }
    if (curStones < cost.stones) {
      return onToast(
        lang === 'uk'
          ? `Потрібно ${cost.stones} Каменів спорядження! (Збирайте в Тренуванні)`
          : `Need ${cost.stones} Forge Stones! (Farm in Training)`
      );
    }
    sfx.coin();
    const upgraded: GearInstance = { ...curEquipped, level: curEquipped.level + 1 };
    setCurEquipped(upgraded);
    setCurCopper((c) => c - cost.copper);
    setCurStones((s) => s - cost.stones);
    onUpdateState((prev) => ({
      ...prev,
      player: {
        ...prev.player,
        gold: Math.max(0, prev.player.gold - cost.copper),
        forgeStones: Math.max(0, (prev.player.forgeStones || 0) - cost.stones),
      },
      ninjas: prev.ninjas.map((x) =>
        x.uid === ninjaUid
          ? {
              ...x,
              equippedGear: {
                ...(x.equippedGear || {}),
                [slot]: upgraded,
              },
            }
          : x
      ),
    }));
    onToast(`${t(upgraded.name, lang)} -> Lv.${upgraded.level}!`);
  };

  const handleUnequip = () => {
    if (!curEquipped) return;
    sfx.tap();
    const removed = curEquipped;
    onUpdateState((prev) => ({
      ...prev,
      ninjas: prev.ninjas.map((x) => {
        if (x.uid !== ninjaUid) return x;
        const nextEq = { ...(x.equippedGear || {}) };
        delete nextEq[slot];
        return { ...x, equippedGear: nextEq };
      }),
      gearInventory: [removed, ...(prev.gearInventory || [])],
    }));
    onCloseModal();
    onToast(
      lang === 'uk'
        ? `📥 ${t(removed.name, lang)} знято в інвентар!`
        : `📥 Unequipped ${removed.name} to Inventory!`
    );
  };

  const handleEquipFromInv = (targetGear: GearInstance) => {
    sfx.coin();
    onUpdateState((prev) => {
      const nextInv = (prev.gearInventory || []).filter((g) => g.gid !== targetGear.gid);
      if (curEquipped) nextInv.unshift(curEquipped);
      return {
        ...prev,
        gearInventory: nextInv,
        ninjas: prev.ninjas.map((x) =>
          x.uid === ninjaUid
            ? {
                ...x,
                equippedGear: {
                  ...(x.equippedGear || {}),
                  [slot]: targetGear,
                },
              }
            : x
        ),
      };
    });
    onCloseModal();
    onToast(
      lang === 'uk'
        ? `✅ Одягнено: ${t(targetGear.name, lang)} на ${ninjaName}!`
        : `✅ Equipped ${targetGear.name} on ${ninjaName}!`
    );
  };

  const eqStats = curEquipped ? calcGearItemStats(curEquipped) : null;
  const upCost = curEquipped ? calcGearUpgradeCost(curEquipped.level) : null;

  return (
    <div className="space-y-2.5 text-xs">
      <div className="flex items-center justify-between bg-[#231814] text-amber-100 border border-[#8c5d30] rounded-xl px-2.5 py-1.5 text-[10.5px] font-num">
        <span>🔨 {lang === 'uk' ? 'Камені спорядж.:' : 'Forge Stones:'} <b className="text-[#ffd966]">{curStones}</b></span>
        <span>🪙 {lang === 'uk' ? 'Мідь:' : 'Copper:'} <b className="text-[#ffd966]">{fmtNum(curCopper)}</b></span>
      </div>

      {curEquipped && eqStats && upCost ? (
        <div className="bg-[radial-gradient(circle_at_center,#4a1b14_0%,#1c0a08_100%)] text-white border-2 border-[#f7c948] rounded-xl p-2.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className={`w-11 h-11 rounded-xl bg-black/55 border-2 ${GEAR_QUALITY_STYLE[curEquipped.quality].border} flex items-center justify-center p-1 shrink-0 overflow-hidden`}>
                <GearIconView icon={curEquipped.icon} fallback={slotMeta.icon} size={36} />
              </div>
              <div className="min-w-0">
                <div className="font-extrabold text-xs text-[#ffd966] truncate">{t(curEquipped.name, lang)}</div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className={`px-1.5 py-0.2 rounded text-[8.5px] font-black ${GEAR_QUALITY_STYLE[curEquipped.quality].badge}`}>
                    {t(curEquipped.quality, lang)}
                  </span>
                  <span className="text-[10px] font-num font-black text-emerald-300">Lv.{curEquipped.level}/30</span>
                </div>
              </div>
            </div>
            <div className="text-right font-num text-[10px] font-black text-amber-200 shrink-0">
              ⚔️ +{fmtNum(eqStats.cp)}
            </div>
          </div>

          <div className="grid grid-cols-4 gap-1 bg-black/45 rounded-lg p-1.5 text-center font-num text-[9.5px]">
            <div><span className="text-stone-400">{t('ATK', lang)}</span><div className="font-black text-red-300">+{fmtNum(eqStats.atk)}</div></div>
            <div><span className="text-stone-400">{t('HP', lang)}</span><div className="font-black text-emerald-300">+{fmtNum(eqStats.hp)}</div></div>
            <div><span className="text-stone-400">{t('DEF', lang)}</span><div className="font-black text-amber-200">+{fmtNum(eqStats.def)}</div></div>
            <div><span className="text-stone-400">{t('SPD', lang)}</span><div className="font-black text-sky-300">+{eqStats.spd}</div></div>
          </div>

          {/* 3-in-1 Synthesis Check for Equipped item or matching inventory */}
          {(() => {
            const synthCheck = canSynthesize3to1(curEquipped.templateId, inventoryItems);
            if (!synthCheck.nextTemplate) return null;
            return (
              <div className="bg-[#241410] border border-amber-500/50 rounded-lg p-2 flex items-center justify-between gap-2">
                <div className="text-[10px] leading-tight min-w-0">
                  <div className="text-amber-300 font-extrabold flex items-center gap-1">
                    <span>✨ {lang === 'uk' ? 'Синтез 3-в-1' : '3-in-1 Forge'}</span>
                    <span className="text-stone-400">({synthCheck.count}/3)</span>
                  </div>
                  <div className="text-[9px] text-stone-300 truncate mt-0.5">
                    3x ➔ 1x {t(synthCheck.nextTemplate.name, lang)}
                  </div>
                </div>
                <button
                  onClick={() => {
                    if (!synthCheck.canSynth) {
                      return onToast(
                        lang === 'uk'
                          ? `Потрібно 3 однакових ${t(curEquipped.name, lang)} в інвентарі (зараз ${synthCheck.count}/3)!`
                          : `Need 3 identical ${curEquipped.name} in inventory (currently ${synthCheck.count}/3)!`
                      );
                    }
                    sfx.coin();
                    let createdName = '';
                    onUpdateState((prev) => {
                      const res = synthesize3to1(curEquipped.templateId, prev.gearInventory || [], prev.nextGearId || 300);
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
                          ? `✨ Покращено 3-в-1: створено ${t(createdName, lang)}!`
                          : `✨ 3-in-1 Upgrade: Created ${createdName}!`
                      );
                    }
                  }}
                  className={`px-2 py-1 rounded text-[9.5px] font-extrabold border shrink-0 ${
                    synthCheck.canSynth
                      ? 'bg-gradient-to-r from-amber-500 to-orange-500 border-amber-200 text-black active:scale-95 shadow'
                      : 'bg-stone-800 border-stone-600 text-stone-400'
                  }`}
                >
                  {lang === 'uk' ? 'Покращити (3 шт)' : 'Upgrade (3x)'}
                </button>
              </div>
            );
          })()}

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleUnequip}
              className="min-h-[38px] rounded-lg bg-gradient-to-b from-[#e03e36] to-[#8c1711] border border-[#ffd86b] text-white font-extrabold text-[11px] active:scale-95"
            >
              📥 {t('Unequip to Bag', lang)}
            </button>
            <button
              onClick={handleUpgradeEquipped}
              className="min-h-[38px] rounded-lg bg-gradient-to-b from-[#479bff] to-[#1c58b3] border border-[#ffd86b] text-white font-extrabold text-[11px] active:scale-95"
            >
              🔨 {t('Enhance', lang)} ({upCost.stones}·{fmtNum(upCost.copper)})
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-[#fff8ea] border-2 border-dashed border-[#cbb68f] rounded-xl p-3 text-center text-[11px] font-bold text-amber-900">
          {slotMeta.icon} {t(slotMeta.label, lang)} · {t('Slot Empty — Select gear from Inventory below', lang)}
        </div>
      )}

      <div className="space-y-1.5">
        <div className="font-extrabold text-[11px] text-[#5c210e] flex items-center justify-between">
          <span>🎒 {t('Inventory', lang)} · {t(slotMeta.label, lang)} ({matchingInv.length})</span>
        </div>
        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-0.5">
          {matchingInv.map((g) => {
            const gs = calcGearItemStats(g);
            const itemSynth = canSynthesize3to1(g.templateId, inventoryItems);
            return (
              <div
                key={g.gid}
                className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2 flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div className={`w-10 h-10 rounded-lg bg-[#1e1512] border-2 ${GEAR_QUALITY_STYLE[g.quality].border} flex items-center justify-center p-0.5 shrink-0 overflow-hidden`}>
                    <GearIconView icon={g.icon} fallback={slotMeta.icon} size={32} />
                  </div>
                  <div className="min-w-0">
                    <div className="font-extrabold text-[11px] text-[#2b190d] truncate">
                      {t(g.name, lang)} <span className="font-num text-amber-800">Lv.{g.level}</span>
                    </div>
                    <div className="text-[9px] font-num text-stone-700 truncate">
                      ⚔️+{fmtNum(gs.cp)} · {t('ATK', lang)}+{fmtNum(gs.atk)} · {t('HP', lang)}+{fmtNum(gs.hp)}
                    </div>
                    {itemSynth.nextTemplate && (
                      <div className="text-[8.5px] text-amber-800 font-bold truncate">
                        ✨ 3x ➔ {t(itemSynth.nextTemplate.name, lang)} ({itemSynth.count}/3)
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex flex-col gap-1 shrink-0">
                  <button
                    onClick={() => handleEquipFromInv(g)}
                    className="px-2.5 py-1 rounded-lg bg-gradient-to-b from-[#48c958] to-[#247d2f] border border-[#ffd86b] text-white text-[10px] font-extrabold active:scale-95"
                  >
                    {curEquipped ? t('Swap', lang) : t('Equip', lang)}
                  </button>
                  {itemSynth.canSynth && (
                    <button
                      onClick={() => {
                        sfx.coin();
                        let createdName = '';
                        onUpdateState((prev) => {
                          const res = synthesize3to1(g.templateId, prev.gearInventory || [], prev.nextGearId || 300);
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
                      }}
                      className="px-2 py-0.5 rounded bg-gradient-to-r from-amber-500 to-orange-500 border border-amber-200 text-black text-[8.5px] font-extrabold active:scale-95"
                    >
                      {lang === 'uk' ? '3➔1 Синтез' : '3➔1 Forge'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          {matchingInv.length === 0 && (
            <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-3 text-center text-[10.5px] text-amber-900/75">
              {lang === 'uk'
                ? 'У рюкзаку немає вільного спорядження для цього слоту. Проходьте Тренування для дропу!'
                : 'No unequipped gear for this slot in Bag. Clear Training stages to drop gear!'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const AstrolabeModalBody: React.FC<{
  ninja: NinjaInstance;
  ninjaName: string;
  lang: Lang;
  onUpdateState: (updater: (prev: GameState) => GameState) => void;
  onToast: (msg: string) => void;
  onCloseModal: () => void;
}> = ({ ninja, ninjaName, lang, onUpdateState, onToast, onCloseModal }) => {
  const [lv, setLv] = useState(ninja.astrolabeLv || 1);
  const [showComboPreview, setShowComboPreview] = useState(false);

  const grade = lv >= 15 ? 3 : lv >= 10 ? 2 : lv >= 5 ? 1 : 0;
  const maxForGrade = Math.min(15, (grade + 1) * 5);
  const atkBonus = lv * 1450;
  const hpBonus = lv * 18200;
  const spdBonus = lv * 6;
  const defBonus = lv * 190;
  const critBonus = Math.min(18, Math.floor(lv * 1.1));
  const critResBonus = Math.min(15, Math.floor(lv * 0.9));

  const slots = [
    { gradeReq: 1, name: 'Crimson Gem', rune: '🔴', stat: 'ATK +4%' },
    { gradeReq: 2, name: 'Azure Gem', rune: '🔵', stat: 'HP +5%' },
    { gradeReq: 3, name: 'Amber Gem', rune: '🟡', stat: 'SPD +24' },
    { gradeReq: 4, name: 'Void Gem', rune: '🟣', stat: 'Crit +5%' },
  ];

  const handleLevelUp = (explore: boolean) => {
    if (lv >= 15) return onToast(`${ninjaName}'s Astrolabe is already Grade 3 Lv.15 (Max)!`);
    sfx.ultimate();
    const nextLv = Math.min(15, lv + (explore ? 2 : 1));
    setLv(nextLv);
    onUpdateState((p) => ({
      ...p,
      ninjas: p.ninjas.map((x) => (x.uid === ninja.uid ? { ...x, astrolabeLv: nextLv } : x)),
      workshopPower: p.workshopPower + (explore ? 18000 : 9500),
    }));
    onToast(
      explore
        ? `Gem Exploration unlocked Grade ${nextLv >= 15 ? 3 : nextLv >= 10 ? 2 : nextLv >= 5 ? 1 : 0} Lv.${nextLv}!`
        : `Astrolabe raised to Lv.${nextLv}!`
    );
  };

  return (
    <div className="space-y-2.5 text-xs">
      <div className="bg-[radial-gradient(circle_at_center,#4a1b16_0%,#190b0a_100%)] text-white border-2 border-[#f7c948] rounded-xl p-3 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="font-display font-black text-xs text-[#ffd966]">
            Grade {grade} · Lv.{lv}/{maxForGrade}
          </span>
          <span className="text-[10px] font-num bg-black/60 border border-[#f7c948]/70 px-2 py-0.5 rounded-full text-amber-200">
            {lv >= 15 ? 'MAX GRADE 3' : `Next Grade: Lv.${maxForGrade}`}
          </span>
        </div>

        {/* 4 Corner Gem Slots around Central Astrolabe Core */}
        <div className="grid grid-cols-3 gap-2 items-center">
          <div className="space-y-2">
            {[slots[0], slots[2]].map((sl) => {
              const unlocked = grade >= sl.gradeReq;
              return (
                <div
                  key={sl.name}
                  className={`rounded-lg p-1.5 border text-center ${
                    unlocked ? 'bg-red-950/60 border-[#f7c948]' : 'bg-black/55 border-stone-600 text-stone-400'
                  }`}
                >
                  <div className="text-sm">{unlocked ? sl.rune : '🔒'}</div>
                  <div className="text-[8.5px] font-extrabold truncate">
                    {unlocked ? sl.stat : `${sl.gradeReq}-grade`}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="aspect-square rounded-full border-2 border-[#f7c948] bg-[radial-gradient(circle,#7d2718_0%,#210a08_75%)] flex flex-col items-center justify-center shadow-[0_0_16px_rgba(247,201,72,0.35)]">
            <GameSvgIcon id="star_stone" size={28} />
            <span className="text-[9px] font-num font-black text-[#ffd966] mt-0.5">Lv.{lv}</span>
          </div>

          <div className="space-y-2">
            {[slots[1], slots[3]].map((sl) => {
              const unlocked = grade >= sl.gradeReq;
              return (
                <div
                  key={sl.name}
                  className={`rounded-lg p-1.5 border text-center ${
                    unlocked ? 'bg-red-950/60 border-[#f7c948]' : 'bg-black/55 border-stone-600 text-stone-400'
                  }`}
                >
                  <div className="text-sm">{unlocked ? sl.rune : '🔒'}</div>
                  <div className="text-[8.5px] font-extrabold truncate">
                    {unlocked ? sl.stat : `${sl.gradeReq}-grade`}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Base Attributes */}
      <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2.5 space-y-1">
        <div className="font-extrabold text-[#5c210e] text-[11px]">{t('Base Attribute', lang)}</div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10.5px] font-num">
          <div className="flex justify-between"><span>{t('ATK', lang)}</span><b className="text-red-700">+{fmtNum(atkBonus)}</b></div>
          <div className="flex justify-between"><span>{t('HP', lang)}</span><b className="text-emerald-700">+{fmtNum(hpBonus)}</b></div>
          <div className="flex justify-between"><span>{t('SPD', lang)}</span><b className="text-blue-700">+{spdBonus}</b></div>
          <div className="flex justify-between"><span>{t('DEF', lang)}</span><b>+{fmtNum(defBonus)}</b></div>
          <div className="flex justify-between"><span>{t('Crit', lang)}</span><b>+{critBonus}%</b></div>
          <div className="flex justify-between"><span>{t('Crit RES', lang)}</span><b>+{critResBonus}%</b></div>
        </div>
      </div>

      {/* Combination Attribute */}
      <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2.5 space-y-1">
        <div className="flex items-center justify-between">
          <span className="font-extrabold text-[#5c210e] text-[11px]">{t('Combination Attribute', lang)}</span>
          <button
            onClick={() => {
              sfx.tap();
              setShowComboPreview((v) => !v);
            }}
            className="px-2 py-0.5 rounded bg-amber-800 text-white text-[9.5px] font-bold"
          >
            {showComboPreview ? t('Hide Preview', lang) : t('Preview', lang)}
          </button>
        </div>
        <div className="text-[10.5px] font-num text-amber-950">
          {t('HP', lang)} +4% · {t('Crit', lang)} +5% · {lang === 'uk' ? 'Активні самоцвіти:' : 'Active Gems:'} <b>{Math.min(4, grade)}/4</b>
        </div>
        {showComboPreview && (
          <div className="text-[10px] text-amber-900/85 bg-[#f3e4c6] rounded-lg p-1.5 mt-1">
            <b>2-Gem Set:</b> HP +4% · <b>3-Gem Set:</b> Crit +5% · <b>4-Gem Set:</b> Resonance DMG +12% &amp; Control Immunity 1st Turn
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-[10.5px] font-num font-bold px-1">
        <span className="flex items-center gap-1">
          <GameSvgIcon id="spirit_essence" size={14} /> Spirit Essence: 400
        </span>
        <span className="flex items-center gap-1">
          <GameSvgIcon id="star_stone" size={14} /> Star Stone: {grade >= 2 ? 15 : 10}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        <button
          onClick={() => {
            sfx.tap();
            setLv(1);
            onUpdateState((p) => ({
              ...p,
              ninjas: p.ninjas.map((x) => (x.uid === ninja.uid ? { ...x, astrolabeLv: 1 } : x)),
            }));
            onToast(lang === 'uk' ? 'Астролябію скинуто!' : 'Astrolabe reset to Grade 0 Lv.1 & materials refunded!');
          }}
          className="min-h-[38px] rounded-lg bg-stone-700 text-white font-extrabold text-[11px]"
        >
          {t('Reset', lang)}
        </button>
        <button
          onClick={() => handleLevelUp(false)}
          className="min-h-[38px] rounded-lg bg-gradient-to-b from-[#48c958] to-[#247d2f] border border-[#ffd86b] text-white font-extrabold text-[11px]"
        >
          {t('Level Up', lang)}
        </button>
        <button
          onClick={() => {
            handleLevelUp(true);
            onCloseModal();
          }}
          className="min-h-[38px] rounded-lg bg-gradient-to-b from-[#479bff] to-[#1c58b3] border border-[#ffd86b] text-white font-extrabold text-[10.5px]"
        >
          {t('Gem Exploration', lang)}
        </button>
      </div>
    </div>
  );
};

const TalentModalBody: React.FC<{
  ninja: NinjaInstance;
  slotIdx: number;
  currentTalent: string;
  talents: string[];
  lang: Lang;
  onUpdateState: (updater: (prev: GameState) => GameState) => void;
  onToast: (msg: string) => void;
  onCloseModal: () => void;
}> = ({ ninja, slotIdx, currentTalent, talents, lang, onUpdateState, onToast, onCloseModal }) => {
  const [roleFilter, setRoleFilter] = useState<'ALL' | TalentRoleCategory>('ALL');
  const activeDef = SENIOR_TALENTS.find((t) => t.name === currentTalent);
  const filteredTalents = SENIOR_TALENTS.filter(
    (t) => roleFilter === 'ALL' || t.roles.includes(roleFilter)
  );

  const equipTalent = (newName: string) => {
    sfx.coin();
    const updated = [...talents];
    updated[slotIdx] = newName;
    onUpdateState((p) => ({
      ...p,
      ninjas: p.ninjas.map((x) => (x.uid === ninja.uid ? { ...x, talents: updated } : x)),
      workshopPower: p.workshopPower + 8000,
    }));
    onCloseModal();
    onToast(`Equipped ${newName} in Talent Slot #${slotIdx + 1}!`);
  };

  return (
    <div className="space-y-2.5 text-xs">
      <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2.5">
        <div className="flex items-center justify-between">
          <div className="font-extrabold text-sm text-[#5c210e]">{currentTalent}</div>
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-800 text-white">
            Slot #{slotIdx + 1} · Lv.3
          </span>
        </div>
        <div className="text-[11px] text-amber-900/85 mt-1">
          {activeDef ? activeDef.desc : 'Increases squad combat effectiveness by +18%.'}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        <button
          onClick={() => {
            sfx.tap();
            onCloseModal();
            onToast(`${currentTalent} ${lang === 'uk' ? 'забуто.' : 'forgotten.'}`);
          }}
          className="min-h-[36px] rounded-lg bg-red-700 text-white font-extrabold text-[11px]"
        >
          {t('Forget Skill', lang)}
        </button>
        <button
          onClick={() => {
            sfx.coin();
            onCloseModal();
            onToast(`${lang === 'uk' ? 'Витягнуто' : 'Extracted'} ${currentTalent}!`);
          }}
          className="min-h-[36px] rounded-lg bg-amber-700 text-white font-extrabold text-[11px]"
        >
          {t('Extract Skill', lang)}
        </button>
        <button
          onClick={() => {
            sfx.ultimate();
            onUpdateState((p) => ({ ...p, workshopPower: p.workshopPower + 12000 }));
            onCloseModal();
            onToast(`${currentTalent} ${t('Upgraded!', lang)} (+12K)`);
          }}
          className="min-h-[36px] rounded-lg bg-gradient-to-b from-[#48c958] to-[#247d2f] text-white font-extrabold text-[11px]"
        >
          {t('Level Up', lang)}
        </button>
      </div>

      <div className="border-t border-[#cbb68f] pt-2 space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="font-extrabold text-[11px] text-[#5c210e]">Swap Senior Talent (Lv.3)</span>
          <span className="text-[9.5px] text-amber-900/75">P. = Physical · M. = Mage</span>
        </div>
        <div className="flex gap-1 overflow-x-auto no-scrollbar">
          {(['ALL', 'DPS', 'Healer', 'CC', 'Tank'] as const).map((r) => (
            <button
              key={r}
              onClick={() => {
                sfx.tap();
                setRoleFilter(r);
              }}
              className={`px-2 py-1 rounded-full text-[10px] font-extrabold border shrink-0 ${
                roleFilter === r
                  ? 'bg-[#5a3818] text-[#f7c948] border-[#f7c948]'
                  : 'bg-[#fff8ea] text-[#5c210e] border-[#cbb68f]'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
        <div className="max-h-40 overflow-y-auto space-y-1 pr-0.5">
          {filteredTalents.map((tal) => {
            const isEquipped = tal.name === currentTalent;
            return (
              <button
                key={tal.name}
                onClick={() => equipTalent(tal.name)}
                className={`w-full text-left rounded-lg p-2 border transition-colors ${
                  isEquipped
                    ? 'bg-amber-100 border-amber-600'
                    : 'bg-[#fff8ea] border-[#cbb68f] hover:bg-amber-50'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-extrabold text-[11px]">{tal.name} {isEquipped && '✓'}</span>
                  <span className="text-[9px] font-bold text-amber-800">{tal.roles.join(' / ')}</span>
                </div>
                <div className="text-[10px] text-amber-900/80 leading-snug mt-0.5">{tal.desc}</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface NinjaScreensProps {
  state: GameState;
  selectedUid: number;
  onSelectNinja: (uid: number) => void;
  onNavigate: (screen: ScreenName) => void;
  onUpdateState: (updater: (prev: GameState) => GameState) => void;
  onToast: (msg: string) => void;
  onOpenModal: (title: string, content: React.ReactNode) => void;
  onCloseModal: () => void;
}

export const NinjaHubScreen: React.FC<NinjaScreensProps> = ({
  state,
  onSelectNinja,
  onNavigate,
  onUpdateState,
  onToast,
  onOpenModal,
  onCloseModal,
}) => {
  const lang = state.lang || 'uk';
  const [hubTab, setHubTab] = useState<'roster' | 'gallery' | 'summons' | 'soul'>('roster');
  const [factionFilter, setFactionFilter] = useState<'ALL' | FactionType>('ALL');
  const [galleryMode, setGalleryMode] = useState<'shinobi' | 'items'>('shinobi');
  const [galleryPreviewLv, setGalleryPreviewLv] = useState<1 | 175 | 255 | 370>(255);
  const [summonSubTab, setSummonSubTab] = useState<'summoning' | 'support' | 'array' | 'summon'>('support');
  const [activeSoulFaction, setActiveSoulFaction] = useState<FactionType>('Rogue');

  const rosterList = state.ninjas.filter(
    (n) => factionFilter === 'ALL' || TEMPLATES.find((t) => t.id === n.tid)?.faction === factionFilter
  );

  const galleryList = TEMPLATES.filter(
    (t) => factionFilter === 'ALL' || t.faction === factionFilter
  );

  const tabLabels: Record<typeof hubTab, string> = {
    roster: t('Ninja', lang),
    gallery: t('Gallery', lang),
    summons: t('Summons', lang),
    soul: t('Soul', lang),
  };

  const openAnimalStarUp = (animalId: string) => {
    const a = ANIMAL_SUMMONS.find((x) => x.id === animalId) || ANIMAL_SUMMONS[0];
    sfx.tap();
    onOpenModal(
      `Star-Up · ${a.name}`,
      <div className="space-y-3 text-xs">
        <div className="flex items-center gap-3 bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2.5">
          <div className="w-12 h-12 rounded-xl bg-[#2a1d17] border border-[#f7c948] overflow-hidden shrink-0">
            <SummonArt id={a.id} size={48} fallbackEmoji={a.icon} className="w-full h-full" />
          </div>
          <div className="flex-1">
            <div className="font-extrabold text-sm">{a.name}</div>
            <div className="text-amber-700 font-bold">{'★'.repeat(a.stars)}</div>
            <div className="text-[10.5px] text-amber-900/75 font-num">
              SPD {a.spd} · HP {fmtNum(a.hp)} · DEF {a.def} · ATK {fmtNum(a.atk)}
            </div>
          </div>
        </div>
        <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2.5 leading-relaxed">
          <div className="font-extrabold text-amber-900 mb-0.5">Summon Skill</div>
          <p>{a.skillDesc}</p>
        </div>
        <div className="flex items-center justify-between text-[11px] font-num font-bold">
          <span>Summons Soul Orb</span>
          <span className="text-amber-800">{state.player.summonOrbs}/20</span>
        </div>
        <button
          onClick={() => {
            if (state.player.summonOrbs < 20) return onToast('Need 20 Summons Soul Orbs!');
            sfx.ultimate();
            onUpdateState((p) => ({
              ...p,
              player: { ...p.player, summonOrbs: p.player.summonOrbs - 20 },
              workshopPower: p.workshopPower + 18000,
            }));
            onCloseModal();
            onToast(`${a.name} Star-Up complete! (+18K CP)`);
          }}
          className="w-full min-h-[42px] rounded-xl bg-gradient-to-b from-[#48c958] to-[#247d2f] border border-[#ffd86b] text-white font-extrabold"
        >
          Star-Up (20 Soul Orbs)
        </button>
      </div>
    );
  };

  const openSoulModal = (f: FactionType) => {
    const lv = state.souls[f];
    onOpenModal(
      `${FACTIONS[f].icon} ${f} Soul Lv.${lv}`,
      <div className="space-y-3 text-xs font-num">
        <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-3 space-y-1">
          <div className="flex justify-between">
            <span>HP Bonus</span>
            <b className="text-emerald-700">+{fmtNum(lv * 1678)}</b>
          </div>
          <div className="flex justify-between">
            <span>ATK Bonus</span>
            <b className="text-red-700">+{fmtNum(lv * 127)}</b>
          </div>
        </div>
        <button
          onClick={() => {
            if (state.player.gold < 25000) return onToast('Need 25K Copper!');
            sfx.coin();
            onUpdateState((p) => ({
              ...p,
              player: { ...p.player, gold: p.player.gold - 25000 },
              souls: { ...p.souls, [f]: p.souls[f] + 1 },
            }));
            onCloseModal();
            onToast(`${f} Soul ascended to Lv.${lv + 1}!`);
          }}
          className="w-full min-h-[42px] rounded-xl bg-gradient-to-b from-[#ff962e] to-[#b84a0b] border border-[#ffd86b] text-white font-extrabold"
        >
          Ascend (25K Copper)
        </button>
      </div>
    );
  };

  const currentSoulLv = state.souls[activeSoulFaction];

  return (
    <div className="flex flex-col h-full bg-[#f3e4c6] text-[#2b190d] overflow-hidden">
      <div className="flex items-center bg-[#231814] border-b-2 border-[#8c5d30] overflow-x-auto no-scrollbar shrink-0">
        {(['roster', 'gallery', 'summons', 'soul'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => {
              sfx.tap();
              setHubTab(tab);
            }}
            className={`flex-1 min-w-[58px] min-h-[40px] px-2 text-[11px] font-extrabold border-b-3 whitespace-nowrap transition-colors ${
              hubTab === tab
                ? 'text-[#f7c948] bg-[#f7c948]/15 border-[#f7c948]'
                : 'text-[#c2b092] border-transparent'
            }`}
          >
            {tabLabels[tab]}
          </button>
        ))}
        <button
          onClick={() => {
            sfx.tap();
            onNavigate('lineup');
          }}
          className="mr-1.5 my-1 px-2.5 py-1.5 rounded-lg bg-gradient-to-b from-[#ff962e] to-[#b84a0b] border border-[#ffd86b] text-white text-[11px] font-extrabold whitespace-nowrap shrink-0 active:scale-95"
        >
          {t('⚔️ Lineup', lang)}
        </button>
      </div>

      {(hubTab === 'roster' || hubTab === 'gallery') && (
        <>
          <div className="flex items-center justify-between gap-1.5 px-2 py-1.5 bg-[#2c2019] border-b border-[#59412b] shrink-0">
            <div className="flex gap-1 overflow-x-auto no-scrollbar flex-1">
              {(['ALL', 'Union', 'Shippu', 'Rogue', 'Kage', 'Awakened', 'Super'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => {
                    sfx.tap();
                    setFactionFilter(f);
                  }}
                  className={`min-h-[28px] px-2 rounded-full border text-[10px] font-extrabold whitespace-nowrap shrink-0 ${
                    factionFilter === f
                      ? 'border-[#f7c948] bg-[#5a3818] text-[#f7c948]'
                      : 'border-[#785937] bg-[#1a120e] text-white'
                  }`}
                >
                  {f === 'ALL' ? t('All', lang) : `${FACTIONS[f].icon} ${tFaction(f, lang)}`}
                </button>
              ))}
            </div>
            {hubTab === 'roster' ? (
              <span className="text-[10px] font-num font-black text-[#f7c948] bg-black/60 border border-[#8c5d30] rounded-full px-2 py-0.5 shrink-0">
                {state.ninjas.length + 252}/450 +
              </span>
            ) : (
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => {
                    sfx.tap();
                    setGalleryMode((m) => (m === 'shinobi' ? 'items' : 'shinobi'));
                  }}
                  className="text-[10px] font-extrabold text-white bg-gradient-to-b from-[#479bff] to-[#1c58b3] border border-[#ffd86b] rounded-full px-2 py-0.5"
                >
                  {galleryMode === 'shinobi' ? t('⚔️ Items & Acc', lang) : t('🥷 Shinobi', lang)}
                </button>
              </div>
            )}
          </div>

          {hubTab === 'gallery' && (
            <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-[#231814] border-b border-[#8c5d30] text-white shrink-0">
              <span className="text-[10px] font-extrabold text-[#f7c948] whitespace-nowrap">
                {galleryMode === 'shinobi' ? t('Library Level:', lang) : t('Gear / Acc Lv:', lang)}
              </span>
              <div className="flex gap-1">
                {([
                  [1, 'Lv.1'],
                  [175, 'Lv.175'],
                  [255, 'Lv.255'],
                  [370, 'Lv.370'],
                ] as const).map(([lv, label]) => (
                  <button
                    key={lv}
                    onClick={() => {
                      sfx.tap();
                      setGalleryPreviewLv(lv);
                    }}
                    className={`px-2 py-0.5 rounded text-[9.5px] font-num font-extrabold border ${
                      galleryPreviewLv === lv
                        ? 'bg-[#f7c948] text-[#2b190d] border-[#fff3b0]'
                        : 'bg-black/60 text-stone-300 border-stone-600'
                    }`}
                  >
                    {t(label, lang)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {hubTab === 'gallery' && galleryMode === 'items' ? (
            <div className="p-2.5 space-y-2 overflow-y-auto flex-1 content-start">
              {LIBRARY_ITEMS.map((item) => {
                const effectiveLv = galleryPreviewLv === 370 ? 255 : galleryPreviewLv;
                const st = calcLibraryItemStats(item, effectiveLv);
                return (
                  <div
                    key={item.id}
                    className="bg-[#fff8ea] border-2 border-[#b58442] rounded-xl p-2.5 flex items-center justify-between gap-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-11 h-11 rounded-xl bg-gradient-to-b from-[#3c2c22] to-[#1f1612] border border-[#f7c948] flex items-center justify-center text-2xl shrink-0">
                        {item.icon}
                      </div>
                      <div className="min-w-0">
                        <div className="font-extrabold text-xs text-[#5c210e] truncate">
                          {item.name} <span className="text-[9.5px] font-num text-amber-800">Lv.{effectiveLv}</span>
                        </div>
                        <div className="text-[10px] font-bold text-amber-700">
                          {item.slot} · {item.rarity}
                        </div>
                        <div className="text-[9.5px] text-amber-950/80 truncate">{item.perk}</div>
                      </div>
                    </div>
                    <div className="text-right font-num shrink-0 space-y-0.5">
                      <div className="text-[10.5px] font-black text-red-700">⚔️ +{fmtNum(st.cp)}</div>
                      <div className="text-[9px] text-stone-700">
                        ATK +{fmtNum(st.atk)} · HP +{fmtNum(st.hp)}
                      </div>
                      <div className="text-[9px] text-blue-800">
                        DEF +{fmtNum(st.def)} · SPD +{st.spd}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-2 p-2.5 overflow-y-auto flex-1 content-start">
              {hubTab === 'roster'
                ? rosterList.map((n) => {
                    const tplItem = TEMPLATES.find((x) => x.id === n.tid) || TEMPLATES[0];
                    const unitCP = calcNinjaCP(tplItem, n.level, n.stars, n.adv, n.gearLevel || 1, n.astrolabeLv || 1, n.skillLevels, n.talents, n.equippedGear, n.skillBonusLevels, n.ultimateAwakened);
                    return (
                      <button
                        key={n.uid}
                        onClick={() => {
                          sfx.tap();
                          onSelectNinja(n.uid);
                          onNavigate('detail');
                        }}
                        className={`relative bg-gradient-to-b from-[#3c2c22] to-[#1f1612] border-2 ${getStarCardBorder(n.stars)} rounded-lg p-1 text-center text-white active:scale-95 transition-transform`}
                      >
                        <span className="absolute top-1 left-1 z-10 text-[9px] font-extrabold bg-black/80 px-1 rounded font-num">
                          {n.level}
                        </span>
                        <span className="absolute top-1 right-1 z-10 text-[10px]">
                          {FACTIONS[tplItem.faction].icon}
                        </span>
                        <div className="w-14 h-14 mx-auto mt-2.5 mb-1 rounded-lg overflow-hidden border border-amber-300/35 bg-[#1a1210]">
                          <ShinobiPortrait id={tplItem.id} size={56} className="w-full h-full" />
                        </div>
                        <div className="text-[9.5px] font-bold truncate">{tName(tplItem.id, tplItem.name, lang)}</div>
                        <div className="text-[8.5px] font-num font-black text-[#ffd966]">
                          ⚔️ {fmtNum(unitCP)}
                        </div>
                        <div className="flex justify-center mt-0.5">
                          <StarTierRow stars={n.stars} compact />
                        </div>
                      </button>
                    );
                  })
                : galleryList.map((tpl) => {
                    const previewStats = calcTemplateStatsAtLevel(tpl, galleryPreviewLv);
                    return (
                      <button
                        key={tpl.id}
                        onClick={() => {
                          sfx.tap();
                          onOpenModal(
                            `${tName(tpl.id, tpl.name, lang)} · ${t('Gallery', lang)}`,
                            <GalleryInspectorBody tpl={tpl} initialLv={galleryPreviewLv} lang={lang} />
                          );
                        }}
                        className={`relative bg-gradient-to-b from-[#3c2c22] to-[#1f1612] border-2 ${getStarCardBorder(previewStats.stars)} rounded-lg p-1 text-center text-white active:scale-95 transition-transform`}
                      >
                        <span className="absolute top-1 left-1 z-10 text-[8.5px] font-black px-1 rounded bg-black/80 text-[#ffd966] font-num">
                          {galleryPreviewLv}
                        </span>
                        <span className="absolute top-1 right-1 z-10 text-[10px]">
                          {FACTIONS[tpl.faction].icon}
                        </span>
                        <div className="w-14 h-14 mx-auto mt-2.5 mb-1 rounded-lg overflow-hidden border border-amber-300/35 bg-[#1a1210]">
                          <ShinobiPortrait id={tpl.id} size={56} className="w-full h-full" />
                        </div>
                        <div className="text-[9.5px] font-bold truncate">{tName(tpl.id, tpl.name, lang)}</div>
                        <div className="text-[8.5px] font-num font-black text-[#ffd966]">
                          ⚔️ {fmtNum(previewStats.cp)}
                        </div>
                        <div className="flex justify-center mt-0.5">
                          <StarTierRow stars={previewStats.stars} compact />
                        </div>
                      </button>
                    );
                  })}
            </div>
          )}
        </>
      )}

      {hubTab === 'summons' && (
        <div className="flex-1 flex flex-col bg-[radial-gradient(circle_at_50%_25%,#4e1b16_0%,#140909_100%)] text-white overflow-hidden">
          <div className="grid grid-cols-4 bg-[#201612] border-b border-[#6e4a27] shrink-0">
            {([
              ['summoning', t('Summoning', lang)],
              ['support', t('Support', lang)],
              ['array', t('Array', lang)],
              ['summon', t('Summon', lang)],
            ] as const).map(([k, label]) => (
              <button
                key={k}
                onClick={() => {
                  sfx.tap();
                  setSummonSubTab(k);
                }}
                className={`py-2 text-[10.5px] font-extrabold border-b-2 ${
                  summonSubTab === k
                    ? 'text-[#f7c948] bg-[#f7c948]/15 border-[#f7c948]'
                    : 'text-stone-400 border-transparent'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {summonSubTab === 'summoning' && (
            <div className="p-3 space-y-2.5 overflow-y-auto flex-1">
              <div className="text-center font-display font-bold text-[#f7c948] text-sm">
                {t('Summoning Beasts Pact', lang)}
              </div>
              {ANIMAL_SUMMONS.map((s) => (
                <button
                  key={s.id}
                  onClick={() => openAnimalStarUp(s.id)}
                  className="w-full bg-[#fff8ea] text-[#2b190d] border border-[#cbb68f] rounded-xl p-2.5 flex items-center justify-between text-left active:scale-[0.99]"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-11 h-11 rounded-lg overflow-hidden border border-[#b58442] shrink-0">
                      <SummonArt id={s.id} size={44} fallbackEmoji={s.icon} />
                    </div>
                  <div>
                      <div className="font-extrabold text-xs">{t(s.name, lang)} ({'★'.repeat(s.stars)})</div>
                      <div className="text-[10px] text-amber-900/75 line-clamp-1">{s.skillDesc}</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-extrabold text-amber-700 shrink-0">{t('Star-Up', lang)} ›</span>
                </button>
              ))}
            </div>
          )}

          {summonSubTab === 'support' && (
            <div className="p-3 flex flex-col justify-between flex-1 overflow-y-auto space-y-2.5">
              <div className="bg-black/55 border border-[#8c5d30] rounded-xl p-3 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-black text-[#f7c948] font-num">{lang === 'uk' ? 'Рейтинг:' : 'Rating:'} 137,737</span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-900/60 border border-[#f7c948] text-[10px] font-bold">
                    {lang === 'uk' ? 'Ранг 5 · Відновлення' : 'Grade 5 · Recovery'}
                  </span>
                </div>
                <div className="flex justify-between text-[11px] font-num text-amber-100">
                  <span>{lang === 'uk' ? 'Рівень підтримки:' : 'Support Level:'} <b>{state.summonSupportLv}/140</b></span>
                  <span>{lang === 'uk' ? 'Сфери:' : 'Orbs:'} <b>{state.player.summonOrbs}</b></span>
                </div>
                <div className="h-2 bg-stone-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 to-yellow-300"
                    style={{ width: `${Math.min(100, Math.round((state.summonSupportLv / 140) * 100))}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {ANIMAL_SUMMONS.slice(0, 4).map((s) => (
                  <button
                    key={s.id}
                    onClick={() => openAnimalStarUp(s.id)}
                    className="bg-gradient-to-b from-[#3c2c22] to-[#1f1612] border-2 border-[#b58442] rounded-xl p-2 text-center active:scale-95"
                  >
                    <div className="w-12 h-12 mx-auto rounded-lg overflow-hidden border border-[#f7c948]/50">
                      <SummonArt id={s.id} size={48} fallbackEmoji={s.icon} />
                    </div>
                    <div className="text-[10px] font-extrabold mt-1 truncate">{t(s.name, lang)}</div>
                    <div className="text-[9px] text-[#ffcf40]">{'★'.repeat(s.stars)}</div>
                  </button>
                ))}
                <div className="bg-black/40 border-2 border-dashed border-stone-600 rounded-xl p-2 flex flex-col items-center justify-center text-stone-400">
                  <span className="text-xl">🔒</span>
                  <span className="text-[9px] font-bold mt-1">{t('Lv.130', lang)}</span>
                </div>
                <div className="bg-black/40 border-2 border-dashed border-stone-600 rounded-xl p-2 flex flex-col items-center justify-center text-stone-400">
                  <span className="text-xl">🔒</span>
                  <span className="text-[9px] font-bold mt-1">{t('Lv.140', lang)}</span>
                </div>
              </div>

              <button
                onClick={() => {
                  if (state.player.gold < 30000) return onToast(lang === 'uk' ? 'Потрібно 30К Міді!' : 'Need 30K Copper!');
                  sfx.coin();
                  onUpdateState((p) => ({
                    ...p,
                    player: { ...p.player, gold: p.player.gold - 30000 },
                    summonSupportLv: Math.min(140, p.summonSupportLv + 1),
                    workshopPower: p.workshopPower + 8500,
                  }));
                  onToast(`${lang === 'uk' ? 'Рівень підтримки:' : 'Support Level:'} ${Math.min(140, state.summonSupportLv + 1)}!`);
                }}
                className="w-full min-h-[42px] rounded-xl bg-gradient-to-b from-[#48c958] to-[#247d2f] border border-[#ffd86b] font-extrabold text-xs"
              >
                {t('Upgrade Support Level (30K Copper)', lang)}
              </button>
            </div>
          )}

          {summonSubTab === 'array' && (
            <div className="p-3 flex flex-col justify-between flex-1 overflow-y-auto space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-extrabold text-[#f7c948]">{t('Active Summoning Array (4 Slots)', lang)}</span>
                <span className="text-[10px] bg-black/60 border border-[#8c5d30] rounded px-2 py-0.5">
                  {t('Attack Order', lang)}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {state.summonArray.map((sid, idx) => {
                  const animal = ANIMAL_SUMMONS.find((a) => a.id === sid) || ANIMAL_SUMMONS[idx];
                  return (
                    <div
                      key={idx}
                      className="bg-gradient-to-b from-[#3c2c22] to-[#1f1612] border-2 border-[#f7c948] rounded-xl p-2.5 flex items-center gap-2.5"
                    >
                      <div className="relative w-12 h-12 shrink-0">
                        <div className="w-12 h-12 rounded-xl overflow-hidden border border-[#f7c948]">
                          <SummonArt id={animal.id} size={48} fallbackEmoji={animal.icon} />
                        </div>
                        <span className="absolute -top-1 -left-1 bg-[#b8251e] text-white text-[9px] font-black px-1 rounded">
                          #{idx + 1}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-extrabold truncate">{t(animal.name, lang)}</div>
                        <div className="text-[9.5px] text-amber-200/80 font-num">{t('ATK', lang)} {fmtNum(animal.atk)}</div>
                        <button
                          onClick={() => openAnimalStarUp(animal.id)}
                          className="mt-1 px-2 py-0.5 rounded bg-amber-700/80 text-[9px] font-bold"
                        >
                          {t('Adjust', lang)}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              <button
                onClick={() => {
                  sfx.tap();
                  onUpdateState((p) => ({
                    ...p,
                    summonArray: [...p.summonArray.slice(1), p.summonArray[0]],
                  }));
                  onToast(lang === 'uk' ? 'Порядок атаки змінено!' : 'Attack Order rotated!');
                }}
                className="w-full min-h-[42px] rounded-xl bg-gradient-to-b from-[#479bff] to-[#1c58b3] border border-[#ffd86b] font-extrabold text-xs"
              >
                {t('Rotate Attack Order', lang)}
              </button>
            </div>
          )}

          {summonSubTab === 'summon' && (
            <div className="p-3 flex flex-col justify-between flex-1 text-center space-y-2.5">
              <div className="flex justify-between text-xs font-num">
                <span>🔮 {lang === 'uk' ? 'Сфери:' : 'Orbs:'} <b>{state.player.summonOrbs}</b></span>
                <span className="text-[#f7c948]">{lang === 'uk' ? 'Всього очок:' : 'Total Points:'} <b>{state.summonPoints}</b></span>
              </div>
              <div className="bg-black/50 border border-[#8c5d30] rounded-xl p-3 space-y-2">
                <div className="text-sm font-display font-black text-[#f7c948]">{t('Animal Summoning', lang)}</div>
                <div className="flex items-center justify-center gap-2.5">
                  {ANIMAL_SUMMONS.slice(0, 3).map((a) => (
                    <div key={a.id} className="w-14 h-14 rounded-xl overflow-hidden border-2 border-[#f7c948] shadow-lg">
                      <SummonArt id={a.id} size={56} fallbackEmoji={a.icon} />
                    </div>
                  ))}
                </div>
                <div className="text-[10.5px] text-amber-100/80">
                  {t('Wish Pool Milestones:', lang)} <b>30</b> / <b>70</b> / <b>120</b>
                </div>
                <div className="h-2 bg-stone-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-orange-500 to-yellow-300"
                    style={{ width: `${Math.min(100, Math.round((state.summonPoints / 120) * 100))}%` }}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => {
                    if (state.player.summonOrbs < 1) return onToast(lang === 'uk' ? 'Потрібна 1 Сфера душі!' : 'Need 1 Summons Soul Orb!');
                    sfx.coin();
                    onUpdateState((p) => ({
                      ...p,
                      player: { ...p.player, summonOrbs: p.player.summonOrbs - 1 },
                      summonPoints: p.summonPoints + 1,
                      workshopPower: p.workshopPower + 2500,
                    }));
                    onToast(lang === 'uk' ? 'Призвано осколок звіра!' : 'Summoned Animal Shard (+1 Total Point, +2.5K CP)!');
                  }}
                  className="min-h-[44px] rounded-xl bg-gradient-to-b from-[#48c958] to-[#247d2f] border border-[#ffd86b] font-extrabold text-xs"
                >
                  {t('1 Times', lang)}
                </button>
                <button
                  onClick={() => {
                    if (state.player.summonOrbs < 10) return onToast(lang === 'uk' ? 'Потрібно 10 Сфер душ!' : 'Need 10 Summons Soul Orbs!');
                    sfx.ultimate();
                    onUpdateState((p) => ({
                      ...p,
                      player: { ...p.player, summonOrbs: p.player.summonOrbs - 10 },
                      summonPoints: p.summonPoints + 10,
                      workshopPower: p.workshopPower + 26000,
                    }));
                    onToast(lang === 'uk' ? '10x Призов звірів завершено!' : '10x Animal Summon complete! (+10 Points, +26K CP)');
                  }}
                  className="min-h-[44px] rounded-xl bg-gradient-to-b from-[#ff962e] to-[#b84a0b] border border-[#ffd86b] font-extrabold text-xs"
                >
                  {t('10 Times', lang)}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {hubTab === 'soul' && (
        <div className="flex-1 bg-[radial-gradient(circle_at_50%_35%,#2f2238_0%,#120d16_100%)] p-3 text-white flex flex-col justify-between overflow-y-auto space-y-3">
          <div className="bg-black/65 border-2 border-[#f7c948] rounded-2xl p-3 text-center space-y-2">
            <div className="text-sm font-display font-black text-[#f7c948]">
              {FACTIONS[activeSoulFaction].icon} {tFaction(activeSoulFaction, lang)} {t('Soul', lang)} {t(`Lv.${currentSoulLv}`, lang)}
            </div>
            <div className="flex justify-center gap-6 text-xs font-num">
              <span>{t('HP', lang)}: <b className="text-emerald-300">{fmtNum(currentSoulLv * 1678)}</b></span>
              <span>{t('ATK', lang)}: <b className="text-orange-300">{fmtNum(currentSoulLv * 127)}</b></span>
            </div>
            <div className="h-2 bg-stone-800 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-sky-500 to-cyan-300 w-1/5" />
            </div>
            <div className="text-[10px] font-num text-stone-300">{t('Ascension Progress: 10/50', lang)}</div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={() => {
                  if (state.player.gold < 25000) return onToast(lang === 'uk' ? 'Потрібно 25К Міді!' : 'Need 25K Copper!');
                  sfx.coin();
                  onUpdateState((prev) => ({
                    ...prev,
                    player: { ...prev.player, gold: prev.player.gold - 25000 },
                    souls: { ...prev.souls, [activeSoulFaction]: prev.souls[activeSoulFaction] + 1 },
                  }));
                  onToast(`${tFaction(activeSoulFaction, lang)} ${t('Soul', lang)} ${t(`Lv.${currentSoulLv + 1}`, lang)}!`);
                }}
                className="min-h-[38px] rounded-lg bg-gradient-to-b from-[#479bff] to-[#1c58b3] border border-[#ffd86b] text-xs font-extrabold"
              >
                {t('Level Up (25K)', lang)}
              </button>
              <button
                onClick={() => openSoulModal(activeSoulFaction)}
                className="min-h-[38px] rounded-lg bg-gradient-to-b from-[#ff962e] to-[#b84a0b] border border-[#ffd86b] text-xs font-extrabold"
              >
                {t('Ascend', lang)}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {(Object.keys(state.souls) as FactionType[]).map((f) => (
              <button
                key={f}
                onClick={() => {
                  sfx.tap();
                  setActiveSoulFaction(f);
                }}
                style={{ borderColor: activeSoulFaction === f ? '#f7c948' : FACTIONS[f].color }}
                className={`bg-black/65 border-2 rounded-xl p-2 text-center transition-transform active:scale-95 ${
                  activeSoulFaction === f ? 'ring-2 ring-[#f7c948]/50' : ''
                }`}
              >
                <div className="text-[10px] font-extrabold truncate">
                  {FACTIONS[f].icon} {tFaction(f, lang)}
                </div>
                <div className="text-xs font-num font-black text-[#f7c948] mt-0.5">{t(`Lv.${state.souls[f]}`, lang)}</div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const NinjaDetailScreen: React.FC<NinjaScreensProps> = ({
  state,
  selectedUid,
  onNavigate,
  onUpdateState,
  onToast,
  onOpenModal,
  onCloseModal,
}) => {
  const lang = state.lang || 'uk';
  const [detailTab, setDetailTab] = useState<'training' | 'star' | 'talent' | 'accessory' | 'skillup'>('training');
  const [activatedGrades, setActivatedGrades] = useState<number[]>([]);

  useEffect(() => {
    setActivatedGrades([]);
    setDetailTab('training');
  }, [selectedUid]);

  const ninja = state.ninjas.find((x) => x.uid === selectedUid) || state.ninjas[0];
  if (!ninja) return null;
  const tpl = TEMPLATES.find((x) => x.id === ninja.tid) || TEMPLATES[0];
  const gearLv = ninja.gearLevel || 1;
  const equippedGear = ninja.equippedGear || {};
  const gearInv = state.gearInventory || [];
  const combatStats = calcNinjaCombatStats(tpl, ninja);
  const unitCP = calcNinjaCP(
    tpl,
    ninja.level,
    ninja.stars,
    ninja.adv,
    gearLv,
    ninja.astrolabeLv || 1,
    ninja.skillLevels,
    ninja.talents,
    equippedGear,
    ninja.skillBonusLevels,
    ninja.ultimateAwakened
  );
  const talents = ninja.talents || ['Senior Lethal', 'Senior Rampage', 'Senior Ward'];
  const skillLevels = ninja.skillLevels || [1, 1, 1, 1];
  const skillBonusLevels = ninja.skillBonusLevels || [0, 0, 0, 0];
  const isSkillUpUnlocked = ninja.level >= 100 && ninja.stars >= 10;
  const astrolabeLv = ninja.astrolabeLv || 15;
  const secretSkill = ninja.secretSkill || 'Stunned Soul';

  const openGearSlotModal = (slot: GearSlot) => {
    sfx.tap();
    onOpenModal(
      `${GEAR_SLOT_META[slot].icon} ${t(GEAR_SLOT_META[slot].label, lang)} · ${tName(tpl.id, tpl.name, lang)}`,
      <GearSlotModalBody
        ninjaUid={ninja.uid}
        ninjaName={tName(tpl.id, tpl.name, lang)}
        slot={slot}
        equippedItem={equippedGear[slot]}
        inventoryItems={gearInv}
        copper={state.player.gold}
        forgeStones={state.player.forgeStones || 0}
        lang={lang}
        onUpdateState={onUpdateState}
        onToast={onToast}
        onCloseModal={onCloseModal}
      />
    );
  };

  const handleUnequipAll = () => {
    const itemsToRemove = GEAR_SLOTS_ORDER.map((s) => equippedGear[s]).filter((x): x is GearInstance => Boolean(x));
    if (itemsToRemove.length === 0) {
      return onToast(lang === 'uk' ? 'На цьому герої немає одягненого спорядження!' : 'No gear equipped on this hero!');
    }
    sfx.tap();
    onUpdateState((prev) => ({
      ...prev,
      gearInventory: [...itemsToRemove, ...(prev.gearInventory || [])],
      ninjas: prev.ninjas.map((x) => (x.uid === ninja.uid ? { ...x, equippedGear: {} } : x)),
    }));
    onToast(
      lang === 'uk'
        ? `📥 Знято ${itemsToRemove.length} предм. спорядження в інвентар!`
        : `📥 Unequipped ${itemsToRemove.length} gear piece(s) to Inventory!`
    );
  };

  const handleQuickEquipAll = () => {
    let changed = 0;
    let pool = [...gearInv];
    const nextEq: Partial<Record<GearSlot, GearInstance>> = { ...equippedGear };

    for (const slot of GEAR_SLOTS_ORDER) {
      const cur = nextEq[slot];
      const curCp = cur ? calcGearItemStats(cur).cp : 0;
      const candidates = pool.filter((g) => g.slot === slot).sort((a, b) => calcGearItemStats(b).cp - calcGearItemStats(a).cp);
      const best = candidates[0];
      if (best && calcGearItemStats(best).cp > curCp) {
        pool = pool.filter((g) => g.gid !== best.gid);
        if (cur) pool.unshift(cur);
        nextEq[slot] = best;
        changed += 1;
      }
    }

    if (changed === 0) {
      return onToast(lang === 'uk' ? 'Найкраще доступне спорядження вже одягнене!' : 'Best available gear already equipped!');
    }
    sfx.coin();
    onUpdateState((prev) => ({
      ...prev,
      gearInventory: pool,
      ninjas: prev.ninjas.map((x) => (x.uid === ninja.uid ? { ...x, equippedGear: nextEq } : x)),
    }));
    onToast(
      lang === 'uk'
        ? `⚡ Одягнено найкраще спорядження (${changed} сл.)!`
        : `⚡ Quick-equipped ${changed} best gear slot(s)!`
    );
  };

  const handleEnhanceEquippedGear = () => {
    const equippedList = GEAR_SLOTS_ORDER.map((s) => ({ slot: s, item: equippedGear[s] })).filter(
      (entry): entry is { slot: GearSlot; item: GearInstance } => Boolean(entry.item)
    );
    if (equippedList.length === 0) {
      return onToast(
        lang === 'uk'
          ? 'Спочатку одягніть спорядження на героя або натисніть «Одягнути все»!'
          : 'Equip gear on this hero first (or tap Quick Equip)!'
      );
    }
    equippedList.sort((a, b) => a.item.level - b.item.level);
    const target = equippedList[0];
    if (target.item.level >= 30) {
      return onToast(lang === 'uk' ? 'Усе одягнене спорядження вже макс. Lv.30!' : 'All equipped gear is Max Lv.30!');
    }
    const cost = calcGearUpgradeCost(target.item.level);
    if (state.player.gold < cost.copper) {
      return onToast(lang === 'uk' ? `Потрібно ${fmtNum(cost.copper)} Міді!` : `Need ${fmtNum(cost.copper)} Copper!`);
    }
    if ((state.player.forgeStones || 0) < cost.stones) {
      return onToast(
        lang === 'uk'
          ? `Потрібно ${cost.stones} Каменів спорядження! (Добувайте в Тренуванні)`
          : `Need ${cost.stones} Forge Stones! (Farm in Training)`
      );
    }
    sfx.coin();
    const upgraded: GearInstance = { ...target.item, level: target.item.level + 1 };
    onUpdateState((prev) => ({
      ...prev,
      player: {
        ...prev.player,
        gold: prev.player.gold - cost.copper,
        forgeStones: (prev.player.forgeStones || 0) - cost.stones,
      },
      ninjas: prev.ninjas.map((x) =>
        x.uid === ninja.uid
          ? { ...x, equippedGear: { ...(x.equippedGear || {}), [target.slot]: upgraded } }
          : x
      ),
    }));
    onToast(`🔨 ${t(upgraded.name, lang)} -> Lv.${upgraded.level}!`);
  };

  const STAR_UP_RULES: Record<
    number,
    {
      capFrom: number;
      capTo: number;
      skillLine: string;
      growthLine: string;
      bonus: string[];
      pillCost: number;
      stones: number;
      fodder: string;
      fodderReq3: number;
    }
  > = {
    4: {
      capFrom: 80,
      capTo: 100,
      skillLine: 'SPD +10',
      growthLine: 'ATK/HP growth is increased by 25%/30%',
      bonus: ['SPD +10', 'ATK/HP growth is increased by 25%/30%'],
      pillCost: 0,
      stones: 0,
      fodder: '2x Base + 6x 4★',
      fodderReq3: 2,
    },
    5: {
      capFrom: 100,
      capTo: 145,
      skillLine: 'All Skills: Lv.1 → Lv.2',
      growthLine: 'ATK/HP growth is increased by 40%/50%',
      bonus: ['All Skills: Lv.1 → Lv.2', 'ATK/HP growth is increased by 40%/50%'],
      pillCost: 0,
      stones: 0,
      fodder: '1x Copy + 4x 5★',
      fodderReq3: 3,
    },
    6: {
      capFrom: 145,
      capTo: 165,
      skillLine: 'All Skills: Lv.2 → Lv.3',
      growthLine: 'ATK/HP growth is increased by 40%/50%',
      bonus: ['All Skills: Lv.2 → Lv.3', 'ATK/HP growth is increased by 40%/50%'],
      pillCost: 1000,
      stones: 0,
      fodder: '4x 5★ Heroes',
      fodderReq3: 2,
    },
    7: {
      capFrom: 165,
      capTo: 185,
      skillLine: 'Passive Skill Bonus +15%',
      growthLine: 'ATK/HP growth is increased by 40%/50%',
      bonus: ['Passive Skill Bonus +15%', 'ATK/HP growth is increased by 40%/50%'],
      pillCost: 2000,
      stones: 0,
      fodder: '3x 5★ + 1x 6★',
      fodderReq3: 2,
    },
    8: {
      capFrom: 185,
      capTo: 205,
      skillLine: 'All Skills: Lv.3 → Lv.4',
      growthLine: 'ATK/HP growth is increased by 40%/50%',
      bonus: ['All Skills: Lv.3 → Lv.4', 'ATK/HP growth is increased by 40%/50%'],
      pillCost: 4000,
      stones: 0,
      fodder: '1x Copy + 2x 5★ + 1x 6★',
      fodderReq3: 2,
    },
    9: {
      capFrom: 205,
      capTo: 255,
      skillLine: 'All Skills: Lv.4 → Lv.5',
      growthLine: 'ATK/HP growth is increased by 40%/50%',
      bonus: ['All Skills: Lv.4 → Lv.5', 'ATK/HP growth is increased by 40%/50%'],
      pillCost: 10000,
      stones: 0,
      fodder: '2x Copy + 1x 6★ + 1x 9★',
      fodderReq3: 1,
    },
    10: {
      capFrom: 255,
      capTo: 280,
      skillLine: 'Unlock new talent skill slot',
      growthLine: 'ATK/HP growth is increased by 20%/30%',
      bonus: ['Unlock new talent skill slot', 'ATK/HP growth is increased by 20%/30%'],
      pillCost: 15000,
      stones: 0,
      fodder: '1x 6★ Copy + 1x 9★',
      fodderReq3: 1,
    },
    11: {
      capFrom: 280,
      capTo: 310,
      skillLine: 'Astrolabe Limit +5',
      growthLine: 'ATK/HP growth is increased by 20%/30%',
      bonus: ['Astrolabe Limit +5', 'ATK/HP growth is increased by 20%/30%'],
      pillCost: 20000,
      stones: 20,
      fodder: '1x 6★ Copy + 1x 10★',
      fodderReq3: 1,
    },
    12: {
      capFrom: 310,
      capTo: 340,
      skillLine: 'Unlock Caress talent skill slot',
      growthLine: 'ATK/HP/DEF growth is increased by 15%/20%/20%',
      bonus: ['Unlock Caress talent skill slot', 'ATK/HP/DEF growth is increased by 15%/20%/20%'],
      pillCost: 20000,
      stones: 20,
      fodder: '1x 6★ Copy + 1x 9★ + 1x 10★',
      fodderReq3: 1,
    },
  };
  const starRule = STAR_UP_RULES[ninja.stars];
  const maxLevel = getMaxLevelForStars(ninja.stars);
  const isAtLevelCap = ninja.level >= maxLevel;
  const factionTheme = FACTION_SCREEN_THEME[tpl.faction] || FACTION_SCREEN_THEME.Shippu;
  const roleSpecText = formatRoleWithSpec(tpl.role, lang);
  const sameHeroCopies = state.ninjas.filter((n) => n.tid === tpl.id && n.uid !== ninja.uid).length;
  const sameFactionOthers = state.ninjas.filter(
    (n) => n.uid !== ninja.uid && (TEMPLATES.find((tt) => tt.id === n.tid)?.faction === tpl.faction)
  ).length;
  const factionFodderIds = TEMPLATES.filter((tt) => tt.faction === tpl.faction && tt.id !== tpl.id)
    .slice(0, 2)
    .map((tt) => tt.id);
  const matCard2Id = factionFodderIds[0] || tpl.id;
  const matCard3Id = factionFodderIds[1] || factionFodderIds[0] || tpl.id;

  const openSecretSkillModal = () => {
    sfx.tap();
    onOpenModal(
      t('Secret Skill', lang),
      <div className="space-y-2 text-xs">
        <div className="text-[11px] text-amber-900">{lang === 'uk' ? 'Активно:' : 'Active:'} <b>{secretSkill}</b></div>
        {[
          { name: 'Tough Will', desc: 'Reduces DMG taken by 12% when HP drops below 50%.' },
          { name: 'Stunned Soul', desc: 'Increases Control HIT +14% and deals +18% DMG to stunned targets.' },
          { name: 'Exercising Touch', desc: 'Restores 8% Max HP after defeating an enemy unit.' },
        ].map((sk) => (
          <button
            key={sk.name}
            onClick={() => {
              sfx.coin();
              onUpdateState((p) => ({
                ...p,
                ninjas: p.ninjas.map((x) => (x.uid === ninja.uid ? { ...x, secretSkill: sk.name } : x)),
              }));
              onCloseModal();
              onToast(`${t('Equipped', lang)}: ${sk.name}!`);
            }}
            className={`w-full text-left rounded-xl p-2.5 border ${
              secretSkill === sk.name ? 'bg-amber-100 border-amber-600' : 'bg-[#fff8ea] border-[#cbb68f]'
            }`}
          >
            <div className="font-extrabold">{sk.name} {secretSkill === sk.name && '✓'}</div>
            <div className="text-[10.5px] text-amber-900/80">{sk.desc}</div>
          </button>
        ))}
      </div>
    );
  };

  const openDeputyModal = () => {
    sfx.tap();
    onOpenModal(
      t('Deputy Deployment', lang),
      <div className="space-y-2.5 text-xs">
        <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-3 flex items-center justify-between">
          <div>
            <div className="font-extrabold text-sm">Shin Uchiha Lv.1</div>
            <div className="text-[11px] text-amber-900/75">ATK +12,400 · HP +125,000</div>
          </div>
          <span className="px-2 py-1 rounded bg-emerald-700 text-white font-bold text-[10px]">{t('Using', lang)}</span>
        </div>
        <button
          onClick={() => {
            sfx.coin();
            onUpdateState((p) => ({ ...p, workshopPower: p.workshopPower + 12400 }));
            onCloseModal();
            onToast(t('Upgraded!', lang));
          }}
          className="w-full min-h-[42px] rounded-xl bg-gradient-to-b from-[#ff962e] to-[#b84a0b] border border-[#ffd86b] text-white font-extrabold"
        >
          {t('Upgrade Deputy Link', lang)}
        </button>
      </div>
    );
  };

  const openAstrolabeModal = () => {
    sfx.tap();
    onOpenModal(
      `${t('Astrolabe', lang)} · ${tName(tpl.id, tpl.name, lang)}`,
      <AstrolabeModalBody
        ninja={ninja}
        ninjaName={tName(tpl.id, tpl.name, lang)}
        lang={lang}
        onUpdateState={onUpdateState}
        onToast={onToast}
        onCloseModal={onCloseModal}
      />
    );
  };

  const openTalentUpgradeModal = (slotIdx: number, talentName: string) => {
    sfx.tap();
    onOpenModal(
      `${t('Talents', lang)} #${slotIdx + 1} · ${talentName}`,
      <TalentModalBody
        ninja={ninja}
        slotIdx={slotIdx}
        currentTalent={talentName}
        talents={talents}
        lang={lang}
        onUpdateState={onUpdateState}
        onToast={onToast}
        onCloseModal={onCloseModal}
      />
    );
  };

  return (
    <div
      style={{ backgroundImage: factionTheme.lowerBgStyle }}
      className="flex flex-col h-full text-[#2b190d] overflow-hidden"
    >
      {/* Faction-Themed Radial-Gradient Hero Showcase Stage with Patterned Border */}
      <div
        style={{ backgroundImage: factionTheme.bgStyle, borderColor: factionTheme.borderHex }}
        className="relative overflow-hidden p-2 border-b-[3px] text-white shrink-0"
      >
        <div className="pointer-events-none absolute inset-0 faction-wave-overlay opacity-75" />
        <div
          style={{ borderColor: factionTheme.borderHex }}
          className="pointer-events-none absolute inset-1 rounded-xl border border-dashed opacity-40 faction-frame-pattern"
        />
        <div className="relative z-10 flex items-center justify-between gap-2 mb-1">
          <button
            onClick={() => {
              sfx.tap();
              onNavigate('ninja');
            }}
            className="min-h-[30px] px-2.5 rounded-lg bg-black/70 border border-[#f7c948] text-[#ffe799] text-[11px] font-game font-bold active:scale-95"
          >
            {t('⬅️ Back', lang)}
          </button>

          {/* Center Hero Title with Hexagon Faction Icon Left of Name */}
          <div className="flex flex-col items-center min-w-0">
            <div className="flex items-center justify-center gap-1.5 min-w-0">
              <FactionHexIcon faction={tpl.faction} size={22} />
              <span className="font-game font-bold text-[15px] text-[#ffe899] text-stroke-dark truncate">
                {tName(tpl.id, tpl.name, lang)}
              </span>
            </div>
            <div className="mt-0.5 flex items-center justify-center gap-1.5">
              <StarTierRow stars={ninja.stars} compact />
            </div>
          </div>

          <span className={`px-2 py-0.5 rounded-md border text-[9.5px] font-game font-bold shrink-0 ${factionTheme.badgeBg}`}>
            {tFaction(tpl.faction, lang)}
          </span>
        </div>

        <div className="relative z-10 grid grid-cols-[58px_1fr_58px] items-center gap-1.5">
          {/* Left Real Equipment & Magatama Column: weapon, armor, amulet, magatama1 */}
          <div className="flex flex-col gap-1">
            {(['weapon', 'armor', 'amulet', 'magatama1'] as GearSlot[]).map((slotKey) => {
              const eqItem = equippedGear[slotKey];
              const invCount = gearInv.filter((g) => g.slot === slotKey).length;
              const borderClass = eqItem ? GEAR_QUALITY_STYLE[eqItem.quality].border : 'border-dashed border-stone-400/60';
              return (
                <button
                  key={slotKey}
                  onClick={() => openGearSlotModal(slotKey)}
                  className={`relative h-9 bg-[#1a0d09]/90 border-2 ${borderClass} rounded-lg flex flex-col items-center justify-center text-[8.5px] font-bold text-[#ffd966] active:scale-95 overflow-hidden`}
                  title={t(GEAR_SLOT_META[slotKey].label, lang)}
                >
                  {!eqItem && invCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 border border-black z-20" />
                  )}
                  {eqItem ? (
                    <div className="w-full h-full flex flex-col items-center justify-center relative p-0.5">
                      <div className="w-6 h-6 flex items-center justify-center">
                        <GearIconView icon={eqItem.icon} fallback={GEAR_SLOT_META[slotKey].icon} size={22} />
                      </div>
                      <span className="absolute bottom-0 right-0.5 font-num text-[8px] leading-tight font-extrabold text-[#ffd966] bg-black/75 px-0.5 rounded">
                        Lv.{eqItem.level}
                      </span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center text-stone-400">
                      <span className="text-sm leading-none">{GEAR_SLOT_META[slotKey].icon}</span>
                      <span className="text-[7px] leading-tight font-num text-amber-400/80 mt-0.5">
                        {t(GEAR_SLOT_META[slotKey].ukLabel || GEAR_SLOT_META[slotKey].label, lang).slice(0, 4)}
                      </span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Center Full-Body Character Model Stage */}
          <div className="text-center flex flex-col items-center">
            <div className="relative flex items-center justify-center w-full py-0.5">
              <ShinobiModelHero id={tpl.id} height={138} />
            </div>
            <div className="flex items-center justify-center gap-1.5 -mt-1 bg-black/70 border border-[#f7c948]/55 rounded-md px-2.5 py-0.5 text-[11px] font-game text-[#ffd966] font-bold shadow">
              <span>⚔️ {unitCP.toLocaleString()}</span>
            </div>
            <div className="mt-1 flex items-center gap-1.5">
              <button
                onClick={handleUnequipAll}
                className="px-2 py-0.5 rounded-md bg-gradient-to-b from-[#e03e36] to-[#8c1711] border border-[#f7c948] text-[9px] font-game font-bold text-white active:scale-95"
              >
                {t('Remove all', lang)}
              </button>
              <button
                onClick={handleQuickEquipAll}
                className="px-2 py-0.5 rounded-md bg-gradient-to-b from-[#48c958] to-[#247d2f] border border-[#ffd86b] text-[9px] font-game font-bold text-white active:scale-95"
              >
                {t('Quick Equip', lang)}
              </button>
            </div>
          </div>

          {/* Right Real Equipment & Magatama Column: hat, shoes, necklace, magatama2 */}
          <div className="flex flex-col gap-1">
            {(['hat', 'shoes', 'necklace', 'magatama2'] as GearSlot[]).map((slotKey) => {
              const eqItem = equippedGear[slotKey];
              const invCount = gearInv.filter((g) => g.slot === slotKey).length;
              const borderClass = eqItem ? GEAR_QUALITY_STYLE[eqItem.quality].border : 'border-dashed border-stone-400/60';
              return (
                <button
                  key={slotKey}
                  onClick={() => openGearSlotModal(slotKey)}
                  className={`relative h-9 bg-[#1a0d09]/90 border-2 ${borderClass} rounded-lg flex flex-col items-center justify-center text-[8.5px] font-bold text-[#ffd966] active:scale-95 overflow-hidden`}
                  title={t(GEAR_SLOT_META[slotKey].label, lang)}
                >
                  {!eqItem && invCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 border border-black z-20" />
                  )}
                  {eqItem ? (
                    <div className="w-full h-full flex flex-col items-center justify-center relative p-0.5">
                      <div className="w-6 h-6 flex items-center justify-center">
                        <GearIconView icon={eqItem.icon} fallback={GEAR_SLOT_META[slotKey].icon} size={22} />
                      </div>
                      <span className="absolute bottom-0 right-0.5 font-num text-[8px] leading-tight font-extrabold text-[#ffd966] bg-black/75 px-0.5 rounded">
                        Lv.{eqItem.level}
                      </span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center text-stone-400">
                      <span className="text-sm leading-none">{GEAR_SLOT_META[slotKey].icon}</span>
                      <span className="text-[7px] leading-tight font-num text-amber-400/80 mt-0.5">
                        {t(GEAR_SLOT_META[slotKey].ukLabel || GEAR_SLOT_META[slotKey].label, lang).slice(0, 4)}
                      </span>
                    </div>
                  )}
                </button>
              );
            })}
            <div className="grid grid-cols-3 gap-0.5 mt-0.5">
              <button
                onClick={openSecretSkillModal}
                className="h-6 bg-[#140e0c]/95 border border-[#c48e44] rounded text-[7px] font-extrabold text-[#ffe799] active:scale-95 flex items-center justify-center"
                title={t('Secret skill', lang)}
              >
                ⚡{lang === 'uk' ? 'Тех' : 'Sec'}
              </button>
              <button
                onClick={openDeputyModal}
                className="h-6 bg-[#140e0c]/95 border border-[#c48e44] rounded text-[7px] font-extrabold text-[#ffe799] active:scale-95 flex items-center justify-center"
                title={t('Deputy', lang)}
              >
                🫂{lang === 'uk' ? 'Пом' : 'Dep'}
              </button>
              <button
                onClick={openAstrolabeModal}
                className="h-6 bg-[#140e0c]/95 border border-[#c48e44] rounded text-[7px] font-extrabold text-[#ffe799] active:scale-95 flex items-center justify-center"
                title={t('Astrolabe', lang)}
              >
                ✨{lang === 'uk' ? 'Аст' : 'Ast'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Tabs */}
      <div className="grid grid-cols-5 bg-[#231814] border-b border-[#8c5d30] shrink-0">
        {([
          ['training', 'Тренування'],
          ['star', 'Зірки'],
          ['talent', 'Таланти'],
          ['accessory', 'Аксесуари'],
          ['skillup', isSkillUpUnlocked ? 'Навички' : '🔒 Навички'],
        ] as const).map(([k, label]) => (
          <button
            key={k}
            onClick={() => {
              if (k === 'skillup' && !isSkillUpUnlocked) {
                sfx.tap();
                onToast('Відкривається на 100 рівні й 10 зірках');
                return;
              }
              sfx.tap();
              setDetailTab(k);
            }}
            className={`py-2 text-[10px] font-game font-bold border-b-2 truncate px-0.5 ${
              detailTab === k
                ? 'text-[#f7c948] bg-[#f7c948]/15 border-[#f7c948]'
                : k === 'skillup' && !isSkillUpUnlocked
                  ? 'text-stone-500 border-transparent'
                  : 'text-stone-400 border-transparent'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Parchment Bottom Panel Container */}
      <div className="p-2 overflow-y-auto flex-1 bg-parchment-panel space-y-2">
        {detailTab === 'training' && (
          <>
            <div className="bg-[#fff8ea] border-2 border-[#cbb68f] rounded-xl px-2.5 py-2 space-y-1.5 shadow-sm">
              {/* Row 1: Level + Class (Specialization) on right */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[11px] font-game font-bold text-[#4a2b13]">
                  <span>{t('Level', lang)}</span>
                  <span className="font-num font-black text-[#2b190d] text-xs">
                    {ninja.level}/{maxLevel}
                  </span>
                </div>
                <div className="text-[11px] font-game font-bold text-[#8c3d0c] truncate text-right">
                  {roleSpecText}
                </div>
              </div>

              {/* Row 2: Ascend with ALL GOLDEN STARS + Details button on right */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[11px] font-game font-bold text-[#4a2b13]">
                  <span>{t('Ascend', lang)}</span>
                  <span className="inline-flex items-center gap-0.5" aria-label={`Ascend ${ninja.adv}`}>
                    {[0, 1, 2, 3, 4, 5].map((starIdx) => (
                      <svg
                        key={starIdx}
                        viewBox="0 0 20 20"
                        width={13}
                        height={13}
                        className="drop-shadow-[0_1px_1px_rgba(0,0,0,0.4)]"
                        aria-hidden="true"
                      >
                        <polygon
                          points="10,1.5 12.6,6.8 18.5,7.6 14.2,11.7 15.2,17.5 10,14.8 4.8,17.5 5.8,11.7 1.5,7.6 7.4,6.8"
                          fill="#ffd038"
                          stroke="#b86b00"
                          strokeWidth="1.2"
                        />
                      </svg>
                    ))}
                  </span>
                </div>
                <span className="text-[10px] font-num font-bold text-stone-600">
                  🔨 {state.player.forgeStones || 0}
                </span>
              </div>

              {/* Row 3: Upgrade — Gray "Level cap reached" (no Lv. Up button) when capped, or Cost + Lv. Up */}
              <div className="flex items-center gap-2 pt-0.5">
                <span className="text-[11px] font-game font-bold text-[#4a2b13] shrink-0">
                  {t('Upgrade', lang)}
                </span>
                <div className="flex-1 min-h-[30px] rounded-lg bg-[#efe0bf] border border-[#cbb68f] px-2.5 py-1 flex items-center justify-between gap-2">
                  {isAtLevelCap ? (
                    <span className="w-full text-center text-[11px] font-game font-bold text-stone-500">
                      {t('Level cap reached', lang)}
                    </span>
                  ) : (
                    <>
                      <span className="inline-flex items-center gap-1 text-[11px] font-num font-bold text-[#4a2b13]">
                        <GameSvgIcon id="coin" size={13} />
                        <span>40K</span>
                      </span>
                      <button
                        onClick={() => {
                          if (state.player.gold < 40000) {
                            return onToast(lang === 'uk' ? 'Потрібно 40К Міді!' : 'Need 40K Copper!');
                          }
                          const nextLv = Math.min(maxLevel, ninja.level + 10);
                          sfx.coin();
                          onUpdateState((prev) => ({
                            ...prev,
                            player: { ...prev.player, gold: prev.player.gold - 40000 },
                            ninjas: prev.ninjas.map((x) => (x.uid === ninja.uid ? { ...x, level: nextLv } : x)),
                          }));
                          onToast(`${tName(tpl.id, tpl.name, lang)} -> ${t(`Lv.${nextLv}`, lang)}!`);
                        }}
                        className="px-2.5 py-0.5 rounded-md bg-gradient-to-b from-[#48c958] to-[#247d2f] border border-[#ffd86b] text-white font-game font-bold text-[10.5px] shadow active:scale-95 shrink-0"
                      >
                        {t('Lv. Up', lang)}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Two-Column Panel: Left = Details + 4 Stats, Right = Ninja Skill + 4 Skill Icons */}
            <div className="grid grid-cols-[132px_1fr] gap-2 items-stretch">
              <div className="bg-[#fff8ea] border-2 border-[#cbb68f] rounded-xl p-2 flex flex-col justify-between shadow-sm">
                <div className="flex items-center justify-between border-b border-[#e2cfb0] pb-1 mb-1">
                  <button
                    onClick={() => {
                      sfx.tap();
                      onOpenModal(
                        `${tName(tpl.id, tpl.name, lang)} · ${t('Details', lang)}`,
                        <div className="space-y-2 text-xs font-num max-h-[62vh] overflow-y-auto pr-0.5">
                          <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2 space-y-1">
                            <div className="font-extrabold text-[#5c210e] text-center border-b border-[#e2cfb0] pb-1">
                              {t('Base Attribute', lang)}
                            </div>
                            <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                              <div className="flex justify-between"><span>{t('ATK', lang)}</span><b>{fmtNum(combatStats.atk)}</b></div>
                              <div className="flex justify-between"><span>{t('HP', lang)}</span><b>{fmtNum(combatStats.hp)}</b></div>
                              <div className="flex justify-between"><span>{t('DEF', lang)}</span><b>{fmtNum(combatStats.def)}</b></div>
                              <div className="flex justify-between"><span>{t('SPD', lang)}</span><b>{combatStats.spd}</b></div>
                            </div>
                          </div>
                          <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2 space-y-1">
                            <div className="font-extrabold text-[#5c210e] text-center border-b border-[#e2cfb0] pb-1">
                              {t('Special Attribute', lang)}
                            </div>
                            <div className="grid grid-cols-2 gap-1 text-[10.5px]">
                              <div className="flex justify-between"><span>{t('Crit', lang)}</span><b>{4.9 + ninja.adv * 1.5}%</b></div>
                              <div className="flex justify-between"><span>{t('Crit DMG', lang)}</span><b>{158.6 + ninja.stars * 4}%</b></div>
                              <div className="flex justify-between"><span>CC</span><b>{4.9 + ninja.adv}%</b></div>
                              <div className="flex justify-between"><span>CC RES</span><b>{13.4 + ninja.adv}%</b></div>
                              <div className="flex justify-between"><span>Crit RES</span><b>{38.7}%</b></div>
                              <div className="flex justify-between"><span>HIT</span><b>{108.8}%</b></div>
                              <div className="flex justify-between"><span>{t('DMG Reduction', lang)}</span><b>{5 + Math.floor(ninja.stars / 2)}%</b></div>
                              <div className="flex justify-between"><span>Dodge</span><b>{9.6}%</b></div>
                              <div className="flex justify-between"><span>{t('Healing', lang)}</span><b>{9.4}%</b></div>
                              <div className="flex justify-between"><span>M.DMG RED</span><b>{12}%</b></div>
                            </div>
                          </div>
                          <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2 space-y-1">
                            <div className="font-extrabold text-[#5c210e] text-center border-b border-[#e2cfb0] pb-1">
                              {t('Bonus', lang)}
                            </div>
                            <div className="flex justify-between text-[10.5px]"><span>{t('Gear', lang)} ({combatStats.eq.count}/5)</span><b>+{fmtNum(combatStats.eq.cp)}</b></div>
                            <div className="flex justify-between text-[10.5px]"><span>{t('Guild Skill', lang)}</span><b>Lv.101</b></div>
                            <div className="flex justify-between text-[10.5px]"><span>{tFaction('Awakened', lang)}</span><b>Lv.85 (6)</b></div>
                            <div className="flex justify-between text-[10.5px]"><span>{t('Array', lang)}</span><b>Lv.75</b></div>
                          </div>
                        </div>
                      );
                    }}
                    className="w-full flex items-center justify-between text-[10.5px] font-game font-bold text-[#5c210e] hover:text-[#b84a0b] active:scale-95"
                  >
                    <span>{t('Details', lang)}</span>
                    <span className="text-[10px] bg-[#2a1d17] text-[#ffe799] border border-[#f7c948]/80 rounded px-1 py-[0.5px]">
                      🔍
                    </span>
                  </button>
                </div>
                <div className="space-y-1 font-num text-[10.5px]">
                  <div className="flex justify-between"><span>⚔️ {t('ATK', lang)}</span><b>{fmtNum(combatStats.atk)}</b></div>
                  <div className="flex justify-between"><span>❤️ {t('HP', lang)}</span><b className="text-emerald-800">{fmtNum(combatStats.hp)}</b></div>
                  <div className="flex justify-between"><span>🛡️ {t('DEF', lang)}</span><b>{fmtNum(combatStats.def)}</b></div>
                  <div className="flex justify-between"><span>⚡ {t('SPD', lang)}</span><b className="text-blue-800">{combatStats.spd}</b></div>
                </div>
              </div>

              <div className="bg-[#fff8ea] border-2 border-[#cbb68f] rounded-xl p-2 flex flex-col justify-between shadow-sm">
                <div className="text-[10.5px] font-game font-bold text-[#5c210e] border-b border-[#e2cfb0] pb-1 mb-1.5 flex items-center justify-between">
                  <span>{t('Ninja Skill', lang)}</span>
                  <span className="text-[9px] font-num text-amber-800/80">
                    {tpl.skills.filter((_, idx) => idx === 0 || ninja.adv >= idx || ninja.stars >= 6 + idx || (skillLevels[idx] || 1) > 1).length}/4
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5 my-auto">
                  {tpl.skills.map((s, i) => {
                    const isUnlocked =
                      i === 0 || ninja.adv >= i || ninja.stars >= 6 + i || (skillLevels[i] ?? 1) > 1;
                    const displayLv = isUnlocked ? skillLevels[i] || 1 : 1;
                    const bonusLv = isUnlocked ? skillBonusLevels[i] || 0 : 0;
                    const lvLabel = bonusLv > 0 ? `${displayLv}+${bonusLv}` : `${displayLv}`;
                    return (
                      <button
                        key={s.name}
                        onClick={() => {
                          sfx.tap();
                          onOpenModal(
                            `${s.name} · Рів.${lvLabel}`,
                            <div className="space-y-2.5 text-xs">
                              <div className="bg-[#5f7276]/90 text-white rounded-xl p-2.5 flex items-center gap-2.5 border border-[#8fa1a6]">
                                <div className="w-12 h-12 rounded-lg border-2 border-[#f7c948] overflow-hidden shrink-0 bg-[#1e1512]">
                                  <SkillEmblemIcon index={i} unlocked={isUnlocked} size={48} />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="font-game font-bold text-sm text-[#ffe26a] truncate">
                                    {s.name}{' '}
                                    <span className="font-num text-white/95">Рів.{lvLabel}</span>
                                  </div>
                                  <div className="text-[11px] font-bold text-white/95">
                                    {t('Type:', lang)} {t(s.type, lang)}
                                  </div>
                                  {s.cd && (
                                    <div className="text-[10.5px] font-num text-emerald-200">{s.cd}</div>
                                  )}
                                  {bonusLv > 0 && (
                                    <div className="text-[10px] font-num text-amber-200">
                                      Прорив навички: +{bonusLv * 6}% до ефекту
                                    </div>
                                  )}
                                </div>
                              </div>

                              <div className="space-y-1.5">
                                <div className="bg-[#e8d9be] border border-[#cbb68f] rounded px-2 py-0.5 text-[11px] font-game font-bold text-[#7c3512]">
                                  ♦ {t('Skill Description', lang)}
                                </div>
                                <p className="leading-relaxed text-[#2b190d] px-1">{s.desc}</p>
                              </div>

                              {s.buffTitle && (
                                <div className="space-y-1.5">
                                  <div className="bg-[#e8d9be] border border-[#cbb68f] rounded px-2 py-0.5 text-[11px] font-game font-bold text-[#7c3512]">
                                    ♦ {t('BUFF Description', lang)}
                                  </div>
                                  <div className="px-1">
                                    <div className="font-extrabold text-red-800">{s.buffTitle}</div>
                                    <div className="text-[11px] text-[#3a2414] leading-snug">{s.buffDesc}</div>
                                  </div>
                                </div>
                              )}

                              <div className="border-t border-[#cbb68f] pt-1.5 text-[10.5px] text-stone-700 font-semibold">
                                {isUnlocked
                                  ? t('Level-Up Conditions: Ninjas automatically level up when they reach 7-star', lang)
                                  : `${t('Unlock Condition:', lang)} ${t('Ascend', lang)} ${i}`}
                              </div>
                            </div>
                          );
                        }}
                        className={`relative aspect-square rounded-lg overflow-hidden border-2 active:scale-95 transition-transform ${
                          isUnlocked ? 'border-[#f7c948] shadow-sm' : 'border-stone-500/80'
                        }`}
                      >
                        <SkillEmblemIcon index={i} unlocked={isUnlocked} icon={s.icon} />
                        <span className="absolute top-0.5 left-0.5 bg-black/85 border border-[#f7c948]/80 text-[#ffe799] text-[8px] font-num font-black leading-none px-1 py-[1px] rounded">
                          {lvLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <button
              onClick={handleEnhanceEquippedGear}
              className="w-full min-h-[36px] rounded-xl bg-gradient-to-b from-[#479bff] to-[#1c58b3] border border-[#ffd86b] text-white font-game font-bold text-xs flex items-center justify-center gap-2 shadow active:scale-98"
            >
              <span>🔨 {t('Enhance Gear', lang)}</span>
              <span className="text-[10px] font-num bg-black/30 px-1.5 py-0.5 rounded">
                {combatStats.eq.count}/5
              </span>
            </button>
          </>
        )}

        {detailTab === 'star' && (
          <div className="space-y-2.5">
            {ninja.stars < 13 && starRule ? (
              <>
                <div className="bg-[#fff8ea] border-2 border-[#cbb68f] rounded-xl p-2.5 space-y-2 shadow-sm">
                  {/* Top Strip: Current Stars -> Next Stars */}
                  <div className="flex items-center justify-center gap-3 border-b border-[#e2cfb0] pb-1.5">
                    <span className="bg-[#231814] border border-[#8c5d30] px-2.5 py-0.5 rounded-md">
                      <StarTierRow stars={ninja.stars} />
                    </span>
                    <span className="text-emerald-700 font-black text-base">→</span>
                    <span className="bg-[#231814] border border-[#f7c948] px-2.5 py-0.5 rounded-md">
                      <StarTierRow stars={ninja.stars + 1} />
                    </span>
                  </div>

                  {/* Three Clean Info Lines */}
                  <div className="bg-[#f3e4c6] border border-[#d6c29d] rounded-lg p-2 space-y-1 text-[11px] font-game">
                    <div className="font-bold text-[#2b190d]">
                      {t('Level Cap', lang)}: <span className="font-num">{starRule.capFrom}</span>{' '}
                      <span className="text-emerald-700 font-num font-extrabold">→ {starRule.capTo}</span>
                    </div>
                    <div className="font-bold text-[#2b190d]">
                      {t(starRule.skillLine, lang)}
                    </div>
                    <div className="font-bold text-emerald-800">
                      {t(starRule.growthLine, lang)}
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="border-t border-[#cbb68f]" />

                  {/* Bottom: 3 Material Cards on Left + Green Underlined "Ninja Altar" & Blue "Star-Up" on Right */}
                  <div className="flex items-center justify-between gap-2.5 pt-0.5">
                    <div className="grid grid-cols-3 gap-1.5 flex-1">
                      {[
                        {
                          id: tpl.id,
                          owned: sameHeroCopies,
                          req: 1,
                          starTag: `${Math.min(6, ninja.stars)}★`,
                        },
                        {
                          id: matCard2Id,
                          owned: Math.min(1, sameFactionOthers),
                          req: 1,
                          starTag: '5★',
                        },
                        {
                          id: matCard3Id,
                          owned: sameFactionOthers,
                          req: starRule.fodderReq3,
                          starTag: '5★',
                        },
                      ].map((mat, mIdx) => (
                        <div
                          key={`${mat.id}_${mIdx}`}
                          className="relative rounded-lg border-2 border-[#8c5d30] bg-[#1e1512] p-0.5 flex flex-col items-center overflow-hidden shadow"
                        >
                          <div className="relative w-full aspect-square rounded overflow-hidden">
                            <ShinobiPortrait id={mat.id} size={44} className="w-full h-full" />
                            <div className="absolute top-0.5 left-0.5">
                              <FactionHexIcon faction={tpl.faction} size={13} />
                            </div>
                            <span className="absolute top-0.5 right-0.5 bg-black/80 text-[#ffd966] text-[7.5px] font-num font-black px-1 rounded">
                              {mat.starTag}
                            </span>
                          </div>
                          <span
                            className={`w-full text-center text-[9.5px] font-num font-black leading-tight py-0.5 ${
                              mat.owned >= mat.req ? 'text-emerald-300' : 'text-red-300'
                            }`}
                          >
                            {mat.owned}/{mat.req}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col items-center justify-center gap-1.5 shrink-0 min-w-[96px]">
                      <button
                        onClick={() => {
                          sfx.tap();
                          onNavigate('altar');
                        }}
                        className="text-[11px] font-game font-bold text-[#1d7a2d] underline decoration-2 underline-offset-2 active:scale-95"
                      >
                        {t('Ninja Altar', lang)}
                      </button>
                      <button
                        onClick={() => {
                          const cost = Math.min(starRule.pillCost, 2500);
                          if (state.player.pills < cost) {
                            return onToast(
                              lang === 'uk' ? `Потрібно ${cost} пігулок!` : `Need ${cost} Ascension Pills!`
                            );
                          }
                          sfx.ultimate();
                          setActivatedGrades([]);
                          onUpdateState((prev) => ({
                            ...prev,
                            player: { ...prev.player, pills: prev.player.pills - cost },
                            ninjas: prev.ninjas.map((x) =>
                              x.uid === ninja.uid
                                ? { ...x, stars: Math.min(14, x.stars + 1), level: Math.max(x.level, starRule.capTo) }
                                : x
                            ),
                          }));
                          onToast(`${tName(tpl.id, tpl.name, lang)} -> ${ninja.stars + 1}★!`);
                        }}
                        className="w-full min-h-[38px] px-3 rounded-xl bg-gradient-to-b from-[#479bff] to-[#1c58b3] border border-[#ffd86b] text-white font-game font-bold text-xs shadow active:scale-95"
                      >
                        {t('Star-Up', lang)}
                      </button>
                      {starRule.pillCost > 0 && (
                        <span className="text-[9px] font-num font-bold text-amber-900">
                          💊 {fmtNum(state.player.pills)}/{fmtNum(Math.min(starRule.pillCost, 2500))}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-[radial-gradient(circle_at_center,#4a235a_0%,#1c0c1f_100%)] text-white border-2 border-[#f7c948] rounded-xl p-3 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-display font-black text-xs text-[#ffd966]">
                    {ninja.stars >= 14 ? (lang === 'uk' ? '14★ МАКС. ПРОБУДЖЕННЯ' : '14★ MAX AWAKENED') : '13★ → 14★ Star Grade Tree'}
                  </span>
                  <span className="text-[10px] font-num text-purple-200">{activatedGrades.length}/4</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { idx: 1, name: 'I', perk: 'ATK +5%' },
                    { idx: 2, name: 'II', perk: 'HP +8%' },
                    { idx: 3, name: 'III', perk: 'DEF +10%' },
                    { idx: 4, name: 'IV', perk: t('Secret skill', lang) },
                  ].map((g) => {
                    const active = ninja.stars >= 14 || activatedGrades.includes(g.idx);
                    return (
                      <button
                        key={g.idx}
                        onClick={() => {
                          if (active) return;
                          sfx.ultimate();
                          const next = [...activatedGrades, g.idx];
                          setActivatedGrades(next);
                          if (next.length >= 4) {
                            onUpdateState((p) => ({
                              ...p,
                              ninjas: p.ninjas.map((x) => (x.uid === ninja.uid ? { ...x, stars: 14, level: 370 } : x)),
                            }));
                            onToast(`${tName(tpl.id, tpl.name, lang)} -> 14★!`);
                          } else {
                            onUpdateState((p) => ({ ...p, workshopPower: p.workshopPower + 20000 }));
                            onToast(`${g.name} ${t('Activated!', lang)}`);
                          }
                        }}
                        className={`rounded-xl p-1.5 border text-center active:scale-95 ${
                          active ? 'bg-amber-500/30 border-[#f7c948]' : 'bg-black/50 border-purple-400/50'
                        }`}
                      >
                        <div className="flex justify-center">
                          <GameSvgIcon id="star_stone" size={18} />
                        </div>
                        <div className="text-[8.5px] font-extrabold mt-0.5 truncate">{g.name}</div>
                        <div className="text-[8px] text-emerald-300">{active ? t('Using', lang) : g.perk}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2 space-y-1">
              <div className="flex items-center justify-between text-[10.5px] font-extrabold text-[#5c210e]">
                <span>{t('Star-Up', lang)} (9★–14★)</span>
                <span className="text-[9.5px] text-amber-800">+1 {t('Astrolabe', lang)}</span>
              </div>
              <div className="grid grid-cols-6 gap-1 text-center font-num text-[9.5px]">
                {STAR_UP_COPY_COSTS.map((c) => (
                  <div key={c.stars} className="bg-[#f3e4c6] border border-[#cbb68f] rounded-lg py-1 px-0.5">
                    <div className="font-black text-[#5c210e]">{c.stars}★</div>
                    <div className="text-emerald-800 font-bold">N:{c.normalCopies}</div>
                    <div className="text-purple-800 font-bold">S:{c.superCopies}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {detailTab === 'talent' && (
          <div className="space-y-2.5">
            <div className="grid grid-cols-3 gap-2">
              {talents.map((tal, idx) => (
                <button
                  key={idx}
                  onClick={() => openTalentUpgradeModal(idx, tal)}
                  className="bg-gradient-to-b from-[#3c2c22] to-[#1f1612] border-2 border-[#f7c948] rounded-xl p-2 text-center text-white active:scale-95"
                >
                  <div className="text-xl">📜</div>
                  <div className="text-[9.5px] font-extrabold text-[#ffe799] mt-1 truncate">{tal}</div>
                  <div className="text-[8.5px] text-emerald-300">{t('Tap to Equip/Up', lang)}</div>
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() =>
                  onOpenModal(
                    t('Skill Preview', lang),
                    <div className="text-xs space-y-2 max-h-[60vh] overflow-y-auto pr-0.5">
                      {(['DPS', 'Healer', 'CC', 'Tank'] as const).map((role) => (
                        <div key={role} className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2 space-y-1">
                          <div className="font-extrabold text-[#5c210e] text-[11px] border-b border-[#e2cfb0] pb-0.5">
                            {role} (Lv.3)
                          </div>
                          {SENIOR_TALENTS.filter((st) => st.roles.includes(role)).map((st) => (
                            <div key={`${role}-${st.name}`} className="text-[10.5px] leading-snug">
                              <b className="text-amber-900">{st.name}:</b> {st.desc}
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  )
                }
                className="min-h-[38px] rounded-lg bg-[#fff8ea] border border-[#8c5d30] text-xs font-extrabold"
              >
                {t('Skill Preview', lang)}
              </button>
              <button
                onClick={() => onNavigate('shop')}
                className="min-h-[38px] rounded-lg bg-gradient-to-b from-[#479bff] to-[#1c58b3] border border-[#ffd86b] text-white text-xs font-extrabold"
              >
                {t('Skill Shop', lang)}
              </button>
            </div>
          </div>
        )}

        {detailTab === 'accessory' && (
          <div className="space-y-2.5">
            {/* Top Bar: Gallery Left, Title Center, Bonus Right */}
            <div className="flex items-center justify-between gap-2 bg-[#fff8ea] border-2 border-[#cbb68f] rounded-xl px-2.5 py-1.5 shadow-sm">
              <button
                onClick={() => {
                  sfx.tap();
                  onOpenModal(
                    'Галерея аксесуарів',
                    <div className="space-y-2 text-xs max-h-[60vh] overflow-y-auto pr-0.5">
                      {EXQUISITE_ACCESSORIES.map((item) => (
                        <div key={item.slot} className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2 flex items-center gap-2.5">
                          <div className="w-10 h-10 rounded-lg bg-[#2d1e0c] border border-[#f7c948] flex items-center justify-center text-xl shrink-0">
                            {item.icon}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-game font-bold text-[#5c210e] flex items-center justify-between">
                              <span>{item.name}</span>
                              <span className="text-[#d97706] text-[10px]">Вишуканий</span>
                            </div>
                            <div className="text-[10px] text-amber-900 font-num">{item.baseAttr} · {item.randomAttrs.join(' · ')}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                }}
                className="px-2.5 py-1 rounded-lg bg-[#231814] border border-[#f7c948] text-[#ffe799] text-[10px] font-game font-bold active:scale-95"
              >
                🖼️ Галерея
              </button>
              <span className="font-game font-bold text-[11px] text-[#5c210e]">Вишуканий сет</span>
              <button
                onClick={() => {
                  sfx.tap();
                  onOpenModal(
                    'Бонус аксесуарів',
                    <div className="space-y-2 text-xs font-num">
                      <div className="text-center text-sm font-black text-[#ff7700]">Загальна БС: 24,068</div>
                      <div className="grid grid-cols-2 gap-1.5 bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2.5">
                        <div>Атака: <b className="text-emerald-800">+1,836</b></div>
                        <div>Здоров’я: <b className="text-emerald-800">+48,494</b></div>
                        <div>Швидкість: <b className="text-emerald-800">+154</b></div>
                        <div>Крит. шкода: <b className="text-emerald-800">+3.5%</b></div>
                        <div>Бонус шкоди: <b className="text-emerald-800">+1.2%</b></div>
                        <div>Сет швидкості: <b className="text-blue-800">4/4</b></div>
                      </div>
                    </div>
                  );
                }}
                className="px-2.5 py-1 rounded-lg bg-gradient-to-b from-[#ff962e] to-[#b84a0b] border border-[#ffd86b] text-white text-[10px] font-game font-bold active:scale-95"
              >
                ✨ Бонус
              </button>
            </div>

            {/* 4 Exquisite Accessory Slots with Stars */}
            <div className="grid grid-cols-2 gap-2">
              {EXQUISITE_ACCESSORIES.map((acc, idx) => {
                const starCount = idx === 0 ? 2 : 3;
                const slotLabelUk: Record<string, string> = {
                  Bracelet: 'Браслет',
                  Eardrop: 'Сережка',
                  Ring: 'Перстень',
                  Necklace: 'Намисто',
                };
                return (
                  <button
                    key={acc.slot}
                    onClick={() => {
                      sfx.tap();
                      onOpenModal(
                        `${slotLabelUk[acc.slot] || acc.slot} · Вишуканий`,
                        <div className="space-y-2 text-xs">
                          <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2.5 flex items-center gap-2.5">
                            <div className="w-11 h-11 rounded-xl bg-gradient-to-b from-[#6b5322] to-[#2e2009] border-2 border-[#f7c948] flex items-center justify-center text-2xl shrink-0">
                              {acc.icon}
                            </div>
                            <div>
                              <div className="font-extrabold text-[#5c210e]">{acc.name}</div>
                              <div className="text-[10.5px] text-amber-800">
                                Якість: Вишуканий {'★'.repeat(starCount)}
                              </div>
                              <div className="text-[11px] font-num font-black text-red-700">Рейтинг: {acc.rating}</div>
                            </div>
                          </div>
                          <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2 space-y-1 font-num">
                            <div className="font-extrabold text-[#5c210e]">Базовий атрибут</div>
                            <div className="text-emerald-800 font-bold">{acc.baseAttr}</div>
                            <div className="font-extrabold text-[#5c210e] pt-1">Додаткові атрибути</div>
                            {acc.randomAttrs.map((ra) => (
                              <div key={ra} className="text-amber-900 font-bold">{ra}</div>
                            ))}
                            <div className="font-extrabold text-[#5c210e] pt-1">Ефект сету</div>
                            <div className="text-emerald-700 text-[10.5px] font-bold">{acc.setEffect}</div>
                          </div>
                        </div>
                      );
                    }}
                    className="bg-gradient-to-b from-[#6b4f1f] to-[#2d1e0c] border-2 border-[#f7c948] rounded-xl p-2 text-left text-white flex items-center gap-2 active:scale-95 shadow"
                  >
                    <div className="w-10 h-10 rounded-lg bg-black/45 border border-[#f7c948] flex items-center justify-center text-xl shrink-0">
                      {acc.icon}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[9px] text-[#ffe799] font-game font-bold">Вишуканий</span>
                        <span className="text-[9px] text-[#ffd84d] tracking-tighter">{'★'.repeat(starCount)}</span>
                      </div>
                      <div className="text-[10.5px] font-game font-bold truncate">{slotLabelUk[acc.slot] || acc.name}</div>
                      <div className="text-[8.5px] font-num text-amber-200">Рейтинг {acc.rating}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Bottom Diamond Controls: Бажання / Магазин / Підземелля / Керування + Правила */}
            <div className="bg-[#fff8ea] border-2 border-[#cbb68f] rounded-xl px-2.5 py-2.5 flex items-center justify-between gap-2 shadow-sm">
              <div className="grid grid-cols-4 gap-2 flex-1">
                {[
                  { id: 'wish', icon: '🌟', label: 'Бажання', act: () => onNavigate('lucky') },
                  { id: 'shop', icon: '🏪', label: 'Магазин', act: () => onNavigate('shop') },
                  { id: 'dungeon', icon: '⛩️', label: 'Підземелля', act: () => onNavigate('tower') },
                  {
                    id: 'manage',
                    icon: '⚙️',
                    label: 'Керування',
                    act: () => {
                      sfx.coin();
                      onUpdateState((p) => ({ ...p, workshopPower: p.workshopPower + 5500 }));
                      onToast('Аксесуари очищено та посилено (+5.5K БС)!');
                    },
                  },
                ].map((d) => (
                  <button
                    key={d.id}
                    onClick={() => {
                      sfx.tap();
                      d.act();
                    }}
                    className="flex flex-col items-center gap-1 active:scale-95"
                  >
                    <div className="w-8 h-8 rotate-45 rounded-md bg-gradient-to-br from-[#ff962e] to-[#9c3906] border-2 border-[#ffd86b] flex items-center justify-center shadow">
                      <span className="-rotate-45 text-sm leading-none">{d.icon}</span>
                    </div>
                    <span className="text-[9px] font-game font-bold text-[#4a2b13] leading-tight mt-0.5">
                      {d.label}
                    </span>
                  </button>
                ))}
              </div>
              <button
                onClick={() => {
                  sfx.tap();
                  onOpenModal(
                    'Правила аксесуарів',
                    <div className="space-y-2 text-xs leading-relaxed">
                      <p>• Кожен герой може носити 4 вишукані аксесуари: Браслет, Сережку, Перстень і Намисто.</p>
                      <p>• 2 предмети одного сету дають базовий бонус швидкості, а 4/4 активують повний резонанс сету.</p>
                      <p>• Нові аксесуари добуваються у Підземеллях, Колесі Бажань та Магазині.</p>
                    </div>
                  );
                }}
                className="px-2.5 py-2 rounded-lg bg-[#231814] border border-[#f7c948] text-[#ffe799] text-[10px] font-game font-bold shrink-0 active:scale-95"
              >
                ❓ Правила
              </button>
            </div>
          </div>
        )}

        {detailTab === 'skillup' && (
          <div className="space-y-2">
            {/* 4 Skill Breakthrough Cards */}
            <div className="grid grid-cols-2 gap-2">
              {tpl.skills.map((s, idx) => {
                const baseLv = skillLevels[idx] || 1;
                const bonusLv = skillBonusLevels[idx] || 0;
                return (
                  <div
                    key={s.name}
                    className="bg-[#fff8ea] border-2 border-[#cbb68f] rounded-xl p-2 flex flex-col justify-between gap-1.5 shadow-sm"
                  >
                    <div className="flex items-center gap-2">
                      <div className="relative w-11 h-11 rounded-lg border-2 border-[#f7c948] overflow-hidden shrink-0 bg-[#1e1512]">
                        <SkillEmblemIcon index={idx} unlocked size={44} />
                        <span className="absolute top-0.5 left-0.5 bg-black/85 border border-[#f7c948]/80 text-[#ffe799] text-[8px] font-num font-black leading-none px-1 py-[1px] rounded">
                          Рів.{baseLv}+{bonusLv}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-game font-bold text-[10.5px] text-[#2b190d] truncate">{s.name}</div>
                        <div className="text-[9.5px] font-num font-bold text-emerald-700">
                          Ефект: +{bonusLv * 6}%
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        sfx.tap();
                        onOpenModal(
                          'Прокачка навички',
                          <SkillBreakthroughModalBody
                            ninjaUid={ninja.uid}
                            skillIdx={idx}
                            skillName={s.name}
                            baseLv={baseLv}
                            initialBonusLv={bonusLv}
                            weapon={equippedGear.weapon}
                            initialScrolls={state.player.scrolls}
                            initialEssence={state.player.skillEssence ?? 0}
                            onUpdateState={onUpdateState}
                            onToast={onToast}
                          />
                        );
                      }}
                      className="w-full min-h-[28px] rounded-lg bg-gradient-to-b from-[#ffd54f] to-[#d98a10] border border-[#fff3b0] text-[#3a1a03] font-game font-black text-[10.5px] shadow active:scale-95"
                    >
                      Підвищити
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Separate Ultimate Skill Transformation Entry */}
            <button
              onClick={() => {
                sfx.tap();
                onOpenModal(
                  'Покращення навички',
                  <UltimateTransformModalBody
                    ninjaUid={ninja.uid}
                    skillName={tpl.skills[0]?.name || 'Ультимативна техніка'}
                    skillDesc={tpl.skills[0]?.desc || ''}
                    initialTransformed={Boolean(ninja.ultimateAwakened)}
                    initialScrolls={state.player.scrolls}
                    initialEssence={state.player.skillEssence ?? 0}
                    onUpdateState={onUpdateState}
                    onToast={onToast}
                    onCloseModal={onCloseModal}
                  />
                );
              }}
              className="w-full min-h-[36px] rounded-xl bg-gradient-to-r from-[#5a1f82] via-[#7e22ce] to-[#5a1f82] border-2 border-[#ffd84d] text-[#ffe899] font-game font-bold text-xs flex items-center justify-between px-3 shadow active:scale-98"
            >
              <span>⚡ Покращення навички (Ульт)</span>
              <span className="text-[10px] font-num bg-black/40 px-2 py-0.5 rounded border border-[#ffd84d]/50">
                {ninja.ultimateAwakened ? 'Пробуджено ✓' : 'Доступно »'}
              </span>
            </button>

            {/* Bottom Controls: Preview + Hint + Reset + ? */}
            <div className="bg-[#fff8ea] border-2 border-[#cbb68f] rounded-xl p-2 space-y-1.5 shadow-sm">
              <div className="text-center text-[10px] font-game font-semibold text-[#5c210e]">
                Оберіть навичку для прокачки
              </div>
              <div className="flex items-center justify-between gap-1.5">
                <button
                  onClick={() => {
                    sfx.tap();
                    onOpenModal(
                      'Попередній перегляд ефекту',
                      <div className="space-y-2 text-xs max-h-[60vh] overflow-y-auto pr-0.5">
                        {tpl.skills.map((s, idx) => {
                          const baseLv = skillLevels[idx] || 1;
                          const bonusLv = skillBonusLevels[idx] || 0;
                          return (
                            <div key={s.name} className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2 space-y-1">
                              <div className="flex justify-between font-game font-bold text-[#5c210e]">
                                <span>{s.name}</span>
                                <span className="font-num text-emerald-700">Рів.{baseLv}+{bonusLv} (+{bonusLv * 6}%)</span>
                              </div>
                              <p className="text-[10.5px] text-[#2b190d]">{s.desc}</p>
                              <div className="text-[10px] font-bold text-amber-800">
                                При макс. прориві (+5): +30% до всіх значень навички
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  }}
                  className="flex-1 min-h-[32px] px-2 rounded-lg bg-[#231814] border border-[#f7c948] text-[#ffe799] text-[10px] font-game font-bold active:scale-95"
                >
                  🔍 Попередній перегляд ефекту
                </button>
                <button
                  onClick={() => {
                    const hasAnyBonus = skillBonusLevels.some((b) => b > 0);
                    if (!hasAnyBonus) return onToast('Усі бонусні рівні навичок вже на 0!');
                    const refund = calcTotalBreakthroughRefund(skillBonusLevels);
                    sfx.coin();
                    onUpdateState((p) => ({
                      ...p,
                      player: {
                        ...p.player,
                        scrolls: p.player.scrolls + refund.scrolls,
                        skillEssence: (p.player.skillEssence ?? 0) + refund.essence,
                      },
                      ninjas: p.ninjas.map((n) =>
                        n.uid === ninja.uid ? { ...n, skillBonusLevels: [0, 0, 0, 0] } : n
                      ),
                    }));
                    onToast(`Скинуто! Повернено 70% ресурсів (+${refund.scrolls} сувоїв, +${fmtNum(refund.essence)} есенції)`);
                  }}
                  className="min-h-[32px] px-3 rounded-lg bg-gradient-to-b from-[#e03e36] to-[#8c1711] border border-[#ffd86b] text-white text-[10px] font-game font-bold active:scale-95"
                >
                  Скинути
                </button>
                <button
                  onClick={() => {
                    sfx.tap();
                    onOpenModal(
                      'Довідка прокачки навичок',
                      <div className="space-y-2 text-xs leading-relaxed">
                        <p>• Вкладка «Навички» відкривається на <b>100 рівні</b> та <b>10 зірках</b> героя.</p>
                        <p>• Ліміт прориву (0–5) залежить від якості екіпірованої зброї.</p>
                        <p>• Кожен рівень прориву додає <b>+6%</b> до значень ефекту навички.</p>
                        <p>• Кнопка «Скинути» обнуляє бонусні рівні та повертає <b>70%</b> витрачених сувоїв і ресурсів.</p>
                      </div>
                    );
                  }}
                  className="w-8 min-h-[32px] rounded-lg bg-[#231814] border border-[#f7c948] text-[#ffe799] text-xs font-black active:scale-95"
                  aria-label="Довідка"
                >
                  ?
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const LineupScreen: React.FC<NinjaScreensProps> = ({
  state,
  onNavigate,
  onUpdateState,
  onToast,
  onOpenModal,
  onCloseModal,
}) => {
  const lang = state.lang || 'uk';
  const beast = TAILED_BEASTS.find((b) => b.id === state.lineup.beast) || TAILED_BEASTS[0];

  const pickSlot = (idx: number) => {
    sfx.tap();
    onOpenModal(
      `${t('Deploy Shinobi', lang)} · #${idx + 1}`,
      <div className="space-y-1.5 max-h-[55vh] overflow-y-auto">
        <button
          onClick={() => {
            onUpdateState((prev) => {
              const slots = [...prev.lineup.slots];
              slots[idx] = null;
              return { ...prev, lineup: { ...prev.lineup, slots } };
            });
            onCloseModal();
          }}
          className="w-full p-2.5 rounded-lg bg-red-100 border border-red-300 text-red-900 text-xs font-bold text-left"
        >
          {t('Remove from Slot', lang)}
        </button>
        {state.ninjas.map((n) => {
          const tpl = TEMPLATES.find((x) => x.id === n.tid) || TEMPLATES[0];
          return (
            <button
              key={n.uid}
              onClick={() => {
                sfx.tap();
                onUpdateState((prev) => {
                  const slots = prev.lineup.slots.map((s) => (s === n.uid ? null : s));
                  slots[idx] = n.uid;
                  return { ...prev, lineup: { ...prev.lineup, slots } };
                });
                onCloseModal();
              }}
              className="w-full p-2 rounded-lg bg-[#fff8ea] border border-[#cbb68f] flex items-center justify-between text-xs font-bold text-[#2b190d]"
            >
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded overflow-hidden border ${getStarCardBorder(n.stars)}`}>
                  <ShinobiPortrait id={tpl.id} size={32} />
                </div>
                <span>
                  {tName(tpl.id, tpl.name, lang)} <span className="font-num text-amber-800">({t(`Lv.${n.level}`, lang)})</span>
                </span>
              </div>
              <span className="bg-[#231814] px-1.5 py-0.5 rounded">
                <StarTierRow stars={n.stars} compact />
              </span>
            </button>
          );
        })}
      </div>
    );
  };

  const openFormationModal = () => {
    sfx.tap();
    onOpenModal(
      t('Select Formation', lang),
      <div className="space-y-2 text-xs">
        {FORMATIONS.map((f) => (
          <button
            key={f.id}
            onClick={() => {
              sfx.coin();
              onUpdateState((p) => ({ ...p, lineup: { ...p.lineup, formation: f.id } }));
              onCloseModal();
              onToast(`${t(f.id, lang)}!`);
            }}
            className={`w-full text-left rounded-xl p-2.5 border ${
              state.lineup.formation === f.id
                ? 'bg-amber-100 border-amber-600'
                : 'bg-[#fff8ea] border-[#cbb68f]'
            }`}
          >
            <div className="font-extrabold">
              {t(f.id, lang)} {state.lineup.formation === f.id && '✓'}
            </div>
            <div className="text-[10.5px] text-amber-900/75">{f.desc}</div>
          </button>
        ))}
      </div>
    );
  };

  const openBeastSwitchModal = () => {
    sfx.tap();
    onOpenModal(
      `${t('Beast', lang)} · ${t('Tap to switch', lang)}`,
      <div className="space-y-2 text-xs">
        {TAILED_BEASTS.map((b) => (
          <button
            key={b.id}
            onClick={() => {
              sfx.coin();
              onUpdateState((p) => ({ ...p, lineup: { ...p.lineup, beast: b.id }, activeBeast: b.id }));
              onCloseModal();
              onToast(`${t(b.name, lang)}!`);
            }}
            className={`w-full text-left rounded-xl p-2.5 border flex items-center justify-between ${
              state.lineup.beast === b.id ? 'bg-amber-100 border-amber-600' : 'bg-[#fff8ea] border-[#cbb68f]'
            }`}
          >
            <span>
              {b.art} <b>{t(b.name, lang)}</b>
            </span>
            <span className="font-num text-amber-800">+{state.beastPlus[b.id] ?? b.plus}</span>
          </button>
        ))}
      </div>
    );
  };

  const openPlanModal = () => {
    sfx.tap();
    onOpenModal(
      t('Plan Management', lang),
      <div className="space-y-2 text-xs">
        {[1, 2, 3, 4].map((num) => {
          const pl = lang === 'uk' ? `План ${num}` : `Plan ${num}`;
          return (
            <div key={pl} className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2.5 flex items-center justify-between">
              <span className="font-bold">{pl}</span>
              <div className="flex gap-1.5">
                <button
                  onClick={() => {
                    sfx.tap();
                    onCloseModal();
                    onToast(`${pl}`);
                  }}
                  className="px-2 py-1 rounded bg-sky-700 text-white font-bold text-[10px]"
                >
                  {t('Adjust', lang)}
                </button>
                <button
                  onClick={() => {
                    sfx.coin();
                    onCloseModal();
                    onToast(`${t('Save as plan', lang)}: ${pl}`);
                  }}
                  className="px-2 py-1 rounded bg-emerald-700 text-white font-bold text-[10px]"
                >
                  {t('Save as plan', lang)}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-[#f3e4c6] text-[#2b190d] p-2.5 overflow-y-auto space-y-2.5">
      <div className="flex items-center justify-between gap-1.5">
        <button
          onClick={() => {
            sfx.tap();
            onNavigate('ninja');
          }}
          className="min-h-[34px] px-2.5 rounded-lg bg-gradient-to-b from-[#479bff] to-[#1c58b3] border border-[#ffd86b] text-white text-xs font-extrabold"
        >
          {t('⬅️ Back', lang)}
        </button>
        <div className="text-center">
          <div className="font-display font-black text-sm truncate">
            {t('Ninja deployed', lang)} ({state.lineup.slots.filter((s) => s !== null).length}/6)
          </div>
          <div className="text-[10px] text-amber-800 font-bold">{t('Deploy up to 6 Shinobi', lang)}</div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => {
              sfx.tap();
              onOpenModal(
                t('📘 Guide', lang),
                <div className="text-xs space-y-2 leading-relaxed max-h-[60vh] overflow-y-auto pr-0.5">
                  <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2.5 space-y-1">
                    <div className="font-extrabold text-[#5c210e]">{t('6v6 Squad', lang)} (3×3)</div>
                    <div>• <b>{t('Front Row', lang)}</b> ({lang === 'uk' ? 'права колонка' : 'right col'}): {lang === 'uk' ? 'Танки приймають удар першими.' : 'Tanks absorb first.'}</div>
                    <div>• <b>{t('Mid Row', lang)}</b>: {lang === 'uk' ? 'Бійці та Асасини.' : 'Fighters & Assassins.'}</div>
                    <div>• <b>{t('Back Row', lang)}</b> ({lang === 'uk' ? 'ліва колонка' : 'left col'}): {lang === 'uk' ? 'Маги та Медики (+15 ст. Чакри).' : 'Mages & Healers (+15 start Energy).'}</div>
                    <div className="text-[10.5px] text-amber-900/85 pt-0.5">
                      {lang === 'uk'
                        ? 'Після загибелі передньої лінії бійці НЕ змінюють позиції! Ходи визначаються за SPD (до 15 раундів).'
                        : 'Remaining fighters DO NOT shift slots when front-line dies! Turns act by SPD (up to 15 rounds).'}
                    </div>
                  </div>
                </div>
              );
            }}
            className="min-h-[34px] px-2 rounded-lg bg-gradient-to-b from-[#ff962e] to-[#b84a0b] border border-[#ffd86b] text-white text-[10.5px] font-extrabold"
          >
            {t('📘 Guide', lang)}
          </button>
          <button
            onClick={() => {
              sfx.tap();
              onOpenModal(
                t('☯️ Faction', lang),
                <div className="text-xs space-y-2 leading-relaxed">
                  <p>
                    🟢 <b>{tFaction('Shippu', lang)}</b> &gt; 🔴 <b>{tFaction('Union', lang)}</b> &gt; 🔵 <b>{tFaction('Rogue', lang)}</b> &gt; 🟡 <b>{tFaction('Kage', lang)}</b> &gt; 🟢 <b>{tFaction('Shippu', lang)}</b>
                  </p>
                  <p>
                    🟣 <b>{tFaction('Awakened', lang)}</b> ↔️ 🟠 <b>{tFaction('Super', lang)}</b> (+25% DMG, +20% HIT)
                  </p>
                </div>
              );
            }}
            className="min-h-[34px] px-2 rounded-lg bg-gradient-to-b from-[#a64dff] to-[#5a189a] border border-[#ffd86b] text-white text-[10.5px] font-extrabold"
          >
            {t('☯️ Faction', lang)}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-1 bg-[#231814] p-1 rounded-xl">
        {(['Main Story', 'Arena-Def', 'Challenger-Def', 'Ladder-Def'] as const).map((m) => (
          <button
            key={m}
            onClick={() => {
              sfx.tap();
              onUpdateState((p) => ({ ...p, lineup: { ...p.lineup, mode: m } }));
            }}
            className={`py-1.5 rounded-lg text-[9.5px] font-extrabold truncate px-1 ${
              state.lineup.mode === m ? 'bg-[#f7c948] text-[#2b190d]' : 'text-stone-300'
            }`}
          >
            {t(m, lang)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-black text-amber-900">
        <span>{t('Back Row', lang)}</span>
        <span>{t('Mid Row', lang)}</span>
        <span>{t('Front Row', lang)}</span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {state.lineup.slots.map((uid, idx) => {
          const n = state.ninjas.find((x) => x.uid === uid);
          const tpl = n ? TEMPLATES.find((x) => x.id === n.tid) : null;
          const slotCP = n && tpl ? calcNinjaCP(tpl, n.level, n.stars, n.adv, n.gearLevel || 1, n.astrolabeLv || 1, n.skillLevels, n.talents, n.equippedGear, n.skillBonusLevels, n.ultimateAwakened) : 0;
          return (
            <button
              key={idx}
              onClick={() => pickSlot(idx)}
              className={`h-24 rounded-xl border-2 flex flex-col items-center justify-center p-1 transition-transform active:scale-95 ${
                n && tpl
                  ? `${getStarCardBorder(n.stars)} bg-gradient-to-b from-[#3c2c22] to-[#1f1612] text-white`
                  : 'border-dashed border-[#946c3b] bg-[#e2cfa8] text-[#7a5832]'
              }`}
            >
              {n && tpl ? (
                <>
                  <div className="w-9 h-9 rounded-lg overflow-hidden border border-amber-300/40">
                    <ShinobiPortrait id={tpl.id} size={36} />
                  </div>
                  <div className="text-[9px] font-extrabold truncate max-w-full mt-0.5">
                    {tName(tpl.id, tpl.name, lang)}
                  </div>
                  <div className="text-[8px] font-num font-black text-[#ffd966]">⚔️ {fmtNum(slotCP)}</div>
                  <StarTierRow stars={n.stars} compact />
                </>
              ) : (
                <span className="text-lg font-bold">＋</span>
              )}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={openFormationModal}
          className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2 flex items-center justify-between text-[11px] font-extrabold active:scale-[0.99]"
        >
          <span className="truncate">🐉 {t(state.lineup.formation, lang)}</span>
          <span className="text-amber-700 shrink-0 ml-1">{t('Change', lang)}</span>
        </button>
        <button
          onClick={openBeastSwitchModal}
          className="bg-[#fff8ea] border border-[#cbb68f] rounded-xl p-2 flex items-center justify-between text-[11px] font-extrabold active:scale-[0.99]"
        >
          <span className="truncate">{beast.art} {t(beast.name, lang)}</span>
          <span className="text-amber-700 shrink-0 ml-1">{t('Tap to switch', lang)}</span>
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <button
          onClick={openPlanModal}
          className="min-h-[42px] rounded-xl bg-gradient-to-b from-[#479bff] to-[#1c58b3] border border-[#ffd86b] text-white font-extrabold text-[11px]"
        >
          {t('Tap to adjust', lang)}
        </button>
        <button
          onClick={() => {
            sfx.coin();
            const top6 = [...state.ninjas].sort((a, b) => b.level - a.level).slice(0, 6);
            onUpdateState((prev) => ({
              ...prev,
              lineup: {
                ...prev.lineup,
                slots: [
                  top6[4]?.uid || null,
                  top6[5]?.uid || null,
                  top6[3]?.uid || null,
                  top6[1]?.uid || null,
                  null,
                  top6[2]?.uid || null,
                  top6[0]?.uid || null,
                  null,
                  null,
                ],
              },
            }));
            onToast(t('Quick Deploy (6v6)', lang));
          }}
          className="min-h-[42px] rounded-xl bg-gradient-to-b from-[#ff962e] to-[#b84a0b] border border-[#ffd86b] text-white font-extrabold text-[11px]"
        >
          {t('Quick Deploy (6v6)', lang)}
        </button>
        <button
          onClick={() => {
            sfx.coin();
            onToast(t('Save Lineup', lang));
          }}
          className="min-h-[42px] rounded-xl bg-gradient-to-b from-[#48c958] to-[#247d2f] border border-[#ffd86b] text-white font-extrabold text-[11px]"
        >
          {t('Save Lineup', lang)}
        </button>
      </div>
    </div>
  );
};

export const AltarScreen: React.FC<NinjaScreensProps> = ({
  state,
  selectedUid,
  onSelectNinja,
  onNavigate,
  onUpdateState,
  onToast,
  onOpenModal,
}) => {
  const [altarMode, setAltarMode] = useState<'synthesize' | 'dismantle' | 'rollback' | 'senior' | 'reincarnation'>('synthesize');
  const [targetUid, setTargetUid] = useState<number>(selectedUid || state.ninjas[0]?.uid || 0);
  const [selected, setSelected] = useState<number[]>([]);
  const [factionFilter, setFactionFilter] = useState<FactionType | 'ALL'>('ALL');
  const [pickFodderMode, setPickFodderMode] = useState<boolean>(false);

  const modeLabels: Record<typeof altarMode, string> = {
    synthesize: 'Синтез',
    dismantle: 'Розбір',
    rollback: 'Відкат',
    senior: 'Просунутий відкат',
    reincarnation: 'Реінкарнація',
  };

  const targetNinja =
    state.ninjas.find((n) => n.uid === targetUid) ||
    state.ninjas.find((n) => n.uid === selectedUid) ||
    state.ninjas[0];
  const targetTpl = targetNinja
    ? TEMPLATES.find((tpl) => tpl.id === targetNinja.tid) || TEMPLATES[0]
    : TEMPLATES[0];

  const factionPool = TEMPLATES.filter(
    (tpl) => tpl.faction === targetTpl.faction && tpl.id !== targetTpl.id
  );
  const namedMat1Tpl = targetTpl;
  const namedMat2Tpl = factionPool[0] || targetTpl;
  const anyMatTpl = factionPool[1] || factionPool[0] || targetTpl;

  const sameHeroCopies = state.ninjas.filter(
    (n) => targetNinja && n.uid !== targetNinja.uid && n.tid === targetTpl.id
  );
  const namedMat2Copies = state.ninjas.filter(
    (n) => targetNinja && n.uid !== targetNinja.uid && n.tid === namedMat2Tpl.id
  );
  const sameFactionFodder = state.ninjas.filter((n) => {
    if (!targetNinja || n.uid === targetNinja.uid) return false;
    const nTpl = TEMPLATES.find((x) => x.id === n.tid);
    return nTpl?.faction === targetTpl.faction;
  });

  const filteredRoster = state.ninjas.filter((n) => {
    if (factionFilter === 'ALL') return true;
    const nTpl = TEMPLATES.find((x) => x.id === n.tid);
    return nTpl?.faction === factionFilter;
  });

  const targetTheme = FACTION_SCREEN_THEME[targetTpl.faction];
  const targetStats = targetNinja
    ? calcNinjaCombatStats(targetTpl, targetNinja)
    : null;
  const targetCP = targetNinja
    ? calcNinjaCP(
        targetTpl,
        targetNinja.level,
        targetNinja.stars,
        targetNinja.adv,
        targetNinja.gearLevel || 1,
        targetNinja.astrolabeLv || 1,
        targetNinja.skillLevels,
        targetNinja.talents,
        targetNinja.equippedGear,
        targetNinja.skillBonusLevels,
        targetNinja.ultimateAwakened
      )
    : 0;
  const targetCap = targetNinja ? getMaxLevelForStars(targetNinja.stars) : 100;

  const toggleMulti = (uid: number) => {
    sfx.tap();
    setSelected((prev) => (prev.includes(uid) ? prev.filter((x) => x !== uid) : [...prev, uid]));
  };

  const handleSynthesisSelectCard = (n: NinjaInstance) => {
    sfx.tap();
    if (!pickFodderMode) {
      setTargetUid(n.uid);
      onSelectNinja(n.uid);
      setSelected((prev) => prev.filter((id) => id !== n.uid));
      return;
    }
    if (targetNinja && n.uid === targetNinja.uid) {
      return onToast('Основного героя не можна використати як матеріал!');
    }
    setSelected((prev) => {
      if (prev.includes(n.uid)) return prev.filter((id) => id !== n.uid);
      if (prev.length >= 5) {
        onToast('Обрано максимум 5 матеріалів для синтезу.');
        return prev;
      }
      return [...prev, n.uid];
    });
  };

  const autoFillSynthesisMaterials = () => {
    sfx.tap();
    if (!targetNinja) return;
    const candidates = state.ninjas.filter((n) => {
      if (n.uid === targetNinja.uid) return false;
      const nTpl = TEMPLATES.find((x) => x.id === n.tid);
      return nTpl?.faction === targetTpl.faction || n.tid === targetTpl.id;
    });
    if (!candidates.length) {
      return onToast(`Немає запасних героїв фракції ${tFaction(targetTpl.faction, 'uk')}! Отримайте копії у Призові.`);
    }
    const ordered = [
      ...candidates.filter((c) => c.tid === targetTpl.id),
      ...candidates.filter((c) => c.tid !== targetTpl.id && !state.lineup.slots.includes(c.uid)),
      ...candidates.filter((c) => c.tid !== targetTpl.id && state.lineup.slots.includes(c.uid)),
    ];
    const maxConsume = Math.max(0, state.ninjas.length - 3);
    const pick = ordered.slice(0, Math.min(3, maxConsume)).map((c) => c.uid);
    if (!pick.length) {
      return onToast('Потрібно залишити щонайменше 3 герої в команді.');
    }
    setSelected(pick);
    setPickFodderMode(true);
    onToast(`Підібрано матеріалів: ${pick.length}`);
  };

  const executeSynthesis = () => {
    if (!targetNinja) return;
    if (targetNinja.stars >= 14) {
      return onToast('Цей герой вже досяг максимальних 14★!');
    }

    let fodderToUse = selected.filter((uid) => uid !== targetNinja.uid);
    if (!fodderToUse.length) {
      const spareSameFaction = state.ninjas.filter((n) => {
        if (n.uid === targetNinja.uid) return false;
        const nTpl = TEMPLATES.find((x) => x.id === n.tid);
        return (nTpl?.faction === targetTpl.faction || n.tid === targetTpl.id) && !state.lineup.slots.includes(n.uid);
      });
      if (spareSameFaction.length > 0 && state.ninjas.length - 1 >= 3) {
        fodderToUse = spareSameFaction.slice(0, Math.min(3, state.ninjas.length - 3)).map((c) => c.uid);
      }
    }

    if (!fodderToUse.length) {
      setPickFodderMode(true);
      return onToast('Оберіть матеріали тієї ж фракції або копії (кнопка «Авто» чи тап по слоту)!', );
    }

    if (state.ninjas.length - fodderToUse.length < 3) {
      return onToast('У ростері має залишатися щонайменше 3 ніндзя!');
    }

    const oldStars = targetNinja.stars;
    const newStars = Math.min(14, oldStars + 1);
    const oldCap = getMaxLevelForStars(oldStars);
    const newCap = getMaxLevelForStars(newStars);
    const oldSkills = targetNinja.skillLevels || [1, 1, 1, 1];
    const newSkills = oldSkills.map((lv, idx) =>
      newStars >= 6 + idx ? Math.min(3, lv + 1) : lv
    );
    const oldStats = calcNinjaCombatStats(targetTpl, targetNinja);
    const newStats = calcNinjaCombatStats(targetTpl, {
      ...targetNinja,
      stars: newStars,
      adv: Math.max(targetNinja.adv, newStars >= 7 ? targetNinja.adv + 1 : targetNinja.adv),
    });

    sfx.ultimate();
    onUpdateState((prev) => ({
      ...prev,
      ninjas: prev.ninjas
        .filter((n) => !fodderToUse.includes(n.uid))
        .map((n) =>
          n.uid === targetNinja.uid
            ? {
                ...n,
                stars: newStars,
                adv: Math.max(n.adv, newStars >= 7 ? n.adv + 1 : n.adv),
                skillLevels: newSkills,
              }
            : n
        ),
      lineup: {
        ...prev.lineup,
        slots: prev.lineup.slots.map((s) => (s && fodderToUse.includes(s) ? null : s)),
      },
    }));
    setSelected([]);
    setPickFodderMode(false);

    onOpenModal(
      'Успішний синтез!',
      <div className="space-y-3 text-xs">
        <div
          className="rounded-xl p-3 text-center text-white border-2 border-[#ffd84d]"
          style={{ background: targetTheme.bgStyle }}
        >
          <div className="flex justify-center mb-1.5">
            <ShinobiModelHero id={targetTpl.id} height={82} />
          </div>
          <div className="font-game font-black text-base text-[#ffd966] flex items-center justify-center gap-1.5">
            <FactionHexIcon faction={targetTpl.faction} size={18} />
            <span>{tName(targetTpl.id, targetTpl.name, 'uk')}</span>
          </div>
          <div className="flex items-center justify-center gap-2 mt-1.5">
            <span className="bg-black/60 px-2 py-0.5 rounded border border-white/20">
              <StarTierRow stars={oldStars} />
            </span>
            <span className="text-[#ffd84d] font-black text-base">»</span>
            <span className="bg-black/60 px-2 py-0.5 rounded border border-[#ffd84d]">
              <StarTierRow stars={newStars} />
            </span>
          </div>
        </div>

        <div className="bg-[#fff8ea] border-2 border-[#cbb68f] rounded-xl p-2.5 space-y-1.5 font-num">
          <div className="flex justify-between">
            <span className="font-game font-bold text-[#5c210e]">Макс. рівень</span>
            <span>
              {oldCap} <b className="text-emerald-700">→ {newCap}</b>
            </span>
          </div>
          <div className="flex justify-between">
            <span className="font-game font-bold text-[#5c210e]">АТК</span>
            <span>
              {fmtNum(oldStats.atk)} <b className="text-emerald-700">→ {fmtNum(newStats.atk)}</b>
            </span>
          </div>
          <div className="flex justify-between">
            <span className="font-game font-bold text-[#5c210e]">HP</span>
            <span>
              {fmtNum(oldStats.hp)} <b className="text-emerald-700">→ {fmtNum(newStats.hp)}</b>
            </span>
          </div>
          <div className="flex justify-between">
            <span className="font-game font-bold text-[#5c210e]">ЗАХ / ШВД</span>
            <span>
              {fmtNum(oldStats.def)}/{oldStats.spd}{' '}
              <b className="text-emerald-700">→ {fmtNum(newStats.def)}/{newStats.spd}</b>
            </span>
          </div>
          <div className="flex justify-between border-t border-[#e2cfb0] pt-1">
            <span className="font-game font-bold text-[#5c210e]">Навички</span>
            <span className="text-emerald-700 font-bold">
              {oldSkills.join('/')} → {newSkills.join('/')}
            </span>
          </div>
        </div>
      </div>
    );
  };

  const executeAltar = () => {
    if (altarMode === 'synthesize') {
      return executeSynthesis();
    }
    if (!selected.length) return onToast('Оберіть хоча б 1 ніндзя!');
    if (altarMode === 'dismantle') {
      if (state.ninjas.length - selected.length < 3) return onToast('Залиште мінімум 3 ніндзя в команді!');
      sfx.coin();
      const bonus = selected.length * 45000;
      const pills = selected.length * 60;
      onUpdateState((prev) => ({
        ...prev,
        player: {
          ...prev.player,
          gold: prev.player.gold + bonus,
          pills: prev.player.pills + pills,
          soulCoins: prev.player.soulCoins + selected.length * 400,
        },
        ninjas: prev.ninjas.filter((n) => !selected.includes(n.uid)),
        lineup: {
          ...prev.lineup,
          slots: prev.lineup.slots.map((s) => (s && selected.includes(s) ? null : s)),
        },
      }));
      setSelected([]);
      onToast(`Розбір завершено! +${fmtNum(bonus)} міді та +${pills} пігулок`);
    } else {
      if (state.player.reincarnationScrolls < 1) return onToast('Потрібен сувій переродження!');
      sfx.coin();
      onUpdateState((prev) => ({
        ...prev,
        player: {
          ...prev.player,
          reincarnationScrolls: Math.max(0, prev.player.reincarnationScrolls - 1),
          gold: prev.player.gold + 150000,
          pills: prev.player.pills + 180,
          skillEssence: (prev.player.skillEssence ?? 0) + 1200,
        },
      }));
      setSelected([]);
      onToast(`${modeLabels[altarMode]} виконано! Повернено ресурси.`);
    }
  };

  const selectedSelfCount = targetNinja ? 1 : 0;
  const selectedMat2Count =
    selected.filter((uid) => state.ninjas.find((n) => n.uid === uid)?.tid === namedMat2Tpl.id).length ||
    Math.min(1, namedMat2Copies.length);
  const selectedDupCount =
    selected.filter((uid) => state.ninjas.find((n) => n.uid === uid)?.tid === targetTpl.id).length ||
    Math.min(1, sameHeroCopies.length);
  const selectedFactionCount = selected.length || sameFactionFodder.length;

  return (
    <div className="flex flex-col h-full bg-[#f3e4c6] text-[#2b190d] overflow-hidden">
      {/* Top 5 Altar Mode Tabs */}
      <div className="flex bg-[#231814] border-b-2 border-[#8c5d30] overflow-x-auto no-scrollbar shrink-0">
        {(['synthesize', 'dismantle', 'rollback', 'senior', 'reincarnation'] as const).map((m) => (
          <button
            key={m}
            onClick={() => {
              sfx.tap();
              setAltarMode(m);
              setSelected([]);
              setPickFodderMode(false);
            }}
            className={`flex-1 min-w-[68px] min-h-[38px] px-1.5 text-[10px] font-game font-bold border-b-3 whitespace-nowrap ${
              altarMode === m
                ? 'text-[#f7c948] bg-[#f7c948]/15 border-[#f7c948]'
                : 'text-[#c2b092] border-transparent'
            }`}
          >
            {modeLabels[m]}
          </button>
        ))}
      </div>

      {/* Stage Area */}
      <div
        className="relative overflow-hidden text-white p-2.5 border-b-2 border-[#8c5d30] shrink-0"
        style={{ background: altarMode === 'synthesize' ? targetTheme.bgStyle : 'radial-gradient(circle at center,#5c1914 0%,#1c0c0a 100%)' }}
      >
        <img
          src={ALTAR_BG_URL}
          alt="Вівтар синтезу"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-25 select-none"
        />

        {altarMode === 'synthesize' && targetNinja && targetStats ? (
          <div className="relative z-10 space-y-2">
            {/* Upper Row: Left Current Level Stats + Center Art */}
            <div className="grid grid-cols-12 items-center gap-2">
              <div className="col-span-5 bg-black/55 border border-[#f7c948]/45 rounded-xl p-2 space-y-0.5 text-[10px] font-num backdrop-blur-[1px]">
                <div className="font-game font-bold text-[#ffd966] text-[10.5px] border-b border-white/15 pb-0.5 mb-0.5 flex justify-between">
                  <span>Рів.{targetNinja.level}/{targetCap}</span>
                  <span>{targetNinja.stars}★→{Math.min(14, targetNinja.stars + 1)}★</span>
                </div>
                <div className="flex justify-between"><span>⚔️ АТК</span><b>{fmtNum(targetStats.atk)}</b></div>
                <div className="flex justify-between"><span>❤️ HP</span><b className="text-emerald-300">{fmtNum(targetStats.hp)}</b></div>
                <div className="flex justify-between"><span>🛡️ ЗАХ</span><b>{fmtNum(targetStats.def)}</b></div>
                <div className="flex justify-between"><span>⚡ ШВД</span><b className="text-sky-300">{targetStats.spd}</b></div>
                <div className="flex justify-between border-t border-white/15 pt-0.5 text-[#ffd966]">
                  <span>БС</span><b>{fmtNum(targetCP)}</b>
                </div>
              </div>

              <div className="col-span-7 flex flex-col items-center justify-center text-center">
                <div className="flex items-center gap-1 bg-black/55 border border-white/20 px-2 py-0.5 rounded-md mb-1">
                  <FactionHexIcon faction={targetTpl.faction} size={14} />
                  <span className="font-game font-bold text-[11px] text-[#ffe26a] truncate max-w-[130px]">
                    {tName(targetTpl.id, targetTpl.name, 'uk')}
                  </span>
                </div>
                <div className="drop-shadow-[0_6px_12px_rgba(0,0,0,0.75)]">
                  <ShinobiModelHero id={targetTpl.id} height={96} />
                </div>
                <div className="mt-0.5 bg-black/55 px-2 py-0.5 rounded border border-white/15">
                  <StarTierRow stars={targetNinja.stars} />
                </div>
              </div>
            </div>

            {/* Bottom of Stage: 4 Material Slots + Yellow "Синтез" Button */}
            <div className="flex items-center gap-1.5 pt-0.5">
              <div className="grid grid-cols-4 gap-1 flex-1">
                {[
                  {
                    id: namedMat1Tpl.id,
                    label: 'Цей герой',
                    count: `${selectedSelfCount}/1`,
                    ready: true,
                    onTap: () => {
                      setPickFodderMode(false);
                      onToast('Основа: поточний вибраний герой');
                    },
                  },
                  {
                    id: targetTpl.id,
                    label: 'Копія',
                    count: `${Math.min(1, selectedDupCount)}/1`,
                    ready: selectedDupCount >= 1,
                    onTap: () => {
                      setPickFodderMode((v) => !v);
                      onToast(pickFodderMode ? 'Режим вибору основи' : 'Оберіть матеріали зі списку нижче');
                    },
                  },
                  {
                    id: namedMat2Tpl.id,
                    label: tName(namedMat2Tpl.id, namedMat2Tpl.name, 'uk'),
                    count: `${Math.min(1, selectedMat2Count)}/1`,
                    ready: selectedMat2Count >= 1,
                    onTap: () => {
                      setPickFodderMode(true);
                      onToast('Натисніть на героїв у списку нижче, щоб додати як матеріал');
                    },
                  },
                  {
                    id: anyMatTpl.id,
                    label: 'Фракція',
                    count: `${Math.min(3, selectedFactionCount)}/3`,
                    ready: selectedFactionCount >= 3,
                    onTap: () => autoFillSynthesisMaterials(),
                  },
                ].map((slot, sIdx) => (
                  <button
                    key={`${slot.id}_${sIdx}`}
                    onClick={() => {
                      sfx.tap();
                      slot.onTap();
                    }}
                    className={`relative rounded-lg border p-0.5 bg-black/70 flex flex-col items-center active:scale-95 transition-transform ${
                      slot.ready ? 'border-emerald-400/80' : 'border-red-400/60'
                    }`}
                  >
                    <div className="relative w-9 h-9 rounded overflow-hidden">
                      <ShinobiPortrait id={slot.id} size={36} className="w-full h-full" />
                      <div className="absolute top-0 left-0">
                        <FactionHexIcon faction={targetTpl.faction} size={11} />
                      </div>
                    </div>
                    <span
                      className={`text-[8.5px] font-num font-black leading-tight mt-0.5 ${
                        slot.ready ? 'text-emerald-300' : 'text-red-300'
                      }`}
                    >
                      {slot.count}
                    </span>
                  </button>
                ))}
              </div>

              <div className="flex flex-col gap-1 shrink-0 w-[86px]">
                <button
                  onClick={executeSynthesis}
                  className="w-full min-h-[36px] rounded-xl bg-gradient-to-b from-[#ffd54f] to-[#d98a10] border-2 border-[#fff3b0] text-[#3a1a03] font-game font-black text-xs shadow active:scale-95"
                >
                  Синтез
                </button>
                <button
                  onClick={autoFillSynthesisMaterials}
                  className="w-full min-h-[18px] rounded bg-black/65 border border-[#f7c948]/60 text-[#ffe799] text-[8.5px] font-bold active:scale-95"
                >
                  {pickFodderMode ? `Мат-ли (${selected.length})` : 'Авто-підбір'}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="relative z-10">
            {altarMode === 'dismantle' && (
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="rounded-xl overflow-hidden border border-[#f7c948]">
                    <ShinobiPortrait id="tsunade" size={40} />
                  </div>
                  <div className="text-xs">
                    <div className="font-game font-bold text-[#f7c948]">Вівтар розбору</div>
                    <div className="text-[10px] font-num">{selected.length}/15 обрано</div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    sfx.tap();
                    const spare = state.ninjas
                      .filter((n) => !state.lineup.slots.includes(n.uid))
                      .slice(-3)
                      .map((n) => n.uid);
                    setSelected(spare);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-[#479bff] text-white text-[10px] font-extrabold"
                >
                  Авто-вибір
                </button>
              </div>
            )}

            {(altarMode === 'rollback' || altarMode === 'senior' || altarMode === 'reincarnation') && (
              <div className="flex items-center justify-between text-xs">
                <div>
                  <div className="font-game font-bold text-[#f7c948]">
                    {altarMode === 'reincarnation'
                      ? `Реінкарнація (${selected.length}/5)`
                      : 'Оберіть 7★ / 8★ / 9★ ніндзя для відкату'}
                  </div>
                  <div className="text-[10px] text-amber-100/80">
                    Повертає пігулки, мідь, спорядження, маґатами та есенцію
                  </div>
                </div>
                <span className="font-num bg-black/60 border border-[#f7c948] px-2 py-1 rounded-lg text-[10px]">
                  🪙 {state.player.reincarnationScrolls}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Lower Header: "Доступні ніндзя" + Hexagon Faction Filter */}
      <div className="px-2.5 py-1.5 bg-[#2c2019] border-b border-[#59412b] flex items-center justify-between gap-1.5 shrink-0">
        <div className="text-[10.5px] font-game font-bold text-[#ffe26a] whitespace-nowrap">
          Доступні ніндзя <span className="font-num text-white/80">({filteredRoster.length})</span>
        </div>
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          <button
            onClick={() => {
              sfx.tap();
              setFactionFilter('ALL');
            }}
            className={`px-2 py-0.5 rounded border text-[9.5px] font-bold shrink-0 ${
              factionFilter === 'ALL'
                ? 'border-[#f7c948] bg-[#5a3818] text-[#f7c948]'
                : 'border-[#785937] bg-[#1a120e] text-white/85'
            }`}
          >
            Всі
          </button>
          {(['Shippu', 'Union', 'Rogue', 'Kage', 'Awakened', 'Super'] as FactionType[]).map((f) => (
            <button
              key={f}
              onClick={() => {
                sfx.tap();
                setFactionFilter(f);
              }}
              className={`p-0.5 rounded border shrink-0 transition-transform active:scale-95 ${
                factionFilter === f
                  ? 'border-[#f7c948] bg-[#5a3818] scale-105'
                  : 'border-[#785937]/70 bg-[#1a120e] opacity-80'
              }`}
              title={tFaction(f, 'uk')}
            >
              <FactionHexIcon faction={f} size={18} />
            </button>
          ))}
        </div>
      </div>

      {/* 5 Cards Per Row with Star Progress (4/6, 5/6) */}
      <div className="grid grid-cols-5 gap-1.5 p-2 overflow-y-auto flex-1 content-start">
        {filteredRoster.map((n) => {
          const tpl = TEMPLATES.find((x) => x.id === n.tid) || TEMPLATES[0];
          const isTarget = altarMode === 'synthesize' && targetNinja?.uid === n.uid;
          const isSel = selected.includes(n.uid);
          const starGoal = n.stars < 6 ? 6 : Math.min(14, n.stars + 1);
          return (
            <button
              key={n.uid}
              onClick={() =>
                altarMode === 'synthesize' ? handleSynthesisSelectCard(n) : toggleMulti(n.uid)
              }
              className={`relative bg-gradient-to-b from-[#3c2c22] to-[#1f1612] border-2 rounded-lg p-0.5 text-center text-white active:scale-95 transition-transform ${
                isTarget
                  ? 'border-[#ffd84d] shadow-[0_0_8px_#ffd84d]'
                  : isSel
                    ? 'border-[#00ff88] shadow-[0_0_8px_#00ff88]'
                    : getStarCardBorder(n.stars)
              }`}
            >
              <span className="absolute top-0.5 left-0.5 z-10 text-[8px] font-bold bg-black/85 px-1 rounded font-num">
                {n.level}
              </span>
              <span className="absolute top-0.5 right-0.5 z-10">
                <FactionHexIcon faction={tpl.faction} size={11} />
              </span>
              {isTarget && (
                <span className="absolute bottom-5 left-1/2 -translate-x-1/2 z-10 bg-[#ffd84d] text-[#3a1a03] text-[7px] font-black px-1 rounded">
                  ОСНОВА
                </span>
              )}
              <div className="w-11 h-11 mx-auto mt-2 mb-0.5 rounded overflow-hidden">
                <ShinobiPortrait id={tpl.id} size={44} className="w-full h-full" />
              </div>
              <div className="text-[8px] font-bold truncate leading-tight">
                {tName(tpl.id, tpl.name, 'uk')}
              </div>
              <div className="flex items-center justify-center gap-0.5 mt-0.5">
                <span className="text-[8px] font-num font-black px-1 rounded bg-black/70 text-[#ffe26a]">
                  {n.stars}/{starGoal}★
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Bottom Action Bar */}
      <div className="flex gap-2 p-2 bg-[#231914] border-t border-[#8c5d30] shrink-0">
        {altarMode === 'synthesize' ? (
          <button
            onClick={() => {
              sfx.tap();
              setPickFodderMode((v) => !v);
            }}
            className={`flex-1 min-h-[38px] rounded-xl border text-xs font-game font-bold ${
              pickFodderMode
                ? 'bg-emerald-800 border-emerald-300 text-white'
                : 'bg-[#36251c] border-[#ffd86b] text-[#ffe26a]'
            }`}
          >
            {pickFodderMode ? `✓ Вибір матеріалів (${selected.length})` : `Обрати матеріали (${selected.length})`}
          </button>
        ) : (
          <button
            onClick={executeAltar}
            className="flex-1 min-h-[38px] rounded-xl bg-gradient-to-b from-[#ff962e] to-[#b84a0b] border border-[#ffd86b] text-white font-game font-bold text-xs"
          >
            {modeLabels[altarMode]} ({selected.length})
          </button>
        )}
        <button
          onClick={() => onNavigate('konoha')}
          className="min-h-[38px] px-4 rounded-xl bg-gradient-to-b from-[#e03e36] to-[#8c1711] border border-[#ffd86b] text-white font-game font-bold text-xs"
        >
          Назад
        </button>
      </div>
    </div>
  );
};

