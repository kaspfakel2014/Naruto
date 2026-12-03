import React, { useRef, useState } from 'react';
import { KONOHA_BG_URL } from '../data/shinobiData';
import { t } from '../data/translations';
import { ScreenName } from '../types/game';
import { sfx } from '../utils/audio';
import { GameIconId, GameSvgIcon } from './ShinobiArt';

export type MainMenuWindowId =
  | 'title'
  | 'seal'
  | 'maskgift'
  | 'monthly'
  | 'weekly'
  | 'firstgift'
  | 'exclusive'
  | 'megasummon'
  | 'treasure'
  | 'resonance'
  | 'draws10k'
  | 'dailyquests';

interface KonohaMapProps {
  lang?: 'en' | 'uk';
  onNavigate: (screen: ScreenName) => void;
  onOpenBenefit: (tab: 'topup' | 'vip' | 'daily' | 'privilege') => void;
  onOpenIdle: () => void;
  onOpenQuests: () => void;
  onOpenChat: () => void;
  onOpenMenuWindow: (id: MainMenuWindowId) => void;
  onOpenRanking: () => void;
}

export const KonohaMap: React.FC<KonohaMapProps> = ({
  lang,
  onNavigate,
  onOpenBenefit,
  onOpenIdle,
  onOpenQuests,
  onOpenChat,
  onOpenMenuWindow,
  onOpenRanking,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const dragState = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });
  const [bgError, setBgError] = useState(false);

  const topEvents: { name: string; icon: GameIconId; dot: boolean; fn: () => void }[] = [
    { name: 'Guild War', icon: 'war', dot: true, fn: () => onNavigate('war') },
    { name: 'Cross Server', icon: 'crossserver', dot: false, fn: () => onNavigate('war') },
    { name: 'Hero Rankings', icon: 'ranking', dot: true, fn: onOpenRanking },
    { name: 'Title', icon: 'title', dot: false, fn: () => onOpenMenuWindow('title') },
    { name: 'Seal', icon: 'seal', dot: false, fn: () => onOpenMenuWindow('seal') },
    { name: 'Benefit', icon: 'benefit', dot: true, fn: () => onOpenBenefit('privilege') },
    { name: 'Privilege', icon: 'privilege', dot: false, fn: () => onOpenBenefit('vip') },
    { name: "Mask's Gift", icon: 'maskgift', dot: true, fn: () => onOpenMenuWindow('maskgift') },
    { name: 'Monthly Pass', icon: 'monthly', dot: false, fn: () => onOpenMenuWindow('monthly') },
    { name: 'Weekly Pass', icon: 'weekly', dot: false, fn: () => onOpenMenuWindow('weekly') },
    { name: 'First Gift', icon: 'firstgift', dot: true, fn: () => onOpenMenuWindow('firstgift') },
    { name: 'Exclusive', icon: 'exclusive', dot: true, fn: () => onOpenMenuWindow('exclusive') },
    { name: 'Dark Bounty', icon: 'bounty', dot: false, fn: onOpenQuests },
    { name: 'Rank', icon: 'rank', dot: false, fn: () => onNavigate('war') },
  ];

  const buildings: { name: string; icon: GameIconId; left: number; top: string; act: () => void }[] = [
    { name: 'Lucky Treasure', icon: 'lucky', left: 32, top: '61%', act: () => onNavigate('lucky') },
    { name: 'Collect', icon: 'collect', left: 132, top: '47%', act: onOpenIdle },
    { name: 'Sage Regions Trial', icon: 'sage', left: 225, top: '33%', act: () => onNavigate('tower') },
    { name: 'Road To Ninja', icon: 'road', left: 335, top: '45%', act: () => onNavigate('tower') },
    { name: 'Mystic Merchant', icon: 'merchant', left: 430, top: '60%', act: () => onNavigate('shop') },
    { name: 'Great Ninja War', icon: 'war', left: 540, top: '36%', act: () => onNavigate('war') },
    { name: 'Arena', icon: 'arena', left: 615, top: '54%', act: () => onNavigate('war') },
    { name: 'Shop', icon: 'shop', left: 715, top: '67%', act: () => onNavigate('shop') },
    { name: 'Kinjutsu Recruit', icon: 'kinjutsu', left: 825, top: '37%', act: () => onNavigate('kinjutsu') },
    { name: 'Recruit Ninja', icon: 'recruit', left: 905, top: '57%', act: () => onNavigate('recruit') },
    { name: 'Ninja Altar', icon: 'altar', left: 1030, top: '40%', act: () => onNavigate('altar') },
    { name: 'Workshop', icon: 'workshop', left: 1150, top: '61%', act: () => onNavigate('workshop') },
    { name: 'Ninja Resonance', icon: 'resonance', left: 1285, top: '44%', act: () => onOpenMenuWindow('resonance') },
    { name: 'Treasure', icon: 'treasure', left: 1410, top: '60%', act: () => onOpenMenuWindow('treasure') },
  ];

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!scrollRef.current) return;
    dragState.current = {
      active: true,
      startX: e.pageX,
      scrollLeft: scrollRef.current.scrollLeft,
      moved: false,
    };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dragState.current.active || !scrollRef.current) return;
    const dx = e.pageX - dragState.current.startX;
    if (Math.abs(dx) > 5) dragState.current.moved = true;
    scrollRef.current.scrollLeft = dragState.current.scrollLeft - dx;
  };

  const handleMouseUp = () => {
    dragState.current.active = false;
  };

  const quickScrollTo = (leftPx: number) => {
    sfx.tap();
    scrollRef.current?.scrollTo({ left: Math.max(0, leftPx - 100), behavior: 'smooth' });
  };

  return (
    <div className="relative w-full h-full flex flex-col overflow-hidden bg-[#1e1510]">
      {/* TOP 2x7 EVENT ICON GRID */}
      <div className="absolute top-1.5 left-1.5 right-1.5 z-20 grid grid-cols-7 gap-x-1 gap-y-1.5 pointer-events-none">
        {topEvents.map((ev, i) => (
          <button
            key={i}
            onClick={() => {
              sfx.tap();
              ev.fn();
            }}
            className="pointer-events-auto flex flex-col items-center active:scale-95 transition-transform"
          >
            <div className="relative w-9 h-9 rounded-xl bg-gradient-to-b from-[#3d281e]/95 to-[#160e0b]/95 border border-[#f7c948]/90 flex items-center justify-center shadow-[0_3px_8px_rgba(0,0,0,0.65)]">
              <GameSvgIcon id={ev.icon} size={22} />
              {ev.dot && (
                <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-red-600 border border-white shadow" />
              )}
            </div>
            <span className="text-[7px] font-extrabold text-white drop-shadow-[0_1px_3px_#000] leading-tight mt-0.5 truncate max-w-full">
              {t(ev.name, lang)}
            </span>
          </button>
        ))}
      </div>

      {/* RIGHT VERTICAL SIDEBAR */}
      <div className="absolute top-26 right-2 z-20 flex flex-col gap-1.5 items-center">
        <button
          onClick={() => {
            sfx.tap();
            onOpenMenuWindow('draws10k');
          }}
          className="flex flex-col items-center active:scale-95"
        >
          <div className="relative w-9.5 h-9.5 rounded-xl bg-gradient-to-b from-[#6b1b15]/95 to-[#240806]/95 border border-[#f7c948] flex items-center justify-center shadow-lg">
            <GameSvgIcon id="draws10k" size={22} />
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-red-600 border border-white" />
          </div>
          <span className="text-[7px] font-extrabold text-[#ffe799] drop-shadow-[0_1px_3px_#000] mt-0.5">
            {t('10k Draws', lang)}
          </span>
        </button>

        <button
          onClick={() => {
            sfx.tap();
            onOpenMenuWindow('dailyquests');
          }}
          className="flex flex-col items-center active:scale-95"
        >
          <div className="relative w-9.5 h-9.5 rounded-xl bg-gradient-to-b from-[#1f4f32]/95 to-[#0b1f13]/95 border border-[#f7c948] flex items-center justify-center shadow-lg">
            <GameSvgIcon id="dailyquests" size={22} />
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-red-600 border border-white" />
          </div>
          <span className="text-[7px] font-extrabold text-white drop-shadow-[0_1px_3px_#000] mt-0.5">
            {t('Daily', lang)}
          </span>
        </button>

        <button
          onClick={() => {
            sfx.tap();
            onOpenMenuWindow('megasummon');
          }}
          className="flex flex-col items-center active:scale-95"
        >
          <div className="relative w-9.5 h-9.5 rounded-xl bg-gradient-to-b from-[#3f1b38]/95 to-[#180a16]/95 border border-[#f7c948] flex items-center justify-center shadow-lg">
            <GameSvgIcon id="megasummon" size={22} />
          </div>
          <span className="text-[7px] font-extrabold text-white drop-shadow-[0_1px_3px_#000] mt-0.5">
            {t('Exclusive', lang)}
          </span>
        </button>

        <button
          onClick={() => {
            sfx.tap();
            onOpenBenefit('daily');
          }}
          className="flex flex-col items-center active:scale-95"
        >
          <div className="w-9.5 h-9.5 rounded-xl bg-gradient-to-b from-[#3d281e]/95 to-[#160e0b]/95 border border-[#f7c948] flex items-center justify-center shadow-lg">
            <GameSvgIcon id="discount" size={22} />
          </div>
          <span className="text-[7px] font-extrabold text-white drop-shadow-[0_1px_3px_#000] mt-0.5">
            {t('Benefit', lang)}
          </span>
        </button>

        <button
          onClick={() => {
            sfx.tap();
            onOpenChat();
          }}
          className="relative w-10 h-10 rounded-full bg-gradient-to-b from-[#332219]/95 to-[#140d0a]/95 border-2 border-[#f7c948] flex items-center justify-center shadow-lg active:scale-95"
          aria-label="Server Chat"
        >
          <GameSvgIcon id="chat" size={20} />
          <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[8.5px] font-black px-1.5 rounded-full border border-white font-num">
            34
          </span>
        </button>
      </div>

      {/* PANORAMIC KONOHA VILLAGE SCENERY */}
      <div
        ref={scrollRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className="w-full h-full overflow-x-auto overflow-y-hidden no-scrollbar cursor-grab active:cursor-grabbing relative touch-pan-x"
      >
        <div
          className="relative h-full w-[1560px]"
          style={{
            background:
              'radial-gradient(circle at 55% 22%, rgba(255,214,130,0.35), transparent 55%), linear-gradient(180deg, #5ba5d9 0%, #9fd4ea 25%, #3c6932 35%, #5c4b37 60%, #2e231b 100%)',
          }}
        >
          {!bgError && (
            <img
              src={KONOHA_BG_URL}
              alt="Konoha Hidden Leaf Village Panorama"
              referrerPolicy="no-referrer"
              onError={() => setBgError(true)}
              draggable={false}
              className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
            />
          )}

          {/* Measured atmospheric scrim for crisp top icon & label contrast */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/10 to-black/50 pointer-events-none" />

          {/* Interactive Konoha Signposts & Building Hotspots */}
          {buildings.map((b) => (
            <button
              key={b.name}
              onClick={() => {
                if (dragState.current.moved) return;
                sfx.tap();
                b.act();
              }}
              style={{ left: `${b.left}px`, top: b.top }}
              className="group absolute min-w-[104px] min-h-[56px] flex flex-col items-center justify-center active:scale-95 transition-transform cursor-pointer"
            >
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-b from-[#3d271c]/92 to-[#170f0b]/95 border-2 border-[#f7c948] shadow-[0_8px_18px_rgba(0,0,0,0.75)] flex items-center justify-center group-hover:scale-105 transition-transform">
                <GameSvgIcon id={b.icon} size={28} />
              </div>
              <div className="-mt-1.5 bg-gradient-to-r from-[#1a100c]/95 via-[#2e1c14]/95 to-[#1a100c]/95 border border-[#f7c948] text-[#ffe9a8] text-[9.5px] font-extrabold px-2.5 py-0.5 rounded-md shadow-[0_3px_8px_rgba(0,0,0,0.8)] whitespace-nowrap">
                {t(b.name, lang)}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* BOTTOM QUICK-SCROLL NAVIGATION BAR */}
      <div className="absolute bottom-2 left-2 right-2 z-20 flex items-center gap-1.5 overflow-x-auto no-scrollbar bg-[#140d0a]/88 backdrop-blur-sm border border-[#8c5d30] rounded-xl px-2 py-1.5 shadow-lg">
        <button
          onClick={() => quickScrollTo(40)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#2e2018] border border-[#8c5d30]/60 text-[10px] font-bold text-amber-100 whitespace-nowrap shrink-0 active:scale-95"
        >
          <GameSvgIcon id="lucky" size={14} />
          <span>{t('Lucky Treasure', lang)}</span>
        </button>
        <button
          onClick={() => quickScrollTo(550)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#2e2018] border border-[#8c5d30]/60 text-[10px] font-bold text-amber-100 whitespace-nowrap shrink-0 active:scale-95"
        >
          <GameSvgIcon id="shop" size={14} />
          <span>{t('Shop', lang)} &amp; {t('Arena', lang)}</span>
        </button>
        <button
          onClick={() => quickScrollTo(920)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#2e2018] border border-[#8c5d30]/60 text-[10px] font-bold text-amber-100 whitespace-nowrap shrink-0 active:scale-95"
        >
          <GameSvgIcon id="recruit" size={14} />
          <span>{t('Recruit Ninja', lang)} &amp; {t('Ninja Altar', lang)}</span>
        </button>
        <button
          onClick={() => quickScrollTo(1320)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#2e2018] border border-[#8c5d30]/60 text-[10px] font-bold text-amber-100 whitespace-nowrap shrink-0 active:scale-95"
        >
          <GameSvgIcon id="resonance" size={14} />
          <span>{t('Ninja Resonance', lang)}</span>
        </button>
      </div>
    </div>
  );
};
