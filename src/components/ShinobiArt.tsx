import React, { useEffect, useState } from 'react';
import { AVATAR_IMAGES, BEAST_IMAGES, HERO_MODEL_IMAGES, SPRITE_MODEL_IMAGES, SUMMON_IMAGES } from '../data/shinobiData';
import { FactionType } from '../types/game';

export type ItemIconType = 'kunai' | 'scroll' | 'kinjutsu' | 'magatama' | 'shuriken' | 'pill';

export const ItemSvgIcon: React.FC<{ type: ItemIconType; size?: number }> = ({ type, size = 26 }) => {
  switch (type) {
    case 'kunai':
      return (
        <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
          <path d="M26 4L14 16l2 2L28 6l-2-2z" fill="#cfd8dc" stroke="#37474f" strokeWidth="1.5" />
          <path d="M14 16l-6 6 2 2 6-6z" fill="#5d4037" />
          <circle cx="7" cy="25" r="2.5" fill="none" stroke="#ffd54f" strokeWidth="2" />
        </svg>
      );
    case 'scroll':
      return (
        <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
          <rect x="6" y="7" width="20" height="18" rx="3" fill="#ffe0b2" stroke="#8d6e63" strokeWidth="1.8" />
          <rect x="4" y="6" width="4" height="20" rx="1.5" fill="#d32f2f" />
          <rect x="24" y="6" width="4" height="20" rx="1.5" fill="#d32f2f" />
          <circle cx="16" cy="16" r="4" fill="#d32f2f" />
        </svg>
      );
    case 'kinjutsu':
      return (
        <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
          <rect x="6" y="7" width="20" height="18" rx="3" fill="#e1bee7" stroke="#4a148c" strokeWidth="1.8" />
          <rect x="4" y="6" width="4" height="20" rx="1.5" fill="#6a1b9a" />
          <rect x="24" y="6" width="4" height="20" rx="1.5" fill="#6a1b9a" />
          <polygon points="16,11 20,19 12,19" fill="#ffd54f" />
        </svg>
      );
    case 'magatama':
      return (
        <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
          <path
            d="M18 6c-6 0-10 5-10 11 0 5 4 9 9 9 3 0 5-2 5-4 0-3-3-3-3-6 0-3 3-5 3-7 0-2-2-3-4-3z"
            fill="#ab47bc"
            stroke="#ffd54f"
            strokeWidth="1.5"
          />
          <circle cx="14" cy="12" r="2" fill="#fff" />
        </svg>
      );
    case 'shuriken':
      return (
        <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
          <path d="M16 2l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#b0bec5" stroke="#263238" strokeWidth="1.5" />
          <circle cx="16" cy="16" r="3" fill="#263238" />
        </svg>
      );
    case 'pill':
      return (
        <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
          <rect x="9" y="6" width="14" height="20" rx="7" fill="#ffd54f" stroke="#e65100" strokeWidth="1.8" />
          <rect x="9" y="16" width="14" height="10" rx="5" fill="#ef5350" />
        </svg>
      );
  }
};

export const GearIconView: React.FC<{
  icon?: string;
  fallback?: string;
  size?: number | string;
  className?: string;
}> = ({ icon, fallback = '🗡️', size, className = '' }) => {
  if (icon && (icon.startsWith('/') || icon.startsWith('http') || icon.startsWith('.'))) {
    return (
      <img
        src={icon}
        alt=""
        className={`object-cover rounded select-none ${className}`}
        style={size ? { width: size, height: size } : undefined}
        draggable={false}
      />
    );
  }
  return (
    <span
      className={`inline-flex items-center justify-center select-none ${className}`}
      style={size ? { fontSize: size } : undefined}
    >
      {icon || fallback}
    </span>
  );
};

export type GameIconId =
  | 'war'
  | 'crossserver'
  | 'ranking'
  | 'title'
  | 'seal'
  | 'benefit'
  | 'privilege'
  | 'maskgift'
  | 'monthly'
  | 'weekly'
  | 'firstgift'
  | 'exclusive'
  | 'bounty'
  | 'rank'
  | 'megasummon'
  | 'discount'
  | 'supervalue'
  | 'chat'
  | 'konoha'
  | 'ninja'
  | 'bag'
  | 'challenge'
  | 'trial'
  | 'guild'
  | 'beast'
  | 'lucky'
  | 'collect'
  | 'sage'
  | 'road'
  | 'merchant'
  | 'arena'
  | 'shop'
  | 'kinjutsu'
  | 'recruit'
  | 'altar'
  | 'workshop'
  | 'resonance'
  | 'treasure'
  | 'coin'
  | 'gem'
  | 'star_stone'
  | 'spirit_essence'
  | 'draws10k'
  | 'dailyquests';

export const GameSvgIcon: React.FC<{ id: GameIconId; size?: number; className?: string }> = ({
  id,
  size = 20,
  className = '',
}) => {
  const wrap = (children: React.ReactNode) => (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      className={`shrink-0 ${className}`}
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      {children}
    </svg>
  );

  switch (id) {
    case 'war':
      return wrap(
        <>
          <path d="M8 27L22 7l3 2-14 20z" fill="#e2e8f0" stroke="#1e293b" strokeWidth="1.3" />
          <path d="M24 27L10 7l-3 2 14 20z" fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.3" />
          <path d="M16 4l6 4-3 9-3-2-3 2-3-9z" fill="#ef4444" stroke="#f7c948" strokeWidth="1.2" />
        </>
      );
    case 'crossserver':
      return wrap(
        <>
          <circle cx="16" cy="16" r="11" fill="#1d4ed8" stroke="#93c5fd" strokeWidth="1.6" />
          <ellipse cx="16" cy="16" rx="5.5" ry="11" fill="none" stroke="#bfdbfe" strokeWidth="1.3" />
          <path d="M5 16h22M7 10.5h18M7 21.5h18" stroke="#bfdbfe" strokeWidth="1.2" />
          <circle cx="24" cy="8" r="3" fill="#f7c948" />
        </>
      );
    case 'ranking':
      return wrap(
        <>
          <path d="M10 6h12v7a6 6 0 0 1-12 0V6z" fill="#f7c948" stroke="#92400e" strokeWidth="1.5" />
          <path d="M10 8H6c0 4 2 6 4 6M22 8h4c0 4-2 6-4 6" fill="none" stroke="#f7c948" strokeWidth="1.8" />
          <rect x="13" y="19" width="6" height="4" fill="#d97706" />
          <rect x="9" y="23" width="14" height="4" rx="1.5" fill="#b45309" stroke="#fde68a" strokeWidth="1" />
        </>
      );
    case 'title':
      return wrap(
        <>
          <polygon points="16,3 27,10 24,24 16,29 8,24 5,10" fill="#7c2d12" stroke="#f7c948" strokeWidth="1.8" />
          <polygon points="16,7 20,14 27,15 21.5,19.5 23,26 16,22.5 9,26 10.5,19.5 5,15 12,14" fill="#fde047" />
        </>
      );
    case 'seal':
      return wrap(
        <>
          <circle cx="16" cy="16" r="11.5" fill="#2e1065" stroke="#e9d5ff" strokeWidth="1.5" />
          <polygon points="16,6 24,22 8,22" fill="none" stroke="#facc15" strokeWidth="1.5" />
          <polygon points="16,26 24,10 8,10" fill="none" stroke="#c084fc" strokeWidth="1.5" />
          <circle cx="16" cy="16" r="2.5" fill="#facc15" />
        </>
      );
    case 'benefit':
    case 'collect':
      return wrap(
        <>
          <rect x="5" y="12" width="22" height="14" rx="2.5" fill="#dc2626" stroke="#fde68a" strokeWidth="1.4" />
          <rect x="4" y="9" width="24" height="5" rx="1.5" fill="#ef4444" stroke="#fde68a" strokeWidth="1.2" />
          <rect x="14" y="9" width="4" height="17" fill="#facc15" />
          <path d="M16 9c-3-4-7-3-6 0s6 0 6 0c0 0 5 3 6 0s-3-4-6 0z" fill="#fde047" />
        </>
      );
    case 'privilege':
      return wrap(
        <>
          <path d="M4 23L6 9l6 6 4-9 4 9 6-6 2 14H4z" fill="#facc15" stroke="#92400e" strokeWidth="1.5" />
          <rect x="5" y="23" width="22" height="4" rx="1.5" fill="#b45309" stroke="#fde68a" strokeWidth="1" />
          <circle cx="16" cy="17" r="2" fill="#dc2626" />
        </>
      );
    case 'maskgift':
      return wrap(
        <>
          <circle cx="16" cy="16" r="11" fill="#ea580c" stroke="#fed7aa" strokeWidth="1.5" />
          <path d="M20 15a5 5 0 1 1-9 0 8.5 8.5 0 1 1 12 0" fill="none" stroke="#1c1917" strokeWidth="1.7" />
          <circle cx="20.5" cy="14" r="2.2" fill="#1c1917" />
        </>
      );
    case 'monthly':
      return wrap(
        <>
          <rect x="5" y="7" width="22" height="20" rx="3" fill="#fffbeb" stroke="#92400e" strokeWidth="1.6" />
          <rect x="5" y="7" width="22" height="7" rx="2" fill="#dc2626" />
          <rect x="9" y="4" width="3" height="5" rx="1" fill="#facc15" />
          <rect x="20" y="4" width="3" height="5" rx="1" fill="#facc15" />
          <text x="16" y="24" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#b91c1c">30</text>
        </>
      );
    case 'weekly':
      return wrap(
        <>
          <rect x="5" y="7" width="22" height="20" rx="3" fill="#eff6ff" stroke="#1e3a8a" strokeWidth="1.6" />
          <rect x="5" y="7" width="22" height="7" rx="2" fill="#2563eb" />
          <rect x="9" y="4" width="3" height="5" rx="1" fill="#fde047" />
          <rect x="20" y="4" width="3" height="5" rx="1" fill="#fde047" />
          <text x="16" y="24" textAnchor="middle" fontSize="10" fontWeight="900" fill="#1d4ed8">7</text>
        </>
      );
    case 'firstgift':
      return wrap(
        <>
          <path d="M9 11h14l3 15a3 3 0 0 1-3 2H9a3 3 0 0 1-3-2l3-15z" fill="#b91c1c" stroke="#facc15" strokeWidth="1.5" />
          <path d="M12 11l-2-5h12l-2 5" fill="#f59e0b" stroke="#78350f" strokeWidth="1.2" />
          <circle cx="16" cy="19" r="3.5" fill="#fde047" />
        </>
      );
    case 'exclusive':
      return wrap(
        <>
          <polygon points="16,3 20,12 29,12 22,18 24,28 16,22 8,28 10,18 3,12 12,12" fill="#facc15" stroke="#b91c1c" strokeWidth="1.5" />
          <circle cx="16" cy="16" r="3.5" fill="#ef4444" />
        </>
      );
    case 'bounty':
    case 'recruit':
      return wrap(
        <>
          <rect x="7" y="6" width="18" height="20" rx="2.5" fill="#fef3c7" stroke="#78350f" strokeWidth="1.6" />
          <rect x="5" y="5" width="22" height="4" rx="1.5" fill="#b91c1c" />
          <rect x="5" y="23" width="22" height="4" rx="1.5" fill="#b91c1c" />
          <circle cx="16" cy="16" r="4" fill="#dc2626" />
        </>
      );
    case 'rank':
    case 'arena':
      return wrap(
        <>
          <path d="M16 4l10 4v8c0 6-4.5 10-10 12C10.5 26 6 22 6 16V8l10-4z" fill="#991b1b" stroke="#f7c948" strokeWidth="1.7" />
          <path d="M11 19l10-8M21 19l-10-8" stroke="#fde047" strokeWidth="2.2" strokeLinecap="round" />
        </>
      );
    case 'megasummon':
    case 'road':
      return wrap(
        <>
          <circle cx="16" cy="16" r="11.5" fill="#3b0764" stroke="#f7c948" strokeWidth="1.5" />
          <path d="M16 7a9 9 0 1 1-8 5 6 6 0 1 0 9-1 3 3 0 1 1-3 4" fill="none" stroke="#f472b6" strokeWidth="2.2" strokeLinecap="round" />
        </>
      );
    case 'discount':
      return wrap(
        <>
          <path d="M6 16L16 6h10v10L16 26 6 16z" fill="#ea580c" stroke="#fde68a" strokeWidth="1.5" />
          <circle cx="22" cy="10" r="2" fill="#fff" />
          <text x="14.5" y="19" textAnchor="middle" fontSize="8" fontWeight="900" fill="#fff">%</text>
        </>
      );
    case 'supervalue':
    case 'gem':
      return wrap(
        <>
          <polygon points="9,6 23,6 28,13 16,27 4,13" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.5" />
          <polygon points="9,6 23,6 16,13" fill="#bae6fd" />
          <polygon points="16,13 28,13 16,27" fill="#0284c7" />
        </>
      );
    case 'chat':
      return wrap(
        <>
          <path d="M5 7h22a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H13l-6 4v-4H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z" fill="#facc15" stroke="#78350f" strokeWidth="1.5" />
          <circle cx="11" cy="15" r="1.5" fill="#78350f" />
          <circle cx="16" cy="15" r="1.5" fill="#78350f" />
          <circle cx="21" cy="15" r="1.5" fill="#78350f" />
        </>
      );
    case 'konoha':
      return wrap(
        <>
          <path d="M4 9h24v3H4zM7 14h18v2.5H7z" fill="#dc2626" stroke="#fde68a" strokeWidth="1" />
          <rect x="8.5" y="12" width="3" height="15" fill="#b91c1c" />
          <rect x="20.5" y="12" width="3" height="15" fill="#b91c1c" />
          <circle cx="16" cy="10.5" r="2" fill="#facc15" />
        </>
      );
    case 'ninja':
      return wrap(
        <>
          <rect x="5" y="10" width="22" height="11" rx="2.5" fill="#1e293b" stroke="#f7c948" strokeWidth="1.3" />
          <rect x="9" y="11.5" width="14" height="8" rx="1.5" fill="#cbd5e1" stroke="#475569" strokeWidth="1" />
          <path d="M13 15.5q3-3 6 0-3 2.5-6 0m6 0l2-2" fill="none" stroke="#1e293b" strokeWidth="1.3" />
        </>
      );
    case 'bag':
      return wrap(
        <>
          <path d="M8 10h16l2 14a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3l2-14z" fill="#92400e" stroke="#fde68a" strokeWidth="1.4" />
          <path d="M7 10h18v5H7z" fill="#b45309" stroke="#fde68a" strokeWidth="1.1" />
          <rect x="13.5" y="13" width="5" height="4" rx="1" fill="#facc15" />
        </>
      );
    case 'challenge':
      return wrap(
        <>
          <path d="M16 3c2 5 7 7 7 14a7 7 0 1 1-14 0c0-4 2-7 4-9 0 3 2 4 3 4-1-3 0-6 0-9z" fill="#f97316" stroke="#fef08a" strokeWidth="1.4" />
          <path d="M16 14c1.5 2 3 3.5 3 6a3 3 0 1 1-6 0c0-2 1-4 3-6z" fill="#fde047" />
        </>
      );
    case 'trial':
      return wrap(
        <>
          <path d="M6 12l10-6 10 6H6zM8 18l8-4 8 4H8z" fill="#dc2626" stroke="#fde68a" strokeWidth="1.1" />
          <rect x="10" y="12" width="12" height="5" fill="#fef3c7" />
          <rect x="9" y="18" width="14" height="9" fill="#d97706" stroke="#78350f" strokeWidth="1.2" />
          <rect x="14" y="21" width="4" height="6" fill="#451a03" />
        </>
      );
    case 'guild':
      return wrap(
        <>
          <path d="M16 4l10 3v9c0 6-4 10-10 12-6-2-10-6-10-12V7l10-3z" fill="#15803d" stroke="#fde047" strokeWidth="1.6" />
          <circle cx="16" cy="15" r="4.5" fill="#facc15" />
          <path d="M16 11v8M12 15h8" stroke="#14532d" strokeWidth="1.6" />
        </>
      );
    case 'beast':
      return wrap(
        <>
          <circle cx="16" cy="17" r="9.5" fill="#ea580c" stroke="#fde047" strokeWidth="1.5" />
          <polygon points="8,11 7,4 13,9" fill="#c2410c" stroke="#fde047" strokeWidth="1.1" />
          <polygon points="24,11 25,4 19,9" fill="#c2410c" stroke="#fde047" strokeWidth="1.1" />
          <polygon points="11,15 14,16 12,18" fill="#fef08a" />
          <polygon points="21,15 18,16 20,18" fill="#fef08a" />
          <path d="M13 21l3 2 3-2" fill="none" stroke="#450a0a" strokeWidth="1.4" />
        </>
      );
    case 'lucky':
      return wrap(
        <>
          <circle cx="16" cy="16" r="11" fill="#b91c1c" stroke="#fde047" strokeWidth="1.8" />
          <path d="M16 5v22M5 16h22M8.2 8.2l15.6 15.6M23.8 8.2L8.2 23.8" stroke="#fde047" strokeWidth="1.3" />
          <circle cx="16" cy="16" r="4" fill="#facc15" stroke="#78350f" strokeWidth="1.2" />
        </>
      );
    case 'sage':
      return wrap(
        <>
          <ellipse cx="16" cy="19" rx="10" ry="7.5" fill="#65a30d" stroke="#fde047" strokeWidth="1.4" />
          <circle cx="11.5" cy="12" r="3" fill="#84cc16" stroke="#fde047" strokeWidth="1.2" />
          <circle cx="20.5" cy="12" r="3" fill="#84cc16" stroke="#fde047" strokeWidth="1.2" />
          <circle cx="11.5" cy="12" r="1.2" fill="#1e293b" />
          <circle cx="20.5" cy="12" r="1.2" fill="#1e293b" />
          <path d="M11 20q5 3 10 0" fill="none" stroke="#fef08a" strokeWidth="1.4" />
        </>
      );
    case 'merchant':
      return wrap(
        <>
          <ellipse cx="16" cy="16" rx="8.5" ry="10" fill="#ef4444" stroke="#fde047" strokeWidth="1.5" />
          <path d="M16 6v20M11 8v16M21 8v16" stroke="#991b1b" strokeWidth="1.1" />
          <rect x="12" y="4" width="8" height="3" rx="1" fill="#78350f" />
          <rect x="12" y="25" width="8" height="3" rx="1" fill="#78350f" />
        </>
      );
    case 'shop':
      return wrap(
        <>
          <path d="M4 13l3-7h18l3 7H4z" fill="#dc2626" stroke="#fde68a" strokeWidth="1.4" />
          <rect x="6" y="13" width="20" height="14" fill="#fef3c7" stroke="#78350f" strokeWidth="1.4" />
          <rect x="12" y="18" width="8" height="9" fill="#92400e" />
        </>
      );
    case 'kinjutsu':
      return wrap(
        <>
          <rect x="7" y="6" width="18" height="20" rx="2.5" fill="#e9d5ff" stroke="#581c87" strokeWidth="1.6" />
          <rect x="5" y="5" width="22" height="4" rx="1.5" fill="#7e22ce" />
          <rect x="5" y="23" width="22" height="4" rx="1.5" fill="#7e22ce" />
          <polygon points="16,11 21,20 11,20" fill="#facc15" stroke="#581c87" strokeWidth="1" />
        </>
      );
    case 'altar':
      return wrap(
        <>
          <polygon points="16,4 28,12 4,12" fill="#b91c1c" stroke="#fde047" strokeWidth="1.3" />
          <rect x="7" y="12" width="18" height="11" fill="#334155" stroke="#94a3b8" strokeWidth="1.2" />
          <rect x="4" y="23" width="24" height="4" rx="1" fill="#475569" stroke="#fde047" strokeWidth="1" />
          <circle cx="16" cy="17.5" r="3" fill="#38bdf8" />
        </>
      );
    case 'workshop':
      return wrap(
        <>
          <path d="M5 17h22l-3 5H8l-3-5z" fill="#475569" stroke="#e2e8f0" strokeWidth="1.3" />
          <rect x="10" y="22" width="12" height="5" fill="#334155" />
          <path d="M18 5l7 5-3 4-7-5z" fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.2" />
          <path d="M19 10l-7 7" stroke="#92400e" strokeWidth="2.5" strokeLinecap="round" />
        </>
      );
    case 'resonance':
      return wrap(
        <>
          <polygon points="16,3 25,13 16,29 7,13" fill="#06b6d4" stroke="#cffafe" strokeWidth="1.6" />
          <polygon points="16,3 25,13 16,16" fill="#67e8f9" />
          <path d="M14 10l-3 6h5l-2 7 6-8h-5l3-5z" fill="#fef08a" />
        </>
      );
    case 'treasure':
      return wrap(
        <>
          <circle cx="16" cy="11" r="4.5" fill="#d97706" stroke="#fde047" strokeWidth="1.4" />
          <ellipse cx="16" cy="21" rx="7" ry="6.5" fill="#b45309" stroke="#fde047" strokeWidth="1.4" />
          <path d="M12 16h8" stroke="#dc2626" strokeWidth="2.5" />
        </>
      );
    case 'coin':
      return wrap(
        <>
          <circle cx="16" cy="16" r="11" fill="#facc15" stroke="#b45309" strokeWidth="1.8" />
          <rect x="12" y="12" width="8" height="8" rx="1" fill="none" stroke="#92400e" strokeWidth="1.8" />
        </>
      );
    case 'star_stone':
      return wrap(
        <>
          <polygon points="16,3 26,11 23,26 9,26 6,11" fill="#9333ea" stroke="#f5d0fe" strokeWidth="1.6" />
          <polygon points="16,7 22,13 19,23 13,23 10,13" fill="#c084fc" />
          <polygon points="16,11 19,15 16,20 13,15" fill="#faf5ff" />
        </>
      );
    case 'spirit_essence':
      return wrap(
        <>
          <path d="M12 6h8v4l5 12a4 4 0 0 1-3.7 5H10.7A4 4 0 0 1 7 22l5-12V6z" fill="#16a34a" stroke="#bbf7d0" strokeWidth="1.5" />
          <rect x="11" y="4" width="10" height="3" rx="1" fill="#854d0e" />
          <circle cx="14" cy="19" r="2" fill="#dcfce7" />
        </>
      );
    case 'draws10k':
      return wrap(
        <>
          <rect x="4" y="6" width="16" height="20" rx="2.5" fill="#dc2626" stroke="#fde047" strokeWidth="1.5" />
          <rect x="12" y="8" width="16" height="19" rx="2.5" fill="#9333ea" stroke="#fde047" strokeWidth="1.5" />
          <polygon points="20,12 22,16 26,16.5 23,19.5 24,23.5 20,21.5 16,23.5 17,19.5 14,16.5 18,16" fill="#fde047" />
        </>
      );
    case 'dailyquests':
      return wrap(
        <>
          <rect x="5" y="5" width="22" height="22" rx="3" fill="#fef3c7" stroke="#92400e" strokeWidth="1.6" />
          <path d="M9 11h14M9 17h10M9 22h12" stroke="#b45309" strokeWidth="2" strokeLinecap="round" />
          <circle cx="24" cy="22" r="4.5" fill="#16a34a" stroke="#fff" strokeWidth="1.2" />
          <path d="M22 22l1.5 1.5 3-3" fill="none" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
        </>
      );
  }
};

interface PortraitSpec {
  bgTop: string;
  bgBot: string;
  aura: string;
  hair: string;
  hairShade: string;
  skin: string;
  skinShade: string;
  eyes: string;
  eyeStyle?: 'normal' | 'sharingan' | 'rinnegan' | 'byakugan' | 'snake';
  band?: string;
  bandSymbol?: 'leaf' | 'sand' | 'mist' | 'oil' | 'sound' | 'cloud';
  coat: string;
  collar?: string;
  akatsuki?: boolean;
  hokage?: boolean;
  uchihaArmor?: boolean;
  vest?: boolean;
  hairStyle: 'wild' | 'spiky' | 'duckbutt' | 'bob' | 'long' | 'ponytail' | 'tails4' | 'pigtails' | 'bowl' | 'kakashi' | 'hood';
  mark?: 'whiskers' | 'diamond' | 'love' | 'itachi' | 'pain' | 'mask' | 'kakashi' | 'anbu' | 'jiraiya' | 'oro' | 'brows' | 'tobirama' | 'kimimaro' | 'kankuro' | 'stitches' | 'scar';
}

const PORTRAIT_MAP: Record<string, PortraitSpec> = {
  madara: {
    bgTop: '#9c1c12',
    bgBot: '#1d0505',
    aura: '#ff4d2e',
    hair: '#14151c',
    hairShade: '#08080c',
    skin: '#ecd0bc',
    skinShade: '#d5b29a',
    eyes: '#e74c3c',
    eyeStyle: 'sharingan',
    coat: '#9e1f18',
    collar: '#c0392b',
    uchihaArmor: true,
    hairStyle: 'wild',
  },
  sasuke: {
    bgTop: '#24344d',
    bgBot: '#0d111a',
    aura: '#8e44ad',
    hair: '#171b26',
    hairShade: '#0b0e14',
    skin: '#f3d2b8',
    skinShade: '#dcb394',
    eyes: '#e74c3c',
    eyeStyle: 'rinnegan',
    coat: '#424961',
    collar: '#6b7594',
    hairStyle: 'duckbutt',
  },
  naruto: {
    bgTop: '#f58216',
    bgBot: '#3b1502',
    aura: '#ffd54f',
    hair: '#ffe033',
    hairShade: '#e6a800',
    skin: '#f6cca5',
    skinShade: '#dfac7f',
    eyes: '#3498db',
    band: '#22303c',
    bandSymbol: 'leaf',
    coat: '#ff6d00',
    collar: '#1f242c',
    hairStyle: 'spiky',
    mark: 'whiskers',
  },
  tsunade: {
    bgTop: '#2b6b4b',
    bgBot: '#0b2217',
    aura: '#81c784',
    hair: '#f7e172',
    hairShade: '#d4b445',
    skin: '#f8d6be',
    skinShade: '#e0b79b',
    eyes: '#7a5430',
    coat: '#2e7d32',
    collar: '#455a64',
    hairStyle: 'pigtails',
    mark: 'diamond',
  },
  obito: {
    bgTop: '#512866',
    bgBot: '#14091b',
    aura: '#ab47bc',
    hair: '#181820',
    hairShade: '#0c0c10',
    skin: '#e8c3a5',
    skinShade: '#cba282',
    eyes: '#9b59b6',
    eyeStyle: 'rinnegan',
    coat: '#342742',
    collar: '#523e66',
    hairStyle: 'spiky',
    mark: 'mask',
  },
  minato: {
    bgTop: '#e0a214',
    bgBot: '#382104',
    aura: '#fff176',
    hair: '#ffe647',
    hairShade: '#dfb412',
    skin: '#f7d1b0',
    skinShade: '#ddb18c',
    eyes: '#3498db',
    band: '#22303c',
    bandSymbol: 'leaf',
    coat: '#f5f5f5',
    collar: '#e53935',
    hokage: true,
    hairStyle: 'spiky',
  },
  pain: {
    bgTop: '#7c4019',
    bgBot: '#1d0d05',
    aura: '#ff7043',
    hair: '#e67e22',
    hairShade: '#b8540f',
    skin: '#ecc8ae',
    skinShade: '#d2a889',
    eyes: '#ab7ae6',
    eyeStyle: 'rinnegan',
    band: '#262626',
    bandSymbol: 'mist',
    coat: '#141418',
    collar: '#8e1b1b',
    akatsuki: true,
    hairStyle: 'spiky',
    mark: 'pain',
  },
  itachi: {
    bgTop: '#540d11',
    bgBot: '#130304',
    aura: '#ef5350',
    hair: '#14141a',
    hairShade: '#08080b',
    skin: '#f2d6c3',
    skinShade: '#d6b49d',
    eyes: '#e74c3c',
    eyeStyle: 'sharingan',
    band: '#242428',
    bandSymbol: 'leaf',
    coat: '#141418',
    collar: '#8e1b1b',
    akatsuki: true,
    hairStyle: 'ponytail',
    mark: 'itachi',
  },
  hashirama: {
    bgTop: '#1d5738',
    bgBot: '#091f13',
    aura: '#66bb6a',
    hair: '#181414',
    hairShade: '#0b0909',
    skin: '#e2b89b',
    skinShade: '#c69878',
    eyes: '#3b2b20',
    band: '#22303c',
    bandSymbol: 'leaf',
    coat: '#9e231b',
    collar: '#7d1913',
    uchihaArmor: true,
    hairStyle: 'long',
  },
  jiraiya: {
    bgTop: '#9c2c1f',
    bgBot: '#290a06',
    aura: '#ff8a65',
    hair: '#eceff1',
    hairShade: '#b0bec5',
    skin: '#f2cca8',
    skinShade: '#d4aa83',
    eyes: '#2f2f2f',
    band: '#b8251e',
    bandSymbol: 'oil',
    coat: '#2e6b3e',
    collar: '#c0392b',
    hairStyle: 'wild',
    mark: 'jiraiya',
  },
  tobirama: {
    bgTop: '#1f5388',
    bgBot: '#081b30',
    aura: '#4fc3f7',
    hair: '#e0e7ee',
    hairShade: '#aeb9c4',
    skin: '#f0cbb0',
    skinShade: '#d4ab8c',
    eyes: '#c0392b',
    band: '#34495e',
    bandSymbol: 'leaf',
    coat: '#1e5b94',
    collar: '#ecf0f1',
    uchihaArmor: true,
    hairStyle: 'spiky',
    mark: 'tobirama',
  },
  shikamaru: {
    bgTop: '#2e5237',
    bgBot: '#0b190f',
    aura: '#81c784',
    hair: '#1c1c22',
    hairShade: '#0d0d10',
    skin: '#eac2a0',
    skinShade: '#cfa27d',
    eyes: '#2c2c2c',
    band: '#263238',
    bandSymbol: 'leaf',
    coat: '#356840',
    collar: '#23472b',
    vest: true,
    hairStyle: 'ponytail',
  },
  gaara: {
    bgTop: '#85281c',
    bgBot: '#260906',
    aura: '#e57373',
    hair: '#b8291e',
    hairShade: '#7d1911',
    skin: '#f0cfb8',
    skinShade: '#d6ae92',
    eyes: '#4fc3f7',
    coat: '#6e1b18',
    collar: '#d7ccc8',
    hairStyle: 'spiky',
    mark: 'love',
  },
  gaara_war: {
    bgTop: '#b45309',
    bgBot: '#290d05',
    aura: '#fbbf24',
    hair: '#991b1b',
    hairShade: '#5c0e0e',
    skin: '#f0cfb8',
    skinShade: '#d6ae92',
    eyes: '#a7f3d0',
    coat: '#57534e',
    collar: '#450a0a',
    vest: true,
    hairStyle: 'spiky',
    mark: 'love',
  },
  kakashi: {
    bgTop: '#2f4458',
    bgBot: '#0f1720',
    aura: '#64b5f6',
    hair: '#e3e8ee',
    hairShade: '#b4c0cc',
    skin: '#f0ccb0',
    skinShade: '#d4ab8d',
    eyes: '#e74c3c',
    eyeStyle: 'sharingan',
    band: '#232830',
    bandSymbol: 'leaf',
    coat: '#345e3e',
    collar: '#22402a',
    vest: true,
    hairStyle: 'kakashi',
    mark: 'kakashi',
  },
  orochimaru: {
    bgTop: '#4c256e',
    bgBot: '#150821',
    aura: '#ba68c8',
    hair: '#121218',
    hairShade: '#050508',
    skin: '#f0ebf4',
    skinShade: '#d5cce0',
    eyes: '#f1c40f',
    eyeStyle: 'snake',
    coat: '#d7ccc8',
    collar: '#7b1fa2',
    hairStyle: 'long',
    mark: 'oro',
  },
  temari: {
    bgTop: '#265c53',
    bgBot: '#0c211e',
    aura: '#4db6ac',
    hair: '#f3d872',
    hairShade: '#cfa938',
    skin: '#f7d4b5',
    skinShade: '#dab18e',
    eyes: '#2e8b57',
    band: '#3a3a44',
    bandSymbol: 'sand',
    coat: '#422a52',
    collar: '#c2185b',
    hairStyle: 'tails4',
  },
  sakura: {
    bgTop: '#9c3e64',
    bgBot: '#290d18',
    aura: '#f48fb1',
    hair: '#ffa3c1',
    hairShade: '#d97095',
    skin: '#f9d9c6',
    skinShade: '#e0b79f',
    eyes: '#2ecc71',
    band: '#c0392b',
    bandSymbol: 'leaf',
    coat: '#c0392b',
    collar: '#fff',
    hairStyle: 'bob',
    mark: 'diamond',
  },
  hinata: {
    bgTop: '#473c7a',
    bgBot: '#151029',
    aura: '#b39ddb',
    hair: '#1a1b36',
    hairShade: '#0c0d1c',
    skin: '#fbe2d4',
    skinShade: '#e0bfb0',
    eyes: '#e6e1fa',
    eyeStyle: 'byakugan',
    band: '#222',
    bandSymbol: 'leaf',
    coat: '#9575cd',
    collar: '#eceff1',
    hairStyle: 'long',
  },
  neji: {
    bgTop: '#4c5e48',
    bgBot: '#141c13',
    aura: '#c5e1a5',
    hair: '#241b16',
    hairShade: '#120d0b',
    skin: '#f4d3bc',
    skinShade: '#d9b296',
    eyes: '#e6e1fa',
    eyeStyle: 'byakugan',
    band: '#222',
    bandSymbol: 'leaf',
    coat: '#f5f5f5',
    collar: '#37474f',
    hairStyle: 'long',
  },
  guy: {
    bgTop: '#1f7a3c',
    bgBot: '#092612',
    aura: '#69f0ae',
    hair: '#111318',
    hairShade: '#050608',
    skin: '#e8b892',
    skinShade: '#cc976f',
    eyes: '#222',
    band: '#b71c1c',
    bandSymbol: 'leaf',
    coat: '#2e7d32',
    collar: '#388e3c',
    vest: true,
    hairStyle: 'bowl',
    mark: 'brows',
  },
  zabuza: {
    bgTop: '#2a5368',
    bgBot: '#0b1821',
    aura: '#80deea',
    hair: '#1b2631',
    hairShade: '#0c131a',
    skin: '#e2c0a5',
    skinShade: '#c6a082',
    eyes: '#222',
    band: '#222',
    bandSymbol: 'mist',
    coat: '#34495e',
    collar: '#cfd8dc',
    hairStyle: 'spiky',
    mark: 'kakashi',
  },
  deidara: {
    bgTop: '#8a661a',
    bgBot: '#291c05',
    aura: '#ffd54f',
    hair: '#f4d03f',
    hairShade: '#cfa41b',
    skin: '#f5d6be',
    skinShade: '#d8b499',
    eyes: '#3498db',
    band: '#222',
    bandSymbol: 'sand',
    coat: '#141418',
    collar: '#8e1b1b',
    akatsuki: true,
    hairStyle: 'ponytail',
  },
  kakuzu: {
    bgTop: '#4e2724',
    bgBot: '#160908',
    aura: '#ef5350',
    hair: '#1a1a1f',
    hairShade: '#0a0a0d',
    skin: '#d9b59c',
    skinShade: '#b89075',
    eyes: '#66bb6a',
    band: '#242428',
    bandSymbol: 'mist',
    coat: '#141418',
    collar: '#8e1b1b',
    akatsuki: true,
    hairStyle: 'hood',
    mark: 'stitches',
  },
  suigetsu: {
    bgTop: '#31537a',
    bgBot: '#0d1a29',
    aura: '#81d4fa',
    hair: '#e8eef5',
    hairShade: '#b4c5d6',
    skin: '#f2dac8',
    skinShade: '#d5b9a3',
    eyes: '#ab47bc',
    coat: '#373052',
    collar: '#7e57c2',
    hairStyle: 'spiky',
  },
  kankuro: {
    bgTop: '#45354f',
    bgBot: '#140f17',
    aura: '#ce93d8',
    hair: '#2a1c17',
    hairShade: '#140c09',
    skin: '#f0cfb8',
    skinShade: '#d5af94',
    eyes: '#333',
    band: '#18181f',
    bandSymbol: 'sand',
    coat: '#221f29',
    collar: '#b71c1c',
    hairStyle: 'hood',
    mark: 'kankuro',
  },
  yamato: {
    bgTop: '#2f593b',
    bgBot: '#0d1d12',
    aura: '#a5d6a7',
    hair: '#4a3525',
    hairShade: '#2e1f15',
    skin: '#ecc5a5',
    skinShade: '#cfa380',
    eyes: '#222',
    band: '#37474f',
    bandSymbol: 'leaf',
    coat: '#345e3e',
    collar: '#455a64',
    vest: true,
    hairStyle: 'spiky',
  },
  tenten: {
    bgTop: '#7d2940',
    bgBot: '#240911',
    aura: '#f48fb1',
    hair: '#3e2723',
    hairShade: '#211310',
    skin: '#f8d9c4',
    skinShade: '#dfb89f',
    eyes: '#4e342e',
    coat: '#f8bbd0',
    collar: '#ad1457',
    hairStyle: 'pigtails',
  },
  lee: {
    bgTop: '#1f6e3a',
    bgBot: '#082110',
    aura: '#81c784',
    hair: '#121318',
    hairShade: '#050608',
    skin: '#ecc3a1',
    skinShade: '#d1a17b',
    eyes: '#222',
    band: '#b71c1c',
    bandSymbol: 'leaf',
    coat: '#2e7d32',
    collar: '#ff8f00',
    hairStyle: 'bowl',
    mark: 'brows',
  },
  kimimaro: {
    bgTop: '#4e5870',
    bgBot: '#151924',
    aura: '#e0e0e0',
    hair: '#eef2f5',
    hairShade: '#b8c4cf',
    skin: '#f4edf2',
    skinShade: '#d7ccd4',
    eyes: '#4db6ac',
    coat: '#eceff1',
    collar: '#7e57c2',
    hairStyle: 'bob',
    mark: 'kimimaro',
  },
  sai: {
    bgTop: '#293e52',
    bgBot: '#0b121a',
    aura: '#90caf9',
    hair: '#171920',
    hairShade: '#090a0d',
    skin: '#f5eae6',
    skinShade: '#d9c9c3',
    eyes: '#1e1e24',
    coat: '#1a1c22',
    collar: '#37474f',
    hairStyle: 'spiky',
  },
  konan: {
    bgTop: '#3c3b6e',
    bgBot: '#121124',
    aura: '#b39ddb',
    hair: '#4a558c',
    hairShade: '#2c335c',
    skin: '#f6e1d5',
    skinShade: '#dbc0b1',
    eyes: '#d4a024',
    coat: '#141418',
    collar: '#8e1b1b',
    akatsuki: true,
    hairStyle: 'bob',
  },
  karin: {
    bgTop: '#852236',
    bgBot: '#24070d',
    aura: '#ef5350',
    hair: '#c62828',
    hairShade: '#8e1414',
    skin: '#f7d8c6',
    skinShade: '#dbb5a0',
    eyes: '#c62828',
    coat: '#5e35b1',
    collar: '#ede7f6',
    hairStyle: 'ponytail',
  },
  jugo: {
    bgTop: '#7a451c',
    bgBot: '#241305',
    aura: '#ffb74d',
    hair: '#ef6c00',
    hairShade: '#bf4c00',
    skin: '#edd0b8',
    skinShade: '#d1af92',
    eyes: '#e65100',
    coat: '#455a64',
    collar: '#607d8b',
    hairStyle: 'spiky',
  },
  naruto_kcm: {
    bgTop: '#ffb300',
    bgBot: '#5c2800',
    aura: '#ffe082',
    hair: '#fff176',
    hairShade: '#ffb300',
    skin: '#ffe082',
    skinShade: '#ffca28',
    eyes: '#e65100',
    band: '#f57f17',
    bandSymbol: 'leaf',
    coat: '#ff9100',
    collar: '#ffd54f',
    hokage: true,
    hairStyle: 'spiky',
    mark: 'whiskers',
  },
  naruto_sage: {
    bgTop: '#b71c1c',
    bgBot: '#290707',
    aura: '#ffab40',
    hair: '#ffe033',
    hairShade: '#e6a800',
    skin: '#f6cca5',
    skinShade: '#dfac7f',
    eyes: '#ff8f00',
    band: '#22303c',
    bandSymbol: 'leaf',
    coat: '#b71c1c',
    collar: '#111111',
    hokage: true,
    hairStyle: 'spiky',
    mark: 'whiskers',
  },
  kakashi_dms: {
    bgTop: '#1e3a5f',
    bgBot: '#09111f',
    aura: '#38bdf8',
    hair: '#e3e8ee',
    hairShade: '#b4c0cc',
    skin: '#f0ccb0',
    skinShade: '#d4ab8d',
    eyes: '#ef4444',
    eyeStyle: 'sharingan',
    band: '#232830',
    bandSymbol: 'leaf',
    coat: '#345e3e',
    collar: '#38bdf8',
    vest: true,
    hairStyle: 'kakashi',
    mark: 'kakashi',
  },
  kakashi_anbu: {
    bgTop: '#263238',
    bgBot: '#0b1014',
    aura: '#90a4ae',
    hair: '#e3e8ee',
    hairShade: '#b4c0cc',
    skin: '#f0ccb0',
    skinShade: '#d4ab8d',
    eyes: '#ef4444',
    eyeStyle: 'sharingan',
    band: '#232830',
    bandSymbol: 'leaf',
    coat: '#263238',
    collar: '#cfd8dc',
    vest: true,
    hairStyle: 'kakashi',
    mark: 'anbu',
  },
  sasuke_rinne: {
    bgTop: '#311b92',
    bgBot: '#0f072e',
    aura: '#b388ff',
    hair: '#171b26',
    hairShade: '#0b0e14',
    skin: '#f3d2b8',
    skinShade: '#dcb394',
    eyes: '#ab7ae6',
    eyeStyle: 'rinnegan',
    coat: '#282538',
    collar: '#7c4dff',
    hairStyle: 'duckbutt',
  },
  kisame: {
    bgTop: '#154360',
    bgBot: '#071824',
    aura: '#4fc3f7',
    hair: '#1a237e',
    hairShade: '#0d134a',
    skin: '#90caf9',
    skinShade: '#64b5f6',
    eyes: '#eceff1',
    band: '#262626',
    bandSymbol: 'mist',
    coat: '#141418',
    collar: '#8e1b1b',
    akatsuki: true,
    hairStyle: 'spiky',
  },
  nagato: {
    bgTop: '#6a1b1a',
    bgBot: '#1c0606',
    aura: '#ce93d8',
    hair: '#c62828',
    hairShade: '#8e0000',
    skin: '#ecd0bc',
    skinShade: '#cfa990',
    eyes: '#ab7ae6',
    eyeStyle: 'rinnegan',
    coat: '#141418',
    collar: '#8e1b1b',
    akatsuki: true,
    hairStyle: 'long',
  },
  minato_kcm: {
    bgTop: '#ffca28',
    bgBot: '#4a3200',
    aura: '#fff59d',
    hair: '#fff176',
    hairShade: '#fbc02d',
    skin: '#ffe082',
    skinShade: '#ffca28',
    eyes: '#e65100',
    band: '#f57f17',
    bandSymbol: 'leaf',
    coat: '#ffb300',
    collar: '#fff8e1',
    hokage: true,
    hairStyle: 'spiky',
  },
  kabuto: {
    bgTop: '#37474f',
    bgBot: '#102027',
    aura: '#80deea',
    hair: '#cfd8dc',
    hairShade: '#90a4ae',
    skin: '#f5e6d3',
    skinShade: '#dbc2a4',
    eyes: '#37474f',
    band: '#263238',
    bandSymbol: 'leaf',
    coat: '#4527a0',
    collar: '#7e57c2',
    hairStyle: 'ponytail',
  },
  mei: {
    bgTop: '#bf360c',
    bgBot: '#3e160a',
    aura: '#ff8a65',
    hair: '#d84315',
    hairShade: '#870000',
    skin: '#ffe0b2',
    skinShade: '#ffcc80',
    eyes: '#43a047',
    coat: '#1565c0',
    collar: '#90caf9',
    hairStyle: 'long',
  },
  killer_bee: {
    bgTop: '#ff8f00',
    bgBot: '#3e2723',
    aura: '#ffe082',
    hair: '#eeeeee',
    hairShade: '#bdbdbd',
    skin: '#8d6e63',
    skinShade: '#5d4037',
    eyes: '#212121',
    band: '#eceff1',
    bandSymbol: 'cloud',
    coat: '#fafafa',
    collar: '#b0bec5',
    hairStyle: 'kakashi',
  },
  ay: {
    bgTop: '#ffb300',
    bgBot: '#4e342e',
    aura: '#fff59d',
    hair: '#fff9c4',
    hairShade: '#fbc02d',
    skin: '#a1887f',
    skinShade: '#6d4c41',
    eyes: '#ffb300',
    coat: '#37474f',
    collar: '#ffd54f',
    hairStyle: 'spiky',
  },
  onoki: {
    bgTop: '#558b2f',
    bgBot: '#1b3a0a',
    aura: '#c5e1a5',
    hair: '#e0e0e0',
    hairShade: '#9e9e9e',
    skin: '#f5deb3',
    skinShade: '#d2b48c',
    eyes: '#424242',
    coat: '#2e7d32',
    collar: '#c62828',
    hairStyle: 'bowl',
  },
  hanzo: {
    bgTop: '#455a64',
    bgBot: '#1c2833',
    aura: '#90a4ae',
    hair: '#424242',
    hairShade: '#212121',
    skin: '#d7ccc8',
    skinShade: '#a1887f',
    eyes: '#263238',
    coat: '#37474f',
    collar: '#78909c',
    hairStyle: 'hood',
  },
};

export const FACTION_HEX_META: Record<FactionType, { kanji: string; fillA: string; fillB: string; stroke: string; text: string }> = {
  Shippu: { kanji: '疾', fillA: '#1d5e34', fillB: '#0c2916', stroke: '#4ade80', text: '#86efac' },
  Union: { kanji: '連', fillA: '#7a1c19', fillB: '#2b0908', stroke: '#f87171', text: '#fca5a5' },
  Rogue: { kanji: '叛', fillA: '#17488a', fillB: '#091d3b', stroke: '#60a5fa', text: '#bfdbfe' },
  Kage: { kanji: '影', fillA: '#8f4f0e', fillB: '#331903', stroke: '#fbbf24', text: '#fde68a' },
  Awakened: { kanji: '覺', fillA: '#542178', fillB: '#210a33', stroke: '#c084fc', text: '#e9d5ff' },
  Super: { kanji: '超', fillA: '#8a320e', fillB: '#330e04', stroke: '#fb923c', text: '#fed7aa' },
};

export const FactionHexIcon: React.FC<{ faction: FactionType; size?: number; className?: string }> = ({
  faction,
  size = 22,
  className = '',
}) => {
  const m = FACTION_HEX_META[faction] || FACTION_HEX_META.Shippu;
  const uid = `fhex_${faction}_${size}`;
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      className={`shrink-0 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] ${className}`}
      aria-label={faction}
    >
      <defs>
        <linearGradient id={uid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={m.fillA} />
          <stop offset="100%" stopColor={m.fillB} />
        </linearGradient>
      </defs>
      <polygon
        points="16,2 28,9 28,23 16,30 4,23 4,9"
        fill={`url(#${uid})`}
        stroke={m.stroke}
        strokeWidth="2.1"
      />
      <polygon
        points="16,5 25,10.5 25,21.5 16,27 7,21.5 7,10.5"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.22"
        strokeWidth="0.9"
      />
      <text
        x="16"
        y="20.5"
        textAnchor="middle"
        fill={m.text}
        fontSize="13.5"
        fontWeight="900"
        fontFamily="serif"
      >
        {m.kanji}
      </text>
    </svg>
  );
};

export const SkillEmblemIcon: React.FC<{
  index: number;
  unlocked?: boolean;
  size?: number;
  icon?: string;
}> = ({ index, unlocked = true, size = 38, icon }) => {
  if (icon) {
    return (
      <img
        src={icon}
        alt=""
        width={size}
        height={size}
        className={`block w-full h-full object-cover ${unlocked ? '' : 'grayscale contrast-90 brightness-75'}`}
        draggable={false}
      />
    );
  }
  const slot = index % 4;
  return (
    <svg
      viewBox="0 0 44 44"
      width={size}
      height={size}
      className={`block w-full h-full ${unlocked ? '' : 'grayscale contrast-90 brightness-75'}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`skbg_${slot}`} x1="0" y1="0" x2="1" y2="1">
          {slot === 0 && (
            <>
              <stop offset="0%" stopColor="#1d5fa7" />
              <stop offset="100%" stopColor="#0a1f3d" />
            </>
          )}
          {slot === 1 && (
            <>
              <stop offset="0%" stopColor="#b85a14" />
              <stop offset="100%" stopColor="#3b1506" />
            </>
          )}
          {slot === 2 && (
            <>
              <stop offset="0%" stopColor="#167a6e" />
              <stop offset="100%" stopColor="#072b28" />
            </>
          )}
          {slot === 3 && (
            <>
              <stop offset="0%" stopColor="#8c1d40" />
              <stop offset="100%" stopColor="#2e0717" />
            </>
          )}
        </linearGradient>
      </defs>
      <rect width="44" height="44" rx="5" fill={`url(#skbg_${slot})`} />
      {slot === 0 && (
        <>
          <circle cx="22" cy="22" r="14" fill="#38bdf8" fillOpacity="0.25" />
          <path d="M22 8 A14 14 0 1 1 10 28" fill="none" stroke="#bae6fd" strokeWidth="3" strokeLinecap="round" />
          <path d="M22 13 A9 9 0 1 0 30 24" fill="none" stroke="#facc15" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="22" cy="22" r="5" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.5" />
        </>
      )}
      {slot === 1 && (
        <>
          <path d="M8 22 Q22 10 36 22 Q22 34 8 22 Z" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2" />
          <circle cx="22" cy="22" r="6.5" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.5" />
          <circle cx="22" cy="22" r="2.4" fill="#111827" />
          <circle cx="17.5" cy="20" r="1.2" fill="#111827" />
          <circle cx="26.5" cy="20" r="1.2" fill="#111827" />
        </>
      )}
      {slot === 2 && (
        <>
          <path d="M10 34 L31 11 L34 14 L13 36 Z" fill="#e2e8f0" stroke="#38bdf8" strokeWidth="1.5" />
          <path d="M13 13 C20 11 28 16 33 27" fill="none" stroke="#5eead4" strokeWidth="3" strokeLinecap="round" />
          <path d="M9 19 C17 17 25 22 29 31" fill="none" stroke="#fde047" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      {slot === 3 && (
        <>
          <path
            d="M22 8 C28 15 33 21 31 29 C29 35 23 37 18 35 C12 33 11 25 15 19 C17 16 20 13 22 8 Z"
            fill="#fb923c"
            stroke="#fde047"
            strokeWidth="1.6"
          />
          <path
            d="M22 16 C25 20 27 24 25 29 C24 32 20 33 18 30 C16 27 18 22 22 16 Z"
            fill="#fef08a"
          />
        </>
      )}
    </svg>
  );
};

export const StarTierRow: React.FC<{ stars: number; compact?: boolean }> = ({ stars, compact }) => {
  if (stars >= 13) {
    return (
      <span className="inline-flex items-center gap-0.5 text-[9.5px] font-black text-cyan-300 drop-shadow-[0_1px_2px_#000]">
        <span>♦</span>
        <span>{stars}★</span>
      </span>
    );
  }
  if (stars >= 10) {
    return (
      <span className="inline-flex items-center gap-0.5 text-[9px] font-black text-red-400 drop-shadow-[0_1px_2px_#000]">
        {'★'.repeat(Math.min(5, stars - 9))}
        <span className="text-[8px] text-amber-200 ml-0.5 font-num">{stars}★</span>
      </span>
    );
  }
  if (stars >= 6) {
    return (
      <span className="inline-flex items-center gap-0.5 text-[9px] font-black text-purple-300 drop-shadow-[0_1px_2px_#000]">
        {'★'.repeat(compact ? Math.min(4, stars - 5) : stars - 5)}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center text-[9px] font-black text-[#ffcf40] tracking-tighter drop-shadow-[0_1px_2px_#000]">
      {'★'.repeat(stars)}
    </span>
  );
};

export const ShinobiPortrait: React.FC<{ id: string; size?: number; className?: string }> = ({
  id,
  size = 56,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const rasterSrc = AVATAR_IMAGES[id];

  if (rasterSrc && !imgFailed) {
    return (
      <img
        src={rasterSrc}
        alt={id}
        width={size}
        height={size}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        style={{ width: size, height: size }}
        className={`block object-cover object-top select-none ${className}`}
      />
    );
  }

  const c = PORTRAIT_MAP[id] || PORTRAIT_MAP.naruto;
  const uid = `${id}_${size}`;

  return (
    <svg
      viewBox="0 0 80 80"
      width={size}
      height={size}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-label={id}
    >
      <defs>
        <linearGradient id={`bg_${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={c.bgTop} />
          <stop offset="100%" stopColor={c.bgBot} />
        </linearGradient>
        <radialGradient id={`aura_${uid}`} cx="50%" cy="44%" r="55%">
          <stop offset="0%" stopColor={c.aura} stopOpacity="0.65" />
          <stop offset="100%" stopColor={c.aura} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`skin_${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={c.skin} />
          <stop offset="72%" stopColor={c.skin} />
          <stop offset="100%" stopColor={c.skinShade} />
        </linearGradient>
        <linearGradient id={`hair_${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={c.hair} />
          <stop offset="100%" stopColor={c.hairShade} />
        </linearGradient>
      </defs>

      {/* Swirling Chakra Backdrop */}
      <rect width="80" height="80" fill={`url(#bg_${uid})`} />
      <circle cx="40" cy="38" r="35" fill={`url(#aura_${uid})`} />
      <path
        d="M40,10 A30,30 0 1,1 14,52 M40,18 A22,22 0 1,0 60,44"
        fill="none"
        stroke={c.aura}
        strokeOpacity="0.32"
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Back Hair Layer */}
      {c.hairStyle === 'wild' && (
        <path
          d="M12,72 L5,45 L14,34 L9,17 L24,18 L34,4 L44,14 L56,6 L61,20 L74,17 L67,35 L76,47 L66,72 Z"
          fill={c.hairShade}
          stroke="#0a0a0f"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      )}
      {c.hairStyle === 'long' && (
        <path d="M13,78 L15,24 Q40,5 65,24 L67,78 Z" fill={c.hairShade} stroke="#0a0a0f" strokeWidth="1.3" />
      )}
      {c.hairStyle === 'tails4' && (
        <>
          <polygon points="15,20 3,9 8,28" fill={c.hairShade} stroke="#0d0d12" strokeWidth="1.2" />
          <polygon points="14,34 3,34 10,46" fill={c.hairShade} stroke="#0d0d12" strokeWidth="1.2" />
          <polygon points="65,20 77,9 72,28" fill={c.hairShade} stroke="#0d0d12" strokeWidth="1.2" />
          <polygon points="66,34 77,34 70,46" fill={c.hairShade} stroke="#0d0d12" strokeWidth="1.2" />
        </>
      )}
      {c.hairStyle === 'pigtails' && (
        <>
          <path d="M18,28 Q5,38 9,62 L21,59 Z" fill={c.hairShade} stroke="#0d0d12" strokeWidth="1.2" />
          <path d="M62,28 Q75,38 71,62 L59,59 Z" fill={c.hairShade} stroke="#0d0d12" strokeWidth="1.2" />
        </>
      )}

      {/* Shoulders & Outfit */}
      <path d="M6,80 L13,56 Q40,49 67,56 L74,80 Z" fill={c.coat} stroke="#0c0c10" strokeWidth="1.6" />
      {c.uchihaArmor && (
        <>
          <path d="M10,80 L16,57 L30,63 L28,80 Z M70,80 L64,57 L50,63 L52,80 Z" fill={c.coat} stroke="#1f0d0d" strokeWidth="1.4" />
          <path d="M26,57 L40,66 L54,57 L52,80 L28,80 Z" fill="#181922" />
          <path d="M19,58 L27,54 M61,58 L53,54" stroke="#f7c948" strokeWidth="1.6" />
        </>
      )}
      {c.akatsuki && (
        <>
          <path d="M21,54 L40,63 L59,54 L57,65 L23,65 Z" fill={c.collar || '#8e1b1b'} stroke="#111" strokeWidth="1.3" />
          <ellipse cx="22" cy="73" rx="6" ry="3.4" fill="#d32f2f" stroke="#fff" strokeWidth="1" />
          <ellipse cx="58" cy="72" rx="5.5" ry="3.2" fill="#d32f2f" stroke="#fff" strokeWidth="1" />
        </>
      )}
      {c.hokage && (
        <>
          <path d="M14,68 L22,60 L28,68 L36,62 L44,68 L52,61 L60,68 L66,80 L14,80 Z" fill="#e53935" />
          <path d="M23,54 L40,62 L57,54" fill="none" stroke="#e2e8f0" strokeWidth="3.2" />
        </>
      )}
      {c.vest && (
        <path d="M19,56 L34,63 L34,80 L46,80 L46,63 L61,56 L67,80 L13,80 Z" fill={c.coat} stroke="#142418" strokeWidth="1.5" />
      )}
      {!c.akatsuki && !c.uchihaArmor && !c.hokage && !c.vest && (
        <path d="M23,55 Q40,65 57,55 L59,64 L21,64 Z" fill={c.collar || '#222'} stroke="#111" strokeWidth="1.2" />
      )}

      {/* Neck & Chin Cast Shadow */}
      <path d="M33,48 L47,48 L48,60 Q40,64 32,60 Z" fill={c.skinShade} stroke="#2b190d" strokeWidth="0.9" />
      <path d="M33,49 Q40,57 47,49 L47,54 Q40,59 33,54 Z" fill="#000" fillOpacity="0.16" />

      {/* Ears */}
      <path d="M22,35 Q19,35 19.5,40 Q20,44 23,44" fill={c.skinShade} stroke="#2b190d" strokeWidth="1.1" />
      <path d="M58,35 Q61,35 60.5,40 Q60,44 57,44" fill={c.skinShade} stroke="#2b190d" strokeWidth="1.1" />

      {/* Anime Jawline & Face */}
      <path
        d="M22,27 Q22,15 40,15 Q58,15 58,27 L57,39 Q55,50 40,56 Q25,50 23,39 Z"
        fill={`url(#skin_${uid})`}
        stroke="#221209"
        strokeWidth="1.4"
      />

      {/* Hood */}
      {c.hairStyle === 'hood' && (
        <path d="M16,60 Q14,14 40,12 Q66,14 64,60 L57,54 L57,28 Q40,20 23,28 L23,54 Z" fill="#18181f" stroke="#08080a" strokeWidth="1.4" />
      )}

      {/* Village Headband */}
      {c.band && (
        <g transform={c.mark === 'kakashi' ? 'rotate(-5 40 26)' : undefined}>
          <path d="M20,22 Q40,17.5 60,22 L59,30 Q40,27 21,30 Z" fill={c.band} stroke="#0f1115" strokeWidth="1.3" />
          <rect x="30.5" y="20.8" width="19" height="7.8" rx="1.6" fill="#d8e0e6" stroke="#37474f" strokeWidth="1.1" />
          <line x1="32.5" y1="22.4" x2="47.5" y2="22.4" stroke="#ffffff" strokeOpacity="0.65" strokeWidth="0.9" />
          <circle cx="32.5" cy="24.7" r="0.7" fill="#455a64" />
          <circle cx="47.5" cy="24.7" r="0.7" fill="#455a64" />
          {c.bandSymbol === 'leaf' && (
            <path d="M37,25 Q40,21.5 43,25 Q40,27.5 37,25 M43,25 L45,23" fill="none" stroke="#1e293b" strokeWidth="1.2" />
          )}
          {c.bandSymbol === 'sand' && (
            <path d="M36,22.5 L44,22.5 L40,26.8 Z" fill="none" stroke="#1e293b" strokeWidth="1.2" />
          )}
          {c.bandSymbol === 'mist' && (
            <path d="M36,24 Q40,22 44,24 M36,26 Q40,24 44,26" fill="none" stroke="#1e293b" strokeWidth="1.2" />
          )}
          {c.bandSymbol === 'oil' && (
            <text x="40" y="27" textAnchor="middle" fontSize="6.5" fontWeight="900" fill="#1e293b">油</text>
          )}
        </g>
      )}

      {/* Expressive Anime Eyes + Specular Highlights */}
      <g>
        {/* Left Eye */}
        <path d="M25.5,35.5 Q30.5,32 35.5,34.8 Q31,38.2 25.5,35.5 Z" fill="#ffffff" />
        <path d="M25.2,35.2 Q30.5,31.5 35.8,34.7" fill="none" stroke="#160d08" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M26.5,36.8 Q30.5,38.2 34.5,36.6" fill="none" stroke="#3e2723" strokeWidth="0.8" />
        <circle cx="30.8" cy="35" r="2.5" fill={c.eyes} />
        <circle cx="30.8" cy="35" r="1.05" fill={c.eyeStyle === 'byakugan' ? '#d1c4e9' : '#111'} />
        <circle cx="29.8" cy="34.1" r="0.8" fill="#ffffff" />
        {c.eyeStyle === 'rinnegan' && (
          <circle cx="30.8" cy="35" r="1.8" fill="none" stroke="#111" strokeWidth="0.6" />
        )}
        {c.eyeStyle === 'sharingan' && (
          <circle cx="30.8" cy="35" r="1.6" fill="none" stroke="#300" strokeWidth="0.65" strokeDasharray="1.2 1.2" />
        )}
        {c.eyeStyle === 'snake' && <ellipse cx="30.8" cy="35" rx="0.6" ry="2.1" fill="#111" />}

        {/* Right Eye */}
        <path d="M44.5,34.8 Q49.5,32 54.5,35.5 Q49,38.2 44.5,34.8 Z" fill="#ffffff" />
        <path d="M44.2,34.7 Q49.5,31.5 54.8,35.2" fill="none" stroke="#160d08" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M45.5,36.6 Q49.5,38.2 53.5,36.8" fill="none" stroke="#3e2723" strokeWidth="0.8" />
        <circle cx="49.2" cy="35" r="2.5" fill={c.eyes} />
        <circle cx="49.2" cy="35" r="1.05" fill={c.eyeStyle === 'byakugan' ? '#d1c4e9' : '#111'} />
        <circle cx="48.2" cy="34.1" r="0.8" fill="#ffffff" />
        {c.eyeStyle === 'rinnegan' && (
          <circle cx="49.2" cy="35" r="1.8" fill="none" stroke="#111" strokeWidth="0.6" />
        )}
        {c.eyeStyle === 'sharingan' && (
          <circle cx="49.2" cy="35" r="1.6" fill="none" stroke="#300" strokeWidth="0.65" strokeDasharray="1.2 1.2" />
        )}
        {c.eyeStyle === 'snake' && <ellipse cx="49.2" cy="35" rx="0.6" ry="2.1" fill="#111" />}
      </g>

      {/* Nose Shadow, Brows & Determined Mouth */}
      <path d="M39.5,38 L38.5,42.5 L40.5,43" fill="none" stroke="#8d5c42" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M25,30.5 L35.5,32.5 M55,30.5 L44.5,32.5" stroke={c.hair === '#eceff1' || c.hair === '#e3e8ee' ? '#546e7a' : '#18100c'} strokeWidth={c.mark === 'brows' ? '2.9' : '1.5'} strokeLinecap="round" />
      <path d="M35.5,48 Q40,49.8 44.5,47.8" fill="none" stroke="#5c3624" strokeWidth="1.4" strokeLinecap="round" />

      {/* Character Markings */}
      {c.mark === 'whiskers' && (
        <path d="M23,41 L29,42 M23,44 L29,44 M57,41 L51,42 M57,44 L51,44" stroke="#6d4c3d" strokeWidth="1.4" />
      )}
      {c.mark === 'diamond' && <polygon points="40,21 43,25.5 40,30 37,25.5" fill="#6a1b9a" />}
      {c.mark === 'love' && (
        <text x="27" y="28" fontSize="8" fill="#a81c07" fontWeight="900">愛</text>
      )}
      {c.mark === 'itachi' && (
        <path d="M31,38.5 L30,45 M49,38.5 L50,45" stroke="#4e342e" strokeWidth="1.3" />
      )}
      {c.mark === 'pain' && (
        <>
          <circle cx="40" cy="42" r="1.1" fill="#d35400" />
          <path d="M26,45 L29,46 M54,45 L51,46" stroke="#d35400" strokeWidth="1.4" />
        </>
      )}
      {c.mark === 'tobirama' && (
        <path d="M26,38 L24,46 M54,38 L56,46 M40,49 L40,54" stroke="#b71c1c" strokeWidth="1.8" strokeLinecap="round" />
      )}
      {c.mark === 'jiraiya' && (
        <path d="M28,38 L26,48 M52,38 L54,48" stroke="#c62828" strokeWidth="2.1" strokeLinecap="round" />
      )}
      {c.mark === 'oro' && (
        <path d="M28,36 L25,44 M52,36 L55,44" stroke="#7b1fa2" strokeWidth="2" />
      )}
      {c.mark === 'kimimaro' && (
        <>
          <circle cx="33" cy="24" r="2.2" fill="#b71c1c" />
          <circle cx="47" cy="24" r="2.2" fill="#b71c1c" />
        </>
      )}
      {c.mark === 'kankuro' && (
        <path d="M29,39 L29,48 M51,39 L51,48 M35,51 L45,51" stroke="#6a1b9a" strokeWidth="2" />
      )}
      {c.mark === 'kakashi' && (
        <>
          <path d="M23,38 Q40,42 57,38 L56,55 Q40,59 24,55 Z" fill="#1c252c" stroke="#0d1115" strokeWidth="1" />
          <path d="M21,25 L36,34" stroke="#181b20" strokeWidth="5.2" strokeLinecap="round" />
          <line x1="49" y1="30" x2="49" y2="41" stroke="#7d4e38" strokeWidth="1.1" />
        </>
      )}
      {c.mark === 'anbu' && (
        <>
          {/* ANBU Lower Mask */}
          <path d="M23,38 Q40,42 57,38 L56,55 Q40,59 24,55 Z" fill="#181c22" stroke="#0a0c10" strokeWidth="1" />
          {/* Tilted Porcelain ANBU Hound Mask on Side of Head */}
          <g transform="translate(18, 12) rotate(-14)">
            <path d="M8,6 L11,0 L16,5 L24,5 L29,0 L32,6 Q33,16 20,21 Q7,16 8,6 Z" fill="#f8fafc" stroke="#1e293b" strokeWidth="1.2" />
            <ellipse cx="14.5" cy="11" rx="2.3" ry="1.4" fill="#111827" />
            <ellipse cx="25.5" cy="11" rx="2.3" ry="1.4" fill="#111827" />
            <path d="M10,14 L15,17 M30,14 L25,17 M20,7 L20,11" stroke="#dc2626" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        </>
      )}
      {c.mark === 'stitches' && (
        <>
          <path d="M23,41 Q40,44 57,41 L56,55 Q40,58 24,55 Z" fill="#1a1a1f" />
          <path d="M28,38 L31,42 M39,38 L39,42 M52,38 L49,42" stroke="#5d4037" strokeWidth="1.2" />
        </>
      )}
      {c.mark === 'mask' && (
        <>
          <circle cx="40" cy="36" r="18" fill="#ea580c" stroke="#111" strokeWidth="1.7" />
          <path d="M46,35 A7,7 0 1,1 32,35 A12,12 0 1,1 52,35" fill="none" stroke="#111" strokeWidth="1.5" />
          <circle cx="47" cy="34" r="2.9" fill="#111" />
        </>
      )}

      {/* Front Hair / Bangs with Anime Highlight Arc */}
      {c.hairStyle === 'spiky' && (
        <>
          <path
            d="M17,32 L12,15 L24,19 L31,6 L40,16 L50,5 L57,18 L68,14 L63,32 L54,23 L48,30 L40,21 L32,30 L26,23 Z"
            fill={`url(#hair_${uid})`}
            stroke="#0f0f14"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <path d="M25,18 Q40,12 55,18" fill="none" stroke="#ffffff" strokeOpacity="0.28" strokeWidth="1.4" />
        </>
      )}
      {c.hairStyle === 'duckbutt' && (
        <path
          d="M18,34 L12,14 L25,18 L34,6 L43,16 L55,7 L60,19 L69,16 L62,34 L53,24 L46,38 L40,24 L34,38 L27,24 Z"
          fill={`url(#hair_${uid})`}
          stroke="#0a0a10"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
      )}
      {c.hairStyle === 'wild' && (
        <path
          d="M18,36 L16,15 L28,19 L38,8 L46,18 L57,9 L63,21 L64,37 L54,24 L45,35 L40,24 L35,36 L26,24 Z"
          fill={`url(#hair_${uid})`}
          stroke="#08080c"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
      )}
      {c.hairStyle === 'kakashi' && (
        <path
          d="M19,27 L14,13 L26,15 L36,4 L46,12 L58,5 L65,16 L60,26 L44,21 L30,22 Z"
          fill={`url(#hair_${uid})`}
          stroke="#37474f"
          strokeWidth="1.3"
        />
      )}
      {(c.hairStyle === 'ponytail' || c.hairStyle === 'long' || c.hairStyle === 'bob') && (
        <>
          <path
            d="M19,35 Q20,10 40,10 Q60,10 61,35 L54,24 L44,32 L40,22 L36,32 L26,24 Z"
            fill={`url(#hair_${uid})`}
            stroke="#0c0c12"
            strokeWidth="1.3"
          />
          <path d="M27,18 Q40,12 53,18" fill="none" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="1.3" />
        </>
      )}
      {(c.hairStyle === 'pigtails' || c.hairStyle === 'tails4') && (
        <>
          <path
            d="M20,30 Q22,12 40,12 Q58,12 60,30 L52,22 L40,27 L28,22 Z"
            fill={`url(#hair_${uid})`}
            stroke="#1b120e"
            strokeWidth="1.3"
          />
          <path d="M27,18 Q40,13 53,18" fill="none" stroke="#ffffff" strokeOpacity="0.28" strokeWidth="1.3" />
        </>
      )}
      {c.hairStyle === 'bowl' && (
        <>
          <path d="M19,27 Q20,10 40,10 Q60,10 61,27 L55,25 L25,25 Z" fill={`url(#hair_${uid})`} stroke="#08080a" strokeWidth="1.3" />
          <path d="M26,18 Q40,13 54,18" fill="none" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.5" />
        </>
      )}
    </svg>
  );
};

export const BeastArt: React.FC<{
  id: string;
  size?: number;
  className?: string;
  fallbackEmoji?: string;
}> = ({ id, size = 64, className = '', fallbackEmoji = '🦊' }) => {
  const [failed, setFailed] = useState(false);
  const src = BEAST_IMAGES[id];
  if (src && !failed) {
    return (
      <img
        src={src}
        alt={id}
        width={size}
        height={size}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        style={{ width: size, height: size }}
        className={`block object-cover select-none ${className}`}
      />
    );
  }
  return (
    <div
      style={{ width: size, height: size }}
      className={`flex items-center justify-center bg-gradient-to-b from-amber-700 to-red-950 text-2xl ${className}`}
    >
      {fallbackEmoji}
    </div>
  );
};

export const SummonArt: React.FC<{
  id: string;
  size?: number;
  className?: string;
  fallbackEmoji?: string;
}> = ({ id, size = 56, className = '', fallbackEmoji = '🐸' }) => {
  const [failed, setFailed] = useState(false);
  const src = SUMMON_IMAGES[id];
  if (src && !failed) {
    return (
      <img
        src={src}
        alt={id}
        width={size}
        height={size}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        style={{ width: size, height: size }}
        className={`block object-cover select-none ${className}`}
      />
    );
  }
  return (
    <div
      style={{ width: size, height: size }}
      className={`flex items-center justify-center bg-gradient-to-b from-emerald-800 to-stone-900 text-2xl ${className}`}
    >
      {fallbackEmoji}
    </div>
  );
};

const cutoutCache = new Map<string, string>();
const cutoutPending = new Map<string, Promise<string | null>>();

function removeSolidBgToDataUrl(src: string): Promise<string | null> {
  const cached = cutoutCache.get(src);
  if (cached) return Promise.resolve(cached);
  const existing = cutoutPending.get(src);
  if (existing) return existing;

  const job = new Promise<string | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    img.onload = () => {
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        if (!w || !h) {
          resolve(null);
          return;
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0);
        const imgData = ctx.getImageData(0, 0, w, h);
        const d = imgData.data;
        const total = w * h;
        const visited = new Uint8Array(total);
        const removed = new Uint8Array(total);
        const queue = new Int32Array(total);
        let head = 0;
        let tail = 0;

        const isNearWhite = (idx: number) => {
          const p = idx * 4;
          const r = d[p];
          const g = d[p + 1];
          const b = d[p + 2];
          const maxC = r > g ? (r > b ? r : b) : (g > b ? g : b);
          const minC = r < g ? (r < b ? r : b) : (g < b ? g : b);
          return minC >= 232 && maxC - minC <= 22;
        };

        const pushIfBg = (x: number, y: number) => {
          const idx = y * w + x;
          if (visited[idx]) return;
          visited[idx] = 1;
          if (isNearWhite(idx)) {
            removed[idx] = 1;
            queue[tail++] = idx;
          }
        };

        for (let x = 0; x < w; x++) {
          pushIfBg(x, 0);
          pushIfBg(x, h - 1);
        }
        for (let y = 0; y < h; y++) {
          pushIfBg(0, y);
          pushIfBg(w - 1, y);
        }

        while (head < tail) {
          const idx = queue[head++];
          const x = idx % w;
          const y = (idx - x) / w;
          if (x > 0) pushIfBg(x - 1, y);
          if (x + 1 < w) pushIfBg(x + 1, y);
          if (y > 0) pushIfBg(x, y - 1);
          if (y + 1 < h) pushIfBg(x, y + 1);
        }

        // Feather 1px fringe bordering removed background
        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const idx = y * w + x;
            if (removed[idx]) {
              d[idx * 4 + 3] = 0;
              continue;
            }
            if (
              removed[idx - 1] ||
              removed[idx + 1] ||
              removed[idx - w] ||
              removed[idx + w]
            ) {
              const p = idx * 4;
              const r = d[p];
              const g = d[p + 1];
              const b = d[p + 2];
              const minC = r < g ? (r < b ? r : b) : (g < b ? g : b);
              const maxC = r > g ? (r > b ? r : b) : (g > b ? g : b);
              if (minC >= 205 && maxC - minC <= 26) {
                const alpha = Math.max(0, Math.min(255, Math.round(((240 - minC) / 35) * 255)));
                d[p + 3] = alpha;
              }
            }
          }
        }
        // Ensure border edges cleared
        for (let x = 0; x < w; x++) {
          if (removed[x]) d[x * 4 + 3] = 0;
          const bi = (h - 1) * w + x;
          if (removed[bi]) d[bi * 4 + 3] = 0;
        }
        for (let y = 0; y < h; y++) {
          const li = y * w;
          if (removed[li]) d[li * 4 + 3] = 0;
          const ri = y * w + (w - 1);
          if (removed[ri]) d[ri * 4 + 3] = 0;
        }

        ctx.putImageData(imgData, 0, 0);

        // Tight crop around opaque sprite bounds
        let minX = w;
        let minY = h;
        let maxX = 0;
        let maxY = 0;
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            if (d[(y * w + x) * 4 + 3] > 20) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }
        if (maxX <= minX || maxY <= minY) {
          resolve(null);
          return;
        }
        const pad = 4;
        const cx = Math.max(0, minX - pad);
        const cy = Math.max(0, minY - pad);
        const cw = Math.min(w - cx, maxX - minX + 1 + pad * 2);
        const ch = Math.min(h - cy, maxY - minY + 1 + pad * 2);

        const out = document.createElement('canvas');
        out.width = cw;
        out.height = ch;
        const octx = out.getContext('2d');
        if (!octx) {
          resolve(null);
          return;
        }
        octx.drawImage(canvas, cx, cy, cw, ch, 0, 0, cw, ch);
        const dataUrl = out.toDataURL('image/png');
        cutoutCache.set(src, dataUrl);
        resolve(dataUrl);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });

  cutoutPending.set(src, job);
  return job;
}

if (typeof window !== 'undefined') {
  Object.values(SPRITE_MODEL_IMAGES).forEach((url) => {
    void removeSolidBgToDataUrl(url);
  });
}

const CutoutSpriteImg: React.FC<{
  src: string;
  alt: string;
  height: number;
  facing?: 'right' | 'left';
  ready?: boolean;
  className?: string;
}> = ({ src, alt, height, facing = 'right', ready = false, className = '' }) => {
  const [cutoutUrl, setCutoutUrl] = useState<string | null>(() => cutoutCache.get(src) || null);

  useEffect(() => {
    let active = true;
    const cached = cutoutCache.get(src);
    if (cached) {
      setCutoutUrl(cached);
      return;
    }
    removeSolidBgToDataUrl(src).then((url) => {
      if (active && url) setCutoutUrl(url);
    });
    return () => {
      active = false;
    };
  }, [src]);

  if (!cutoutUrl) return null;

  return (
    <div
      style={{ height }}
      className={`relative inline-flex items-end justify-center select-none ${className}`}
    >
      <div
        className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-[72%] h-[10%] rounded-full ${
          ready ? 'bg-amber-400/60 ring-1 ring-amber-300' : 'bg-black/45'
        }`}
      />
      <img
        src={cutoutUrl}
        alt={alt}
        referrerPolicy="no-referrer"
        style={{
          height,
          transform: facing === 'left' ? 'scaleX(-1)' : undefined,
        }}
        className="relative z-10 w-auto object-contain select-none"
      />
    </div>
  );
};

export const ShinobiSprite: React.FC<{
  id: string;
  facing?: 'right' | 'left';
  height?: number;
  pose?: 'battle' | 'run';
  ready?: boolean;
  hitFlash?: boolean;
  isDead?: boolean;
  className?: string;
}> = ({
  id,
  facing = 'right',
  height = 74,
  pose = 'battle',
  ready = false,
  hitFlash = false,
  isDead = false,
  className = '',
}) => {
  const spec = PORTRAIT_MAP[id] || PORTRAIT_MAP.naruto;
  const isRun = pose === 'run';
  const width = Math.round(height * (isRun ? 0.96 : 0.92));
  const rasterSpriteSrc = !isRun ? SPRITE_MODEL_IMAGES[id] : undefined;
  const [hasCutoutReady, setHasCutoutReady] = useState<boolean>(() =>
    rasterSpriteSrc ? cutoutCache.has(rasterSpriteSrc) : false
  );

  useEffect(() => {
    if (!rasterSpriteSrc) {
      setHasCutoutReady(false);
      return;
    }
    if (cutoutCache.has(rasterSpriteSrc)) {
      setHasCutoutReady(true);
      return;
    }
    let mounted = true;
    removeSolidBgToDataUrl(rasterSpriteSrc).then((res) => {
      if (mounted && res) setHasCutoutReady(true);
    });
    return () => {
      mounted = false;
    };
  }, [rasterSpriteSrc]);

  if (rasterSpriteSrc && hasCutoutReady) {
    return (
      <div
        style={{ width, height }}
        className={`relative inline-flex items-end justify-center select-none transition-transform duration-150 ${
          isDead ? 'opacity-30 grayscale' : hitFlash ? 'opacity-80 scale-95' : ''
        } ${className}`}
      >
        <CutoutSpriteImg
          src={rasterSpriteSrc}
          alt={id}
          height={height}
          facing={facing}
          ready={ready}
        />
      </div>
    );
  }

  const isNarutoCore = id === 'naruto';
  const isSasukeCore = id === 'sasuke' || id === 'sasuke_rinne';
  const isSakuraCore = id === 'sakura';
  const isKakashiCore = id === 'kakashi' || id === 'kakashi_dms' || id === 'kakashi_anbu';
  const isKcm = id === 'naruto_kcm' || id === 'minato_kcm';
  const isSusanoo = id === 'madara' || id === 'sasuke_rinne' || id === 'kakashi_dms' || id === 'itachi';
  const isRinneHalo = id === 'pain' || id === 'nagato' || id === 'sasuke_rinne' || id === 'obito';
  const hasScrollBack = id === 'naruto_sage' || id === 'jiraiya';
  const hasBigSword = id === 'kisame' || id === 'zabuza';
  const hasKatana = id === 'sasuke' || id === 'sasuke_rinne' || id === 'kakashi_anbu' || id === 'tobirama';
  const hasSandGourd = id === 'gaara' || id === 'gaara_war';
  const isGunbai = id === 'madara' || id === 'obito';
  const isWindShuriken = id === 'naruto' || id === 'naruto_sage';
  const isLightning = id === 'kakashi' || id === 'kakashi_dms' || id === 'sasuke' || id === 'sasuke_rinne';
  const isHealGlow = id === 'tsunade' || id === 'sakura';
  const isAnbu = id === 'kakashi_anbu';

  const susanooColor =
    id === 'kakashi_dms'
      ? '#38bdf8'
      : id === 'sasuke_rinne'
        ? '#a855f7'
        : '#ef4444';

  const uid = `${id}_${facing}_${pose}_${ready ? 'r' : 'n'}`;

  // Authentic outfit colors
  const topColor = isNarutoCore
    ? '#f97316'
    : isSasukeCore
      ? (id === 'sasuke_rinne' ? '#334155' : '#f1f5f9')
      : isSakuraCore
        ? '#c81e3a'
        : isKakashiCore
          ? (isAnbu ? '#334155' : '#3d6338')
          : spec.akatsuki
            ? '#16161d'
            : isKcm
              ? '#fbbf24'
              : spec.hokage
                ? (id === 'naruto_sage' ? '#b91c1c' : '#f8fafc')
                : spec.coat;

  const topShade = isNarutoCore
    ? '#c2410c'
    : isSasukeCore
      ? (id === 'sasuke_rinne' ? '#1e293b' : '#cbd5e1')
      : isSakuraCore
        ? '#881337'
        : isKakashiCore
          ? (isAnbu ? '#1e293b' : '#264222')
          : spec.akatsuki
            ? '#09090d'
            : isKcm
              ? '#d97706'
              : spec.hokage
                ? (id === 'naruto_sage' ? '#7f1d1d' : '#cbd5e1')
                : '#11131a';

  const pantsColor = isNarutoCore
    ? '#ea580c'
    : isSasukeCore
      ? '#1e2436'
      : isSakuraCore
        ? '#18181f'
        : isKakashiCore
          ? '#1a2234'
          : isKcm
            ? '#f59e0b'
            : '#1a1d28';

  const pantsShade = isNarutoCore
    ? '#9a3412'
    : isKcm
      ? '#b45309'
      : '#0c0e16';

  const sleeveColor = isNarutoCore
    ? '#ea580c'
    : isSasukeCore
      ? (id === 'sasuke_rinne' ? '#334155' : '#f1f5f9')
      : isSakuraCore
        ? spec.skin
        : isKakashiCore
          ? '#1e2738'
          : topColor;

  const headCx = isRun ? 71 : 60;
  const headCy = isRun ? 27 : 26;
  const leanGroupTransform = isRun ? 'translate(8, 2) rotate(13 60 76)' : undefined;

  return (
    <div
      style={{ width, height }}
      className={`relative inline-flex items-center justify-center select-none transition-transform duration-150 ${
        isDead ? 'opacity-30 grayscale' : hitFlash ? 'opacity-80 scale-95' : ''
      } ${className}`}
    >
      <svg
        viewBox="0 0 120 132"
        width={width}
        height={height}
        style={{ transform: facing === 'left' ? 'scaleX(-1)' : undefined }}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`sp_aura_${uid}`} cx="50%" cy="55%" r="50%">
            <stop offset="0%" stopColor={spec.aura} stopOpacity={ready ? '0.58' : '0.18'} />
            <stop offset="70%" stopColor={spec.aura} stopOpacity={ready ? '0.18' : '0.04'} />
            <stop offset="100%" stopColor={spec.aura} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`sp_top_${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={topColor} />
            <stop offset="100%" stopColor={topShade} />
          </linearGradient>
          <linearGradient id={`sp_hair_${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={spec.hair} />
            <stop offset="100%" stopColor={spec.hairShade} />
          </linearGradient>
          <linearGradient id={`sp_skin_${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={spec.skin} />
            <stop offset="100%" stopColor={spec.skinShade} />
          </linearGradient>
        </defs>

        {/* Ground Shadow Ellipse Inside SVG (prevents Safari blur/drop-shadow glitch) */}
        <ellipse
          cx={isRun ? 62 : 60}
          cy="124"
          rx={isRun ? 32 : 27}
          ry="4.8"
          fill={ready ? '#f59e0b' : '#0b0a08'}
          fillOpacity={ready ? 0.55 : 0.4}
        />
        {ready && (
          <ellipse
            cx={isRun ? 62 : 60}
            cy="124"
            rx="34"
            ry="6"
            fill="none"
            stroke="#fde047"
            strokeWidth="1.2"
            strokeOpacity="0.85"
          />
        )}

        {/* Chakra Aura Field (only vivid when ready or special form) */}
        {(ready || isKcm || isSusanoo || isRinneHalo) && (
          <circle cx="60" cy="68" r="46" fill={`url(#sp_aura_${uid})`} />
        )}

        {/* Susanoo Ribcage / Spectral Wings */}
        {isSusanoo && (
          <g opacity={ready ? 0.8 : 0.48}>
            <path
              d="M28,84 Q14,54 29,28 Q38,44 41,72 M92,84 Q106,54 91,28 Q82,44 79,72"
              fill="none"
              stroke={susanooColor}
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M34,76 Q25,57 35,40 M86,76 Q95,57 85,40"
              fill="none"
              stroke="#ffffff"
              strokeOpacity="0.45"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* KCM Golden Chakra Shroud */}
        {isKcm && (
          <g opacity="0.86">
            <path
              d="M34,92 Q18,72 28,48 Q35,62 40,80 M86,92 Q102,72 92,48 Q85,62 80,80"
              fill="none"
              stroke="#fde047"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle cx="33" cy="52" r="2.6" fill="#0f172a" stroke="#fde047" strokeWidth="0.9" />
            <circle cx="88" cy="48" r="2.6" fill="#0f172a" stroke="#fde047" strokeWidth="0.9" />
          </g>
        )}

        {/* Rinnegan Halo */}
        {isRinneHalo && (
          <circle cx="60" cy="56" r="32" fill="none" stroke="#c084fc" strokeOpacity="0.38" strokeWidth="1.2" strokeDasharray="3 3" />
        )}

        {/* Back Equipment: Scroll / Samehada / Gourd / Katana Sheath */}
        {hasScrollBack && (
          <g transform="translate(8, 2) rotate(-28 45 58)">
            <rect x="20" y="45" width="46" height="12" rx="3" fill="#f5e6c8" stroke="#451a03" strokeWidth="1.2" />
            <rect x="17" y="44" width="6" height="14" rx="1.5" fill="#991b1b" stroke="#450a0a" strokeWidth="1" />
            <rect x="64" y="44" width="6" height="14" rx="1.5" fill="#991b1b" stroke="#450a0a" strokeWidth="1" />
          </g>
        )}
        {hasBigSword && (
          <g transform="rotate(-32 45 58)">
            <rect x="16" y="46" width="54" height="10" rx="2" fill={id === 'kisame' ? '#e2e8f0' : '#475569'} stroke="#0f172a" strokeWidth="1.3" />
            {id === 'zabuza' && <circle cx="27" cy="51" r="2.8" fill="#0f172a" />}
            <rect x="69" y="49" width="11" height="4" rx="1" fill="#78350f" stroke="#0f172a" strokeWidth="1" />
          </g>
        )}
        {hasSandGourd && (
          <g transform="rotate(-14 40 62)">
            <ellipse cx="37" cy="64" rx="10" ry="14" fill="#d6b98c" stroke="#5c4024" strokeWidth="1.2" />
            <ellipse cx="37" cy="50" rx="7" ry="8" fill="#dfc59b" stroke="#5c4024" strokeWidth="1.2" />
            <rect x="34" y="40" width="6" height="4" rx="1" fill="#8b5a2b" />
          </g>
        )}

        {/* LEGS */}
        {isRun ? (
          <>
            {/* Back Running Leg (kicked behind) */}
            <g className="shinobi-leg-back">
              <path
                d="M55,79 L36,92 L41,98 L61,85 Z"
                fill={pantsShade}
                stroke="#11131a"
                strokeWidth="1.15"
                strokeLinejoin="round"
              />
              <path
                d="M36,92 L18,86 L16,92 L39,98 Z"
                fill={isSakuraCore ? '#18181f' : pantsShade}
                stroke="#11131a"
                strokeWidth="1.15"
                strokeLinejoin="round"
              />
              {/* Back Shinobi Sandal / Boot */}
              <path
                d="M17,84 L10,91 L15,96 L21,90 Z"
                fill="#111827"
                stroke="#09090b"
                strokeWidth="1"
                strokeLinejoin="round"
              />
              {!isSakuraCore && (
                <circle cx="13" cy="92" r="1.7" fill={spec.skinShade} />
              )}
            </g>

            {/* Front Running Leg (striding forward) */}
            <g className="shinobi-leg-front">
              <path
                d="M61,78 L80,93 L73,99 L56,84 Z"
                fill={isSakuraCore ? spec.skin : pantsColor}
                stroke="#11131a"
                strokeWidth="1.15"
                strokeLinejoin="round"
              />
              {/* White Thigh Bandages & Kunai Holster */}
              <path d="M67,85 L73,90 L70,94 L64,89 Z" fill="#f1f5f9" stroke="#475569" strokeWidth="0.7" />
              <rect x="65" y="86" width="5" height="6" rx="1" fill="#1e293b" stroke="#090a0f" strokeWidth="0.8" transform="rotate(-38 67 89)" />
              {/* Lower Shin & Boot / Sandal */}
              <path
                d="M79,93 L74,117 L67,116 L72,95 Z"
                fill={isSakuraCore ? '#1e1b24' : pantsColor}
                stroke="#11131a"
                strokeWidth="1.15"
                strokeLinejoin="round"
              />
              {/* Foot & Sandal */}
              <path
                d="M66,115 L81,117 L83,122 L66,121 Z"
                fill="#111827"
                stroke="#09090b"
                strokeWidth="1.1"
                strokeLinejoin="round"
              />
              {!isSakuraCore && (
                <ellipse cx="81" cy="119.5" rx="2.3" ry="1.6" fill={spec.skin} />
              )}
            </g>
          </>
        ) : (
          <>
            {/* Battle Stance Back Leg */}
            <path
              d="M52,79 L39,98 L36,118 L44,118 L48,100 L58,83 Z"
              fill={isSakuraCore ? '#1e1b24' : pantsShade}
              stroke="#11131a"
              strokeWidth="1.15"
              strokeLinejoin="round"
            />
            {isSakuraCore && (
              <path d="M49,81 L43,97 L48,98 L54,82 Z" fill={spec.skinShade} />
            )}
            <path d="M32,117 L45,117 L45,122 L30,122 Z" fill="#111827" stroke="#09090b" strokeWidth="1" />
            {!isSakuraCore && <ellipse cx="32" cy="120" rx="2" ry="1.5" fill={spec.skinShade} />}

            {/* Battle Stance Front Leg */}
            <path
              d="M61,79 L75,97 L75,118 L83,118 L82,95 L68,79 Z"
              fill={isSakuraCore ? '#1e1b24' : pantsColor}
              stroke="#11131a"
              strokeWidth="1.15"
              strokeLinejoin="round"
            />
            {isSakuraCore && (
              <path d="M63,80 L72,96 L78,94 L68,79 Z" fill={spec.skin} />
            )}
            {/* Kunai Holster + Bandage */}
            <path d="M68,87 L76,88 L75,93 L67,92 Z" fill="#f1f5f9" stroke="#64748b" strokeWidth="0.6" />
            <rect x="69" y="88" width="5" height="6" rx="1" fill="#1e293b" stroke="#09090b" strokeWidth="0.7" />
            <path d="M74,117 L88,117 L89,122 L73,122 Z" fill="#111827" stroke="#09090b" strokeWidth="1" />
            {!isSakuraCore && <ellipse cx="87" cy="120" rx="2.1" ry="1.5" fill={spec.skin} />}
          </>
        )}

        {/* UPPER BODY + HEAD GROUP (leans forward naturally when running) */}
        <g transform={leanGroupTransform}>
          {/* Trailing Cloak / Hokage Haori / Akatsuki Coat Behind Torso */}
          {(spec.akatsuki || spec.hokage || isSasukeCore || id === 'obito' || id === 'gaara' || id === 'tsunade') && (
            <path
              d={
                isRun
                  ? 'M51,48 L19,78 Q34,88 59,82 L65,50 Z'
                  : 'M46,47 L33,96 Q57,104 79,95 L71,47 Z'
              }
              fill={
                isSasukeCore
                  ? '#2e344d'
                  : id === 'tsunade'
                    ? '#2e7d32'
                    : topShade
              }
              stroke="#0f1118"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          )}

          {/* Sasuke Katana Scabbard Across Back/Waist */}
          {isSasukeCore && (
            <g>
              <line
                x1={isRun ? 24 : 30}
                y1={isRun ? 65 : 72}
                x2={isRun ? 72 : 76}
                y2={isRun ? 77 : 79}
                stroke="#0f172a"
                strokeWidth="3.8"
                strokeLinecap="round"
              />
              <line
                x1={isRun ? 24 : 30}
                y1={isRun ? 65 : 72}
                x2={isRun ? 32 : 38}
                y2={isRun ? 67 : 74}
                stroke="#e2e8f0"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            </g>
          )}

          {/* Back Arm */}
          {isRun ? (
            <g>
              <path
                d={isSakuraCore || isKakashiCore
                  ? 'M52,49 L35,57 L22,55 L24,60 L38,63 L55,55 Z'
                  : 'M52,49 L37,61 L27,56 L29,61 L40,66 L55,55 Z'}
                fill={sleeveColor}
                stroke="#11131a"
                strokeWidth="1.1"
                strokeLinejoin="round"
              />
              {/* Glove / Hand */}
              <path
                d={isSakuraCore || isKakashiCore ? 'M22,55 L15,57 L17,61 L24,60 Z' : 'M27,56 L21,58 L23,62 L29,61 Z'}
                fill={isSakuraCore || isKakashiCore ? '#1e1b24' : spec.skinShade}
                stroke="#11131a"
                strokeWidth="0.9"
              />
            </g>
          ) : (
            <g>
              <path
                d="M48,48 L36,64 L41,69 L53,54 Z"
                fill={sleeveColor}
                stroke="#11131a"
                strokeWidth="1.1"
                strokeLinejoin="round"
              />
              <path d="M36,64 L33,70 L39,71 L41,68 Z" fill={isSakuraCore || isKakashiCore ? '#1e1b24' : spec.skinShade} stroke="#11131a" strokeWidth="0.9" />
            </g>
          )}

          {/* Torso */}
          <path
            d="M49,47 Q60,42 71,47 L69,80 Q60,83 51,80 Z"
            fill={`url(#sp_top_${uid})`}
            stroke="#11131a"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          {/* Naruto Black Shoulder Yoke + Zipper + Uzumaki Swirl */}
          {isNarutoCore && (
            <>
              <path d="M49,47 Q60,42 71,47 L70,58 L50,58 Z" fill="#18181b" stroke="#09090b" strokeWidth="1" />
              <line x1="63" y1="47" x2="63" y2="79" stroke="#18181b" strokeWidth="1.4" />
              <path d="M55,44 L63,51 L69,44" fill="none" stroke="#e2e8f0" strokeWidth="1.3" />
              <circle cx="52" cy="54" r="2.2" fill="#dc2626" stroke="#ffffff" strokeWidth="0.6" />
            </>
          )}

          {/* Sasuke Open Chest V + Navy Hakama Skirt + Braided Purple Shimenawa Rope Belt */}
          {isSasukeCore && (
            <>
              {/* High White/Dark Collar */}
              <path d="M51,47 L48,37 L57,43 L68,42 L74,37 L71,47" fill={topColor} stroke="#11131a" strokeWidth="1" strokeLinejoin="round" />
              {/* Open Chest Skin V */}
              <path d="M58,45 L64,57 L68,45 Z" fill={spec.skin} stroke="#9a7256" strokeWidth="0.7" />
              {/* Blue Hakama Waist Cloth */}
              <path d="M50,72 L70,72 L73,93 Q60,96 48,92 Z" fill="#283558" stroke="#0f172a" strokeWidth="1.1" />
              {/* Purple Rope Belt + Knot */}
              <path d="M49,69 Q60,74 71,69 L70,75 Q60,80 50,75 Z" fill="#7c3aed" stroke="#2e1065" strokeWidth="1" />
              <circle cx="62" cy="74" r="3.4" fill="#8b5cf6" stroke="#2e1065" strokeWidth="0.9" />
              <path d="M59,75 L54,84 M64,75 L67,85" stroke="#6d28d9" strokeWidth="2.4" strokeLinecap="round" />
            </>
          )}

          {/* Sakura Red Top + Pink Wrap Apron Skirt */}
          {isSakuraCore && (
            <>
              <path d="M55,45 L62,51 L68,45 Z" fill="#1e293b" />
              <line x1="62" y1="49" x2="62" y2="73" stroke="#fce7f3" strokeWidth="1" />
              <path d="M49,71 Q60,74 71,71 L75,89 L64,89 L62,79 L59,89 L46,88 Z" fill="#fbcfe8" stroke="#9d174d" strokeWidth="1" strokeLinejoin="round" />
              <rect x="49" y="70" width="22" height="3.2" rx="1" fill="#be185d" />
            </>
          )}

          {/* Kakashi / Jonin Flak Vest Pockets & High Collar */}
          {(isKakashiCore || spec.vest) && (
            <>
              <path d="M50,45 L48,40 L57,44 L69,43 L73,40 L71,47" fill={topColor} stroke="#11131a" strokeWidth="1" />
              <line x1="63" y1="46" x2="63" y2="75" stroke="#1a2e19" strokeWidth="1.1" />
              <rect x="52" y="59" width="7" height="8" rx="1" fill={topShade} stroke="#11131a" strokeWidth="0.8" />
              <rect x="64" y="59" width="7" height="8" rx="1" fill={topShade} stroke="#11131a" strokeWidth="0.8" />
              <rect x="50" y="74" width="20" height="3.5" rx="1" fill="#1e293b" />
              {/* Red Uzumaki Swirl Crest */}
              <circle cx="53" cy="52" r="2.3" fill="#dc2626" stroke="#f8fafc" strokeWidth="0.5" />
            </>
          )}

          {/* Akatsuki Red Cloud Motifs + High Crimson Collar */}
          {spec.akatsuki && (
            <>
              <path d="M49,47 L52,38 L61,44 L71,38 L72,48 L49,48 Z" fill="#991b1b" stroke="#09090b" strokeWidth="1" />
              <ellipse cx="55" cy="60" rx="5.2" ry="2.6" fill="#dc2626" stroke="#ffffff" strokeWidth="0.75" />
              <ellipse cx="64" cy="72" rx="4.4" ry="2.2" fill="#dc2626" stroke="#ffffff" strokeWidth="0.75" />
            </>
          )}

          {/* Hokage Red/Gold Flame Trim */}
          {spec.hokage && (
            <path
              d="M49,74 L53,67 L57,74 L61,67 L66,74 L70,68 L70,80 L49,80 Z"
              fill={isKcm ? '#fde047' : id === 'naruto_sage' ? '#111827' : '#dc2626'}
            />
          )}

          {/* Uchiha / Senju Armor Plates */}
          {spec.uchihaArmor && (
            <>
              <path d="M49,47 L71,47 L70,68 L50,68 Z" fill={spec.coat} stroke="#1e0909" strokeWidth="1.1" />
              <path d="M50,54 L70,54 M50,61 L70,61" stroke="#450a0a" strokeWidth="0.9" />
              <path d="M44,47 L52,45 L51,55 L44,55 Z" fill={spec.coat} stroke="#1e0909" strokeWidth="1" />
            </>
          )}

          {/* Default Waist Sash if none of the above */}
          {!isNarutoCore && !isSasukeCore && !isSakuraCore && !isKakashiCore && !spec.vest && !spec.akatsuki && (
            <rect x="50" y="73" width="20" height="4" rx="1" fill={spec.collar || '#262626'} stroke="#09090b" strokeWidth="0.9" />
          )}

          {/* Neck (connects torso seamlessly to anime head) */}
          <path
            d={`M${headCx - 6},${headCy + 10} L${headCx + 4},${headCy + 10} L${headCx + 5},49 L${headCx - 8},49 Z`}
            fill={spec.skinShade}
            stroke="#1f120b"
            strokeWidth="0.9"
          />

          {/* SCULPTED 3/4 ANIME HEAD & HAIR (SEMI-CHIBI ~3.5 HEAD PROPORTIONS, NO ROUND AVATAR BADGE) */}
          <g transform={`translate(${headCx}, ${headCy + 11}) scale(1.24) translate(${-headCx}, ${-(headCy + 11)})`}>
            {/* Trailing Headband Cloth Tails */}
            {spec.band && (
              <g>
                <path
                  d={`M${headCx - 13},${headCy - 4} Q${headCx - 25},${headCy - 9} ${headCx - 34},${headCy - 4}`}
                  fill="none"
                  stroke={spec.band}
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                <path
                  d={`M${headCx - 13},${headCy - 2} Q${headCx - 23},${headCy - 1} ${headCx - 31},${headCy + 3}`}
                  fill="none"
                  stroke={spec.band}
                  strokeWidth="2.3"
                  strokeLinecap="round"
                />
              </g>
            )}

            {/* Back Hair Layer */}
            {spec.hairStyle === 'wild' && (
              <path
                d={`M${headCx - 10},${headCy - 14} L${headCx - 22},${headCy - 4} L${headCx - 19},${headCy + 11} L${headCx - 25},${headCy + 24} L${headCx - 12},${headCy + 28} L${headCx + 2},${headCy + 20} L${headCx + 8},${headCy - 10} Z`}
                fill={spec.hairShade}
                stroke="#0f1118"
                strokeWidth="1.15"
                strokeLinejoin="round"
              />
            )}
            {spec.hairStyle === 'long' && (
              <path
                d={`M${headCx - 12},${headCy - 8} Q${headCx - 19},${headCy + 14} ${headCx - 14},${headCy + 34} L${headCx + 2},${headCy + 28} L${headCx + 6},${headCy - 8} Z`}
                fill={spec.hairShade}
                stroke="#0f1118"
                strokeWidth="1.1"
              />
            )}
            {spec.hairStyle === 'ponytail' && (
              <path
                d={`M${headCx - 12},${headCy - 4} Q${headCx - 24},${headCy - 2} ${headCx - 26},${headCy + 16} L${headCx - 17},${headCy + 18} Q${headCx - 16},${headCy + 4} ${headCx - 10},${headCy + 2} Z`}
                fill={spec.hairShade}
                stroke="#0f1118"
                strokeWidth="1.1"
              />
            )}
            {spec.hairStyle === 'duckbutt' && (
              <path
                d={`M${headCx - 8},${headCy - 14} L${headCx - 21},${headCy - 16} L${headCx - 14},${headCy - 5} L${headCx - 22},${headCy + 2} L${headCx - 11},${headCy + 7} L${headCx - 15},${headCy + 15} L${headCx - 2},${headCy + 11} Z`}
                fill={`url(#sp_hair_${uid})`}
                stroke="#0a0a10"
                strokeWidth="1.15"
                strokeLinejoin="round"
              />
            )}

            {/* 3/4 Profile Anime Head & Jawline */}
            <path
              d={`M${headCx - 12},${headCy - 2} Q${headCx - 12},${headCy - 14} ${headCx + 1},${headCy - 14} Q${headCx + 13},${headCy - 13} ${headCx + 13},${headCy - 2} L${headCx + 15},${headCy + 4} L${headCx + 12},${headCy + 9} Q${headCx + 7},${headCy + 15} ${headCx - 3},${headCy + 14} Q${headCx - 11},${headCy + 11} ${headCx - 12},${headCy + 2} Z`}
              fill={`url(#sp_skin_${uid})`}
              stroke="#1f120b"
              strokeWidth="1.15"
              strokeLinejoin="round"
            />
            {/* Cheek Ear */}
            <path
              d={`M${headCx - 9},${headCy + 1} Q${headCx - 13},${headCy + 1} ${headCx - 12},${headCy + 6} Q${headCx - 10},${headCy + 9} ${headCx - 7},${headCy + 7}`}
              fill={spec.skinShade}
              stroke="#1f120b"
              strokeWidth="0.95"
            />

            {/* Kakashi / Zabuza Mask */}
            {(spec.mark === 'kakashi' || spec.mark === 'anbu') && (
              <path
                d={`M${headCx - 8},${headCy + 3} Q${headCx + 4},${headCy + 5} ${headCx + 13},${headCy + 2} L${headCx + 12},${headCy + 10} Q${headCx + 6},${headCy + 15} ${headCx - 4},${headCy + 14} L${headCx - 9},${headCy + 9} Z`}
                fill="#1b2432"
                stroke="#0b0e14"
                strokeWidth="0.95"
              />
            )}

            {/* Obito Swirl Mask */}
            {spec.mark === 'mask' && (
              <>
                <circle cx={headCx + 1} cy={headCy + 1} r="13" fill="#ea580c" stroke="#111" strokeWidth="1.2" />
                <path d={`M${headCx + 6},${headCy} A5,5 0 1,1 ${headCx - 4},${headCy}`} fill="none" stroke="#111" strokeWidth="1.2" />
              </>
            )}

            {/* Expressive 3/4 Anime Eye & Brow */}
            {spec.mark !== 'mask' && (
              <g>
                <path
                  d={`M${headCx + 3},${headCy + 0.5} Q${headCx + 7.5},${headCy - 2} ${headCx + 12},${headCy + 0.2} Q${headCx + 8},${headCy + 3.2} ${headCx + 3},${headCy + 0.5} Z`}
                  fill="#ffffff"
                />
                <path
                  d={`M${headCx + 2.5},${headCy} Q${headCx + 7.5},${headCy - 2.6} ${headCx + 12.2},${headCy}`}
                  fill="none"
                  stroke="#111"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <circle cx={headCx + 8} cy={headCy + 0.5} r="2.1" fill={spec.eyes} />
                <circle cx={headCx + 8.3} cy={headCy + 0.5} r="0.9" fill={spec.eyeStyle === 'byakugan' ? '#ede9fe' : '#111'} />
                <circle cx={headCx + 7.5} cy={headCy - 0.3} r="0.6" fill="#ffffff" />
                <path
                  d={`M${headCx + 2.5},${headCy - 3.6} L${headCx + 11.5},${headCy - 2.5}`}
                  stroke={spec.hair === '#e3e8ee' ? '#475569' : '#1a120d'}
                  strokeWidth={spec.mark === 'brows' ? '2.2' : '1.3'}
                  strokeLinecap="round"
                />
                {/* Mouth */}
                {spec.mark !== 'kakashi' && spec.mark !== 'anbu' && (
                  <path
                    d={`M${headCx + 6},${headCy + 9.5} Q${headCx + 9.5},${headCy + 10.2} ${headCx + 11.5},${headCy + 9.2}`}
                    fill="none"
                    stroke="#6b3e26"
                    strokeWidth="1.05"
                    strokeLinecap="round"
                  />
                )}
              </g>
            )}

            {/* Facial Markings (Whiskers, Diamond, Love, Tear Lines) */}
            {spec.mark === 'whiskers' && (
              <path
                d={`M${headCx + 1},${headCy + 5.5} L${headCx + 6},${headCy + 6} M${headCx + 1},${headCy + 8} L${headCx + 6},${headCy + 8.2}`}
                stroke="#7c523c"
                strokeWidth="1.05"
                strokeLinecap="round"
              />
            )}
            {spec.mark === 'diamond' && (
              <polygon points={`${headCx + 6},${headCy - 7} ${headCx + 8},${headCy - 4.5} ${headCx + 6},${headCy - 2} ${headCx + 4},${headCy - 4.5}`} fill="#6b21a8" />
            )}
            {spec.mark === 'itachi' && (
              <path d={`M${headCx + 7},${headCy + 3.5} L${headCx + 6},${headCy + 8}`} stroke="#4a2c23" strokeWidth="1" />
            )}

            {/* Village Headband */}
            {spec.band && (
              <g transform={spec.mark === 'kakashi' ? `rotate(-8 ${headCx} ${headCy - 4})` : undefined}>
                <path
                  d={`M${headCx - 12},${headCy - 6} Q${headCx + 1},${headCy - 9} ${headCx + 13},${headCy - 5.5} L${headCx + 13},${headCy - 1} Q${headCx + 1},${headCy - 3.5} ${headCx - 12},${headCy - 1} Z`}
                  fill={spec.band}
                  stroke="#0f172a"
                  strokeWidth="1"
                />
                <rect
                  x={headCx - 1}
                  y={headCy - 8}
                  width="12"
                  height="5.4"
                  rx="1.2"
                  fill="#cbd5e1"
                  stroke="#334155"
                  strokeWidth="0.9"
                />
                <path
                  d={`M${headCx + 3},${headCy - 5.2} Q${headCx + 5.5},${headCy - 7} ${headCx + 7.5},${headCy - 5.2} Q${headCx + 5.5},${headCy - 3.5} ${headCx + 3},${headCy - 5.2}`}
                  fill="none"
                  stroke="#1e293b"
                  strokeWidth="0.9"
                />
              </g>
            )}

            {/* Front Anime Hair Silhouette */}
            {(spec.hairStyle === 'spiky' || spec.hairStyle === 'wild') && (
              <path
                d={`M${headCx - 14},${headCy - 2} L${headCx - 18},${headCy - 12} L${headCx - 10},${headCy - 11} L${headCx - 7},${headCy - 21} L${headCx + 1},${headCy - 14} L${headCx + 9},${headCy - 21} L${headCx + 11},${headCy - 11} L${headCx + 17},${headCy - 12} L${headCx + 12},${headCy - 4} L${headCx + 7},${headCy - 8} L${headCx + 3},${headCy - 3} L${headCx - 3},${headCy - 9} L${headCx - 7},${headCy + 4} Z`}
                fill={`url(#sp_hair_${uid})`}
                stroke="#0f1118"
                strokeWidth="1.1"
                strokeLinejoin="round"
              />
            )}
            {spec.hairStyle === 'duckbutt' && (
              <path
                d={`M${headCx - 12},${headCy - 4} L${headCx - 15},${headCy - 14} L${headCx - 5},${headCy - 13} L${headCx + 2},${headCy - 20} L${headCx + 10},${headCy - 15} L${headCx + 15},${headCy - 9} L${headCx + 12},${headCy + 2} L${headCx + 8},${headCy - 5} L${headCx + 4},${headCy + 3} L${headCx - 1},${headCy - 6} L${headCx - 7},${headCy + 5} Z`}
                fill={`url(#sp_hair_${uid})`}
                stroke="#0a0a10"
                strokeWidth="1.1"
                strokeLinejoin="round"
              />
            )}
            {spec.hairStyle === 'kakashi' && (
              <path
                d={`M${headCx - 13},${headCy - 3} L${headCx - 20},${headCy - 14} L${headCx - 10},${headCy - 13} L${headCx - 7},${headCy - 25} L${headCx + 2},${headCy - 16} L${headCx + 11},${headCy - 22} L${headCx + 14},${headCy - 10} L${headCx + 6},${headCy - 7} L${headCx - 4},${headCy - 6} Z`}
                fill={`url(#sp_hair_${uid})`}
                stroke="#334155"
                strokeWidth="1.1"
                strokeLinejoin="round"
              />
            )}
            {(spec.hairStyle === 'bob' || spec.hairStyle === 'pigtails' || spec.hairStyle === 'tails4') && (
              <path
                d={`M${headCx - 14},${headCy + 11} Q${headCx - 16},${headCy - 14} ${headCx + 1},${headCy - 14} Q${headCx + 14},${headCy - 13} ${headCx + 14},${headCy - 4} L${headCx + 9},${headCy - 7} L${headCx + 5},${headCy - 2} L${headCx},${headCy - 7} L${headCx - 6},${headCy + 9} Z`}
                fill={`url(#sp_hair_${uid})`}
                stroke="#11131a"
                strokeWidth="1.1"
                strokeLinejoin="round"
              />
            )}
            {(spec.hairStyle === 'long' || spec.hairStyle === 'ponytail') && (
              <path
                d={`M${headCx - 13},${headCy + 2} Q${headCx - 13},${headCy - 15} ${headCx + 1},${headCy - 14} Q${headCx + 14},${headCy - 13} ${headCx + 14},${headCy - 3} L${headCx + 9},${headCy - 7} L${headCx + 4},${headCy} L${headCx - 2},${headCy - 7} L${headCx - 8},${headCy + 7} Z`}
                fill={`url(#sp_hair_${uid})`}
                stroke="#0f1118"
                strokeWidth="1.1"
                strokeLinejoin="round"
              />
            )}
            {spec.hairStyle === 'bowl' && (
              <path
                d={`M${headCx - 13},${headCy - 2} Q${headCx - 12},${headCy - 15} ${headCx + 1},${headCy - 15} Q${headCx + 14},${headCy - 14} ${headCx + 14},${headCy - 4} L${headCx - 13},${headCy - 3} Z`}
                fill={`url(#sp_hair_${uid})`}
                stroke="#090a0f"
                strokeWidth="1.1"
              />
            )}
            {spec.hairStyle === 'hood' && (
              <path
                d={`M${headCx - 14},${headCy + 11} Q${headCx - 15},${headCy - 15} ${headCx + 1},${headCy - 15} Q${headCx + 14},${headCy - 14} ${headCx + 13},${headCy - 3} L${headCx + 3},${headCy - 6} L${headCx - 6},${headCy + 10} Z`}
                fill="#18181f"
                stroke="#09090b"
                strokeWidth="1.1"
              />
            )}
          </g>

          {/* Front Arm + Hero Weapon / Jutsu */}
          {isRun ? (
            <g>
              <path
                d={
                  isSakuraCore
                    ? 'M66,51 L48,59 L34,56 L36,61 L50,64 L68,56 Z'
                    : isKakashiCore
                      ? 'M68,50 L80,58 L90,54 L91,59 L79,63 L66,56 Z'
                      : isSasukeCore
                        ? 'M67,50 L50,59 L38,57 L40,62 L52,65 L69,56 Z'
                        : 'M69,50 L83,59 L94,54 L95,59 L82,65 L67,56 Z'
                }
                fill={sleeveColor}
                stroke="#11131a"
                strokeWidth="1.1"
                strokeLinejoin="round"
              />
              {/* Front Hand */}
              <path
                d={
                  isSakuraCore
                    ? 'M34,56 L27,58 L29,62 L36,61 Z'
                    : isKakashiCore
                      ? 'M90,54 L96,55 L95,60 L90,59 Z'
                      : isSasukeCore
                        ? 'M38,57 L32,59 L34,63 L40,62 Z'
                        : 'M94,54 L100,55 L99,60 L94,59 Z'
                }
                fill={isSakuraCore || isKakashiCore ? '#1e1b24' : spec.skin}
                stroke="#11131a"
                strokeWidth="0.9"
              />
            </g>
          ) : (
            <g>
              <path
                d="M66,50 L81,58 L89,52 L92,56 L81,64 L64,56 Z"
                fill={sleeveColor}
                stroke="#11131a"
                strokeWidth="1.1"
                strokeLinejoin="round"
              />
              <path
                d="M89,52 L95,52 L95,57 L90,57 Z"
                fill={isSakuraCore || isKakashiCore ? '#1e1b24' : spec.skin}
                stroke="#11131a"
                strokeWidth="0.9"
              />

              {/* Battle Weapons & Jutsu FX */}
              {isGunbai && (
                <g>
                  <line x1="92" y1="56" x2="105" y2="38" stroke="#78350f" strokeWidth="2.2" strokeLinecap="round" />
                  <path d="M98,42 Q94,27 106,22 Q115,28 107,43 Z" fill="#d6c5a9" stroke="#451a03" strokeWidth="1.2" />
                  <circle cx="104" cy="32" r="2.2" fill="#dc2626" />
                </g>
              )}
              {hasKatana && !isGunbai && (
                <g>
                  <path d="M93,53 L113,34 L115,36 L95,55 Z" fill="#e2e8f0" stroke="#1e293b" strokeWidth="1" />
                  {isLightning && (
                    <path d="M95,50 L102,42 L99,40 L108,33" fill="none" stroke={id === 'sasuke_rinne' ? '#c084fc' : '#38bdf8'} strokeWidth="1.6" strokeLinecap="round" />
                  )}
                </g>
              )}
              {isWindShuriken && (
                <g>
                  <ellipse cx="98" cy="49" rx="10" ry="4" fill="#bae6fd" fillOpacity="0.65" stroke="#e0f2fe" strokeWidth="0.9" transform="rotate(-20 98 49)" />
                  <ellipse cx="98" cy="49" rx="4" ry="10" fill="#bae6fd" fillOpacity="0.65" stroke="#e0f2fe" strokeWidth="0.9" transform="rotate(-20 98 49)" />
                  <circle cx="98" cy="49" r="3.4" fill="#ffffff" />
                </g>
              )}
              {id === 'minato' && (
                <path d="M93,53 L108,41 L110,43 L95,55 Z" fill="#e2e8f0" stroke="#334155" strokeWidth="1" />
              )}
              {isHealGlow && (
                <circle cx="95" cy="54" r="6" fill="#4ade80" fillOpacity="0.45" />
              )}
            </g>
          )}
        </g>
      </svg>
    </div>
  );
};

export const ShinobiModelHero: React.FC<{
  id: string;
  height?: number;
  className?: string;
}> = ({ id, height = 172, className = '' }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const spec = PORTRAIT_MAP[id] || PORTRAIT_MAP.naruto;
  const modelSrc = HERO_MODEL_IMAGES[id];
  const width = Math.round(height * 0.88);

  return (
    <div
      style={{ width, height }}
      className={`relative inline-flex items-center justify-center select-none ${className}`}
    >
      {/* Swirling Shinobi Seal / Chakra Ring Backdrop */}
      <svg
        viewBox="0 0 120 120"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-55"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`mh_glow_${id}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={spec.aura} stopOpacity="0.45" />
            <stop offset="70%" stopColor={spec.aura} stopOpacity="0.12" />
            <stop offset="100%" stopColor={spec.aura} stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="60" cy="60" r="56" fill={`url(#mh_glow_${id})`} />
        <circle cx="60" cy="60" r="46" fill="none" stroke={spec.aura} strokeOpacity="0.4" strokeWidth="1.2" strokeDasharray="5 4" />
        <circle cx="60" cy="60" r="34" fill="none" stroke="#f7c948" strokeOpacity="0.32" strokeWidth="1" />
        <path d="M60,12 L64,19 L56,19 Z M60,108 L64,101 L56,101 Z M12,60 L19,56 L19,64 Z M108,60 L101,56 L101,64 Z" fill="#f7c948" fillOpacity="0.4" />
      </svg>

      {SPRITE_MODEL_IMAGES[id] ? (
        <div className="relative z-10 flex items-center justify-center">
          <ShinobiSprite id={id} facing="right" height={Math.round(height * 0.92)} ready />
        </div>
      ) : modelSrc && !imgFailed ? (
        <img
          src={modelSrc}
          alt={id}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          style={{
            width,
            height,
            WebkitMaskImage: 'radial-gradient(ellipse 72% 76% at 50% 48%, #000 58%, transparent 99%)',
            maskImage: 'radial-gradient(ellipse 72% 76% at 50% 48%, #000 58%, transparent 99%)',
          }}
          className="relative z-10 object-cover object-top drop-shadow-[0_6px_14px_rgba(0,0,0,0.95)] rounded-xl"
        />
      ) : (
        <div className="relative z-10 flex items-center justify-center">
          <ShinobiSprite id={id} facing="right" height={Math.round(height * 0.86)} ready />
        </div>
      )}
    </div>
  );
};

export const TitleEmblemSvg: React.FC = () => (
  <svg viewBox="0 0 340 88" className="w-72 sm:w-80 mx-auto drop-shadow-[0_8px_18px_rgba(0,0,0,0.95)]" aria-label="Shinobi Dawn">
    <defs>
      <linearGradient id="goldTitle" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#fff8d6" />
        <stop offset="48%" stopColor="#f7c948" />
        <stop offset="100%" stopColor="#c45a00" />
      </linearGradient>
      <linearGradient id="bannerBg" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#120808" stopOpacity="0.15" />
        <stop offset="22%" stopColor="#1d0b0a" stopOpacity="0.88" />
        <stop offset="78%" stopColor="#1d0b0a" stopOpacity="0.88" />
        <stop offset="100%" stopColor="#120808" stopOpacity="0.15" />
      </linearGradient>
    </defs>
    <rect x="14" y="10" width="312" height="66" rx="12" fill="url(#bannerBg)" stroke="#f7c948" strokeOpacity="0.55" strokeWidth="1.2" />
    <path d="M28 18 L312 18 M28 68 L312 68" stroke="#f7c948" strokeOpacity="0.45" strokeWidth="1" />
    <text
      x="170"
      y="45"
      textAnchor="middle"
      fill="#1b0704"
      stroke="#1b0704"
      strokeWidth="4"
      fontSize="29"
      fontWeight="900"
      fontFamily="Cinzel, Georgia, serif"
      letterSpacing="2.8"
    >
      SHINOBI DAWN
    </text>
    <text
      x="170"
      y="45"
      textAnchor="middle"
      fill="url(#goldTitle)"
      fontSize="29"
      fontWeight="900"
      fontFamily="Cinzel, Georgia, serif"
      letterSpacing="2.8"
    >
      SHINOBI DAWN
    </text>
    <text
      x="170"
      y="63"
      textAnchor="middle"
      fill="#ffe8a3"
      fontSize="10"
      fontWeight="800"
      letterSpacing="2.4"
    >
      CHRONICLES OF KONOHA
    </text>
  </svg>
);
