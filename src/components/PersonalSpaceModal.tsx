import React, { useState } from 'react';
import {
  FACTIONS,
  KONOHA_BG_URL,
  PERSONAL_TITLES,
  TEMPLATES,
} from '../data/shinobiData';
import { GameState } from '../types/game';
import { sfx } from '../utils/audio';
import { t, tName } from '../data/translations';
import { ShinobiModelHero, ShinobiPortrait } from './ShinobiArt';

interface PersonalSpaceModalProps {
  state: GameState;
  profileAvatarId: string;
  equippedTitleId: string;
  musicOn: boolean;
  onChangeAvatar: (id: string) => void;
  onChangeTitle: (id: string) => void;
  onToggleMusic: () => void;
  onChangeLang?: (lang: 'en' | 'uk') => void;
  onRename: (name: string) => void;
  onInspectNinja: (uid: number) => void;
  onReturnToTitle: () => void;
  onToast: (msg: string) => void;
  onClose: () => void;
}

const IMAGE_MODELS: { id: string; label: string; skinLabel: string }[] = [
  { id: 'pain', label: 'Pain – Deva', skinLabel: 'Nagato – Six Paths' },
  { id: 'madara', label: 'Uchiha Madara', skinLabel: 'Madara – Susanoo' },
  { id: 'nagato', label: 'Nagato Uzumaki', skinLabel: 'Nagato – Rinnegan' },
  { id: 'naruto_kcm', label: 'Naruto – KCM2', skinLabel: 'Naruto – Sage Mode' },
  { id: 'sasuke_rinne', label: 'Sasuke – Rinnegan', skinLabel: 'Sasuke – Taka' },
  { id: 'kakashi_dms', label: 'Kakashi – DMS', skinLabel: 'Kakashi – ANBU' },
  { id: 'itachi', label: 'Itachi – Akatsuki', skinLabel: 'Itachi – ANBU' },
  { id: 'tsunade', label: 'Tsunade – Hokage', skinLabel: 'Tsunade – Sannin' },
];

export const PersonalSpaceModal: React.FC<PersonalSpaceModalProps> = ({
  state,
  profileAvatarId,
  equippedTitleId,
  musicOn,
  onChangeAvatar,
  onChangeTitle,
  onToggleMusic,
  onChangeLang,
  onRename,
  onInspectNinja,
  onReturnToTitle,
  onToast,
  onClose,
}) => {
  const lang = state.lang || 'uk';
  const [subView, setSubView] = useState<'space' | 'image' | 'title' | 'setting'>('space');
  const [skinTab, setSkinTab] = useState<'default' | 'skin'>('default');
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(state.player.name);
  const [sfxEnabled, setSfxEnabled] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [highQuality, setHighQuality] = useState(true);
  const [chatDot, setChatDot] = useState(true);
  const [hideVip, setHideVip] = useState(false);

  const activeTitle = PERSONAL_TITLES.find((titleItem) => titleItem.id === equippedTitleId) || PERSONAL_TITLES[0];
  const activeModel = IMAGE_MODELS.find((m) => m.id === profileAvatarId) || IMAGE_MODELS[0];

  const lineupNinjas = state.lineup.slots
    .filter((id): id is number => id !== null)
    .map((uid) => state.ninjas.find((n) => n.uid === uid))
    .filter((n): n is NonNullable<typeof n> => Boolean(n));

  const titleHeader =
    subView === 'space'
      ? t('Personal Space', lang)
      : subView === 'image'
        ? t('Image & Hero Model', lang)
        : subView === 'title'
          ? t('Title Hall', lang)
          : t('System Setting', lang);

  return (
    <div onClick={onClose} className="absolute inset-0 z-40 bg-black/82 flex items-center justify-center p-3">
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-h-[88%] overflow-y-auto bg-[#f5e7cb] text-[#2b190d] border-3 border-[#7d4e24] rounded-2xl shadow-2xl overflow-hidden"
      >
        {/* Scroll Header */}
        <div className="bg-gradient-to-r from-[#3b2517] via-[#5e3a22] to-[#3b2517] px-3 py-2 flex items-center justify-between border-b-2 border-[#f7c948]">
          <div className="flex items-center gap-2">
            {subView !== 'space' && (
              <button
                onClick={() => {
                  sfx.tap();
                  setSubView('space');
                }}
                className="px-2 py-0.5 rounded bg-black/50 border border-[#f7c948] text-[#ffe799] text-[10px] font-extrabold active:scale-95"
              >
                ⬅️ {t('Back', lang)}
              </button>
            )}
            <h3 className="font-display font-black text-sm text-[#ffe799]">{titleHeader}</h3>
          </div>
          <button
            onClick={() => {
              sfx.tap();
              onClose();
            }}
            className="w-7 h-7 rounded-full bg-[#b8251e] border border-[#f7c948] text-white font-black text-xs"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* PERSONAL SPACE OVERVIEW */}
        {subView === 'space' && (
          <div className="p-3 space-y-3 text-xs">
            <div className="relative rounded-xl overflow-hidden border-2 border-[#8c5d30] bg-[#1a110e]">
              <img
                src={KONOHA_BG_URL}
                alt="Konoha"
                referrerPolicy="no-referrer"
                className="w-full h-24 object-cover opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25" />
              <div className="relative -mt-8 pb-2 flex flex-col items-center">
                <div
                  className={`px-3 py-0.5 rounded-full bg-gradient-to-r ${activeTitle.color} border border-[#fff3b0] text-[10px] font-display font-black text-white shadow-lg mb-1`}
                >
                  🔥 {t(activeTitle.name, lang)}
                </div>
                <button
                  onClick={() => {
                    sfx.tap();
                    setSubView('image');
                  }}
                  className="relative w-16 h-16 rounded-full border-3 border-[#f7c948] overflow-hidden bg-[#1e1512] shadow-xl active:scale-95"
                >
                  <ShinobiPortrait id={profileAvatarId} size={64} />
                  <span className="absolute bottom-0 inset-x-0 bg-black/80 text-[8.5px] font-extrabold text-[#ffe799] text-center py-0.5">
                    {t('Change', lang)}
                  </span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-center gap-1.5">
              {editingName ? (
                <div className="flex items-center gap-1">
                  <input
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="px-2 py-1 rounded border border-[#8c5d30] bg-white text-xs font-bold"
                  />
                  <button
                    onClick={() => {
                      onRename(nameInput.trim() || 'Kasper');
                      setEditingName(false);
                    }}
                    className="px-2 py-1 rounded bg-emerald-700 text-white text-[10px] font-extrabold"
                  >
                    {t('Save', lang)}
                  </button>
                </div>
              ) : (
                <>
                  <span className="font-display font-black text-base text-[#5c210e]">{state.player.name}</span>
                  <button
                    onClick={() => setEditingName(true)}
                    className="text-xs px-1.5 py-0.5 rounded bg-[#e8d5b0] border border-[#b58442]"
                    aria-label="Edit Name"
                  >
                    ✏️
                  </button>
                </>
              )}
            </div>

            <div className="grid grid-cols-2 gap-1.5 font-num text-[11px]">
              <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-lg px-2.5 py-1.5 flex justify-between">
                <span className="text-amber-900/75 font-bold">{t('Level', lang)}</span>
                <b>{state.player.level}</b>
              </div>
              <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-lg px-2.5 py-1.5 flex justify-between">
                <span className="text-amber-900/75 font-bold">{t('Guild', lang)}</span>
                <b>{state.guild.name}</b>
              </div>
              <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-lg px-2.5 py-1.5 flex justify-between">
                <span className="text-amber-900/75 font-bold">{t('VIP', lang)}</span>
                <b>{hideVip ? t('Hidden', lang) : `VIP ${state.player.vip}`}</b>
              </div>
              <div className="bg-[#fff8ea] border border-[#cbb68f] rounded-lg px-2.5 py-1.5 flex justify-between">
                <span className="text-amber-900/75 font-bold">{t('Rank', lang)}</span>
                <b>{state.player.kageRank}</b>
              </div>
            </div>

            {/* 3 Icon Actions: Image / Title / Setting */}
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'image' as const, icon: '🥷', label: t('Image', lang) },
                { id: 'title' as const, icon: '🎖️', label: t('Title', lang) },
                { id: 'setting' as const, icon: '⚙️', label: t('Setting', lang) },
              ].map((btn) => (
                <button
                  key={btn.id}
                  onClick={() => {
                    sfx.tap();
                    setSubView(btn.id);
                  }}
                  className="bg-[#fff8ea] border-2 border-[#cbb68f] rounded-xl py-2 flex flex-col items-center gap-0.5 active:scale-95 hover:border-[#f7c948]"
                >
                  <span className="text-xl">{btn.icon}</span>
                  <span className="text-[11px] font-extrabold text-[#5c210e]">{btn.label}</span>
                </button>
              ))}
            </div>

            {/* Ninja Display */}
            <div className="space-y-1.5">
              <div className="text-center font-display font-black text-xs text-[#5c210e]">
                {t('— Ninja Display —', lang)}
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {lineupNinjas.slice(0, 5).map((n) => {
                  const tpl = TEMPLATES.find((x) => x.id === n.tid) || TEMPLATES[0];
                  return (
                    <button
                      key={n.uid}
                      onClick={() => {
                        sfx.tap();
                        onClose();
                        onInspectNinja(n.uid);
                      }}
                      className="relative bg-[#1e1512] border-2 border-[#f7c948] rounded-lg p-0.5 text-white text-center active:scale-95"
                    >
                      <span className="absolute top-0.5 left-0.5 text-[9px]">{FACTIONS[tpl.faction].icon}</span>
                      <span className="absolute top-0.5 right-0.5 bg-black/80 px-1 rounded text-[8px] font-num font-black text-[#ffd966]">
                        {n.level}
                      </span>
                      <div className="w-full aspect-square rounded overflow-hidden">
                        <ShinobiPortrait id={tpl.id} size={56} className="w-full h-full" />
                      </div>
                      <div className="text-[8px] font-extrabold text-amber-300">{n.stars}★</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* IMAGE & HERO MODEL VIEWER */}
        {subView === 'image' && (
          <div className="p-3 space-y-2.5 text-xs">
            <div className="bg-[radial-gradient(circle_at_center,#7a3622_0%,#210e0a_100%)] text-white border-2 border-[#f7c948] rounded-xl p-2.5 grid grid-cols-[130px_1fr] items-center gap-2">
              <div className="flex items-center justify-center">
                <ShinobiModelHero id={activeModel.id} height={148} />
              </div>
              <div className="space-y-1.5">
                <div className="font-display font-black text-sm text-[#ffd966]">
                  {skinTab === 'default' ? tName(activeModel.id, activeModel.label, lang) : activeModel.skinLabel}
                </div>
                <div className="bg-black/45 border border-[#f7c948]/35 rounded-lg p-1.5">
                  <div className="text-[9.5px] font-extrabold text-amber-300">{t('Access method', lang)}</div>
                  <div className="text-[10.5px] text-stone-100">{t('Current image unlocked', lang)}</div>
                </div>
                <div className="bg-black/45 border border-[#f7c948]/35 rounded-lg p-1.5">
                  <div className="text-[9.5px] font-extrabold text-amber-300">{t('Attribute bonus', lang)}</div>
                  <div className="text-[10.5px] text-stone-200">
                    {skinTab === 'skin' ? `${t('ATK', lang)} +2% · HP +2%` : t('No attribute bonus', lang)}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {(['default', 'skin'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => {
                    sfx.tap();
                    setSkinTab(tab);
                  }}
                  className={`py-1.5 rounded-lg border font-extrabold text-xs ${
                    skinTab === tab
                      ? 'bg-[#e8b954] border-[#8c5d30] text-[#2b190d]'
                      : 'bg-[#d9c39b] border-[#b58442] text-stone-700'
                  }`}
                >
                  {t(tab, lang)}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-4 gap-2">
              {IMAGE_MODELS.map((m) => {
                const using = m.id === profileAvatarId;
                const mName = tName(m.id, m.label, lang);
                return (
                  <button
                    key={m.id}
                    onClick={() => {
                      sfx.tap();
                      onChangeAvatar(m.id);
                      onToast(`${lang === 'uk' ? 'Обрано образ:' : 'Equipped avatar & model:'} ${mName}`);
                    }}
                    className={`relative rounded-xl border-2 p-1 bg-[#1e1512] text-white text-center active:scale-95 ${
                      using ? 'border-[#f7c948] shadow-[0_0_8px_rgba(247,201,72,0.7)]' : 'border-[#8c5d30]'
                    }`}
                  >
                    <div className="w-12 h-12 mx-auto rounded-full overflow-hidden border border-amber-300/60">
                      <ShinobiPortrait id={m.id} size={48} />
                    </div>
                    <div className="text-[8.5px] font-bold truncate mt-1">{mName.split('–')[0]}</div>
                    {using && (
                      <span className="inline-block mt-0.5 bg-[#f7c948] text-[#2b190d] text-[8px] font-black px-1.5 rounded-full">
                        {t('Using', lang)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* TITLE HALL */}
        {subView === 'title' && (
          <div className="p-3 space-y-2.5 text-xs">
            <div className="bg-[radial-gradient(circle_at_center,#7a3622_0%,#210e0a_100%)] text-white border-2 border-[#f7c948] rounded-xl p-3 flex items-center justify-between gap-2">
              <div
                className={`px-3 py-1.5 rounded-xl bg-gradient-to-r ${activeTitle.color} border border-[#fff3b0] font-display font-black text-xs shadow-lg`}
              >
                🔥 {t(activeTitle.name, lang)}
              </div>
              <div className="text-right font-num">
                <div className="text-[10px] text-amber-200">{activeTitle.source}</div>
                <div className="text-[11px] font-extrabold text-emerald-300">
                  HP {activeTitle.hpBonus} · {t('ATK', lang)} {activeTitle.atkBonus}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              {PERSONAL_TITLES.map((titleItem) => {
                const using = titleItem.id === equippedTitleId;
                return (
                  <div
                    key={titleItem.id}
                    className="bg-[#fff8ea] border-2 border-[#cbb68f] rounded-xl p-2 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`px-2 py-0.5 rounded-md bg-gradient-to-r ${titleItem.color} text-white text-[10px] font-black`}
                        >
                          {t(titleItem.name, lang)}
                        </span>
                        <span className="text-[10px] font-num font-bold text-emerald-800">
                          HP {titleItem.hpBonus} · {t('ATK', lang)} {titleItem.atkBonus}
                        </span>
                      </div>
                      <div className="text-[9.5px] text-amber-900/75 mt-0.5">{titleItem.source}</div>
                    </div>
                    <button
                      onClick={() => {
                        if (!titleItem.unlocked) return onToast(lang === 'uk' ? 'Титул закрито! Виграйте матч претендентів #1.' : 'Title locked! Win Challenger Match #1.');
                        sfx.coin();
                        onChangeTitle(titleItem.id);
                        onToast(`${t('Equipped', lang)}: ${t(titleItem.name, lang)}`);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold shrink-0 ${
                        using
                          ? 'bg-emerald-700 text-white'
                          : titleItem.unlocked
                            ? 'bg-gradient-to-b from-[#ff962e] to-[#b84a0b] text-white border border-[#ffd86b]'
                            : 'bg-stone-300 text-stone-600'
                      }`}
                    >
                      {using ? t('Using', lang) : titleItem.unlocked ? t('Equip', lang) : t('Locked', lang)}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* SYSTEM SETTING */}
        {subView === 'setting' && (
          <div className="p-3 space-y-3 text-xs">
            <div className="bg-[#fff8ea] border-2 border-[#cbb68f] rounded-xl p-2.5 space-y-2">
              <div className="bg-[#b5a184] text-white text-center font-extrabold py-0.5 rounded">
                {t('Sound Setting', lang)}
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={onToggleMusic}
                  className="flex items-center gap-1.5 font-extrabold text-[#5c210e]"
                >
                  <span className={`w-5 h-5 rounded border flex items-center justify-center ${musicOn ? 'bg-emerald-600 text-white border-emerald-800' : 'bg-stone-200 border-stone-500'}`}>
                    {musicOn ? '✓' : ''}
                  </span>
                  {t('Music', lang)}
                </button>
                <button
                  onClick={() => {
                    setSfxEnabled((v) => !v);
                    onToast(lang === 'uk' ? 'Налаштування звуків оновлено' : 'Sound effect setting updated');
                  }}
                  className="flex items-center gap-1.5 font-extrabold text-[#5c210e]"
                >
                  <span className={`w-5 h-5 rounded border flex items-center justify-center ${sfxEnabled ? 'bg-emerald-600 text-white border-emerald-800' : 'bg-stone-200 border-stone-500'}`}>
                    {sfxEnabled ? '✓' : ''}
                  </span>
                  {t('Sound effect', lang)}
                </button>
                <button
                  onClick={() => {
                    setVoiceEnabled((v) => !v);
                    onToast(lang === 'uk' ? 'Налаштування голосу оновлено' : 'Voice message setting updated');
                  }}
                  className="flex items-center gap-1.5 font-extrabold text-[#5c210e]"
                >
                  <span className={`w-5 h-5 rounded border flex items-center justify-center ${voiceEnabled ? 'bg-emerald-600 text-white border-emerald-800' : 'bg-stone-200 border-stone-500'}`}>
                    {voiceEnabled ? '✓' : ''}
                  </span>
                  {t('Voice', lang)}
                </button>
              </div>

              <div className="bg-[#b5a184] text-white text-center font-extrabold py-0.5 rounded mt-2">
                Language / Мова
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => onChangeLang?.('uk')}
                  className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg border font-extrabold text-xs ${
                    (state.lang || 'uk') === 'uk'
                      ? 'bg-amber-600 text-white border-amber-800'
                      : 'bg-stone-200 text-stone-700 border-stone-400'
                  }`}
                >
                  <span>🇺🇦</span> Українська
                </button>
                <button
                  onClick={() => onChangeLang?.('en')}
                  className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg border font-extrabold text-xs ${
                    state.lang === 'en'
                      ? 'bg-amber-600 text-white border-amber-800'
                      : 'bg-stone-200 text-stone-700 border-stone-400'
                  }`}
                >
                  <span>🇬🇧</span> English
                </button>
              </div>

              <div className="bg-[#b5a184] text-white text-center font-extrabold py-0.5 rounded mt-2">
                {t('Other Settings', lang)}
              </div>
              <div className="space-y-1.5">
                <button
                  onClick={() => setHighQuality((v) => !v)}
                  className="flex items-center gap-2 font-extrabold text-[#5c210e]"
                >
                  <span className={`w-5 h-5 rounded border flex items-center justify-center ${highQuality ? 'bg-emerald-600 text-white border-emerald-800' : 'bg-stone-200 border-stone-500'}`}>
                    {highQuality ? '✓' : ''}
                  </span>
                  {t('High quality', lang)}
                </button>
                <button
                  onClick={() => setChatDot((v) => !v)}
                  className="flex items-center gap-2 font-extrabold text-[#5c210e]"
                >
                  <span className={`w-5 h-5 rounded border flex items-center justify-center ${chatDot ? 'bg-emerald-600 text-white border-emerald-800' : 'bg-stone-200 border-stone-500'}`}>
                    {chatDot ? '✓' : ''}
                  </span>
                  {t('Public channel chat red dot', lang)}
                </button>
                <button
                  onClick={() => setHideVip((v) => !v)}
                  className="flex items-center gap-2 font-extrabold text-[#5c210e]"
                >
                  <span className={`w-5 h-5 rounded border flex items-center justify-center ${hideVip ? 'bg-emerald-600 text-white border-emerald-800' : 'bg-stone-200 border-stone-500'}`}>
                    {hideVip ? '✓' : ''}
                  </span>
                  {t('Hide my VIP level', lang)}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between bg-[#fff8ea] border border-[#cbb68f] rounded-xl px-3 py-2 font-extrabold">
              <span>{t('Current server', lang)}</span>
              <span className="bg-white border border-[#cbb68f] px-4 py-0.5 rounded font-num">{state.server}</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  onClose();
                  onReturnToTitle();
                }}
                className="min-h-[40px] rounded-xl bg-gradient-to-b from-[#ffcf40] to-[#d47e00] border border-[#7d4e24] text-[#3a1900] font-extrabold"
              >
                {t('Quit game', lang)}
              </button>
              <button
                onClick={() => {
                  onClose();
                  onReturnToTitle();
                  onToast(lang === 'uk' ? 'Оберіть сервер або змініть акаунт на титульному екрані' : 'Select server or switch account on Title screen');
                }}
                className="min-h-[40px] rounded-xl bg-gradient-to-b from-[#ffcf40] to-[#d47e00] border border-[#7d4e24] text-[#3a1900] font-extrabold"
              >
                {t('Switch account', lang)}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
