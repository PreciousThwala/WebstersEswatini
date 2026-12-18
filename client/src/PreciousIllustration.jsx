import React, { useId } from 'react';

const iconLabel = {
  offline: 'Disconnected Wi-Fi',
  server: 'Server warning',
  maintenance: 'Maintenance',
  critical: 'Critical error',
  warning: 'Warning',
  information: 'Information',
};

function StatusIcon({ type }) {
  if (type === 'offline') {
    return <g className="precious-status-icon" fill="none" stroke="#174936" strokeLinecap="round" strokeWidth="4">
      <path d="M177 66c12-12 30-12 42 0M183 74c8-8 20-8 28 0M190 82c4-4 10-4 14 0" />
      <path d="m187 55 23 31m0-31-23 31" stroke="#b94b32" />
    </g>;
  }
  if (type === 'server') {
    return <g className="precious-status-icon">
      <rect x="177" y="46" width="40" height="19" rx="4" fill="#e1ebdf" stroke="#174936" strokeWidth="2" />
      <rect x="177" y="70" width="40" height="19" rx="4" fill="#e1ebdf" stroke="#174936" strokeWidth="2" />
      <circle cx="184" cy="55" r="2" fill="#d95f36" /><circle cx="184" cy="79" r="2" fill="#d95f36" />
      <path d="M198 51v8m0 12v8" stroke="#174936" strokeWidth="2" strokeLinecap="round" />
      <path d="m216 38 18 31h-36z" fill="#f3d982" stroke="#a95931" strokeWidth="2" />
      <path d="M216 48v9m0 5v.5" stroke="#713b27" strokeWidth="3" strokeLinecap="round" />
    </g>;
  }
  if (type === 'maintenance') {
    return <g className="precious-status-icon">
      <path d="M179 74a19 19 0 0 1 38 0v5h-38z" fill="#e9c66d" stroke="#8d632f" strokeWidth="2" />
      <rect x="174" y="78" width="48" height="8" rx="3" fill="#d5aa4c" stroke="#8d632f" strokeWidth="2" />
      <path d="M198 49v14m-7-7h14" stroke="#fff9e8" strokeWidth="3" strokeLinecap="round" />
      <path d="m226 51 3 3m-3 3 3-3" stroke="#d95f36" strokeWidth="2" strokeLinecap="round" />
    </g>;
  }
  if (type === 'critical' || type === 'warning') {
    return <g className="precious-status-icon">
      <path d="m198 42 28 48h-56z" fill={type === 'critical' ? '#d95f36' : '#f3d982'} stroke={type === 'critical' ? '#963b28' : '#9a722d'} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M198 57v15m0 7v.5" stroke={type === 'critical' ? '#fff' : '#553a20'} strokeWidth="4" strokeLinecap="round" />
    </g>;
  }
  return <g className="precious-status-icon">
    <circle cx="198" cy="66" r="25" fill="#dce8e7" stroke="#39766d" strokeWidth="2.5" />
    <path d="M198 62v17m0-25v.5" stroke="#174936" strokeWidth="4" strokeLinecap="round" />
  </g>;
}

export default function PreciousIllustration({ pose, icon }) {
  const instanceId = useId().replace(/:/g, '');
  const haloId = `${instanceId}-halo`;
  const skinId = `${instanceId}-skin`;
  const shirtId = `${instanceId}-shirt`;
  const shadowId = `${instanceId}-shadow`;
  return (
    <svg className={`precious-illustration precious-pose-${pose}`} viewBox="0 0 250 210" role="img" aria-label={`Precious with ${iconLabel[icon] || 'a status icon'}`} focusable="false">
      <defs>
        <radialGradient id={haloId} cx="48%" cy="42%" r="65%">
          <stop offset="0" stopColor="#fffdf5" />
          <stop offset="1" stopColor="#e9e3d2" />
        </radialGradient>
        <linearGradient id={skinId} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#9b5b3e" />
          <stop offset=".55" stopColor="#75422f" />
          <stop offset="1" stopColor="#5b3529" />
        </linearGradient>
        <linearGradient id={shirtId} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#267455" />
          <stop offset="1" stopColor="#12372a" />
        </linearGradient>
        <filter id={shadowId} x="-30%" y="-30%" width="160%" height="170%">
          <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#25382b" floodOpacity=".16" />
        </filter>
      </defs>
      <circle cx="112" cy="106" r="92" fill={`url(#${haloId})`} />
      <ellipse cx="112" cy="196" rx="71" ry="8" fill="#c8c0ab" opacity=".55" />
      <g filter={`url(#${shadowId})`}>
        <path d="M39 194c4-34 25-51 73-51s69 17 73 51z" fill={`url(#${shirtId})`} />
        <path d="m91 144 21 18 22-18-10-9h-23z" fill="#fff4dd" />
        <path d="m107 159 5 5 6-5 5 35h-21z" fill="#171c19" />
        <path d="M96 130h32v22l-16 12-16-12z" fill={`url(#${skinId})`} />
        <ellipse cx="111" cy="83" rx="40" ry="47" fill={`url(#${skinId})`} />
        <circle cx="71" cy="88" r="8" fill="#75422f" /><circle cx="151" cy="88" r="8" fill="#75422f" />
        <g fill="#211c19">
          <circle cx="78" cy="48" r="15" /><circle cx="90" cy="36" r="16" /><circle cx="107" cy="31" r="16" />
          <circle cx="125" cy="34" r="16" /><circle cx="141" cy="44" r="15" /><circle cx="151" cy="58" r="14" />
          <circle cx="70" cy="63" r="14" /><circle cx="84" cy="57" r="13" /><circle cx="98" cy="49" r="14" />
          <circle cx="116" cy="47" r="14" /><circle cx="134" cy="52" r="14" /><circle cx="148" cy="69" r="13" />
        </g>
        <path d="M88 79q8-7 16 0M119 79q8-7 16 0" fill="none" stroke="#35251e" strokeWidth="3" strokeLinecap="round" />
        <ellipse cx="97" cy="87" rx="3.2" ry="4" fill="#201b19" /><ellipse cx="128" cy="87" rx="3.2" ry="4" fill="#201b19" />
        <path d="M111 88q-5 12 1 13" fill="none" stroke="#593729" strokeWidth="2" strokeLinecap="round" />
        <path className="precious-mouth" d={pose === 'serious' ? 'M101 112q11-3 22 0' : pose === 'concerned' ? 'M101 112q11-8 22 0' : 'M100 108q12 12 24 0'} fill="none" stroke="#45251f" strokeWidth="2.5" strokeLinecap="round" />
        <ellipse cx="89" cy="100" rx="7" ry="3" fill="#c47b62" opacity=".48" />
        <ellipse cx="135" cy="100" rx="7" ry="3" fill="#c47b62" opacity=".48" />
        <path d="M145 152q18 5 24 21l-10 7q-10-12-24-14" fill={`url(#${shirtId})`} />
        <rect x="128" y="165" width="25" height="12" rx="2" fill="#f1d795" stroke="#af8745" strokeWidth="1" />
        <text x="140.5" y="173.5" textAnchor="middle" fontFamily="Arial,sans-serif" fontSize="5.5" fontWeight="700" fill="#174936">WEBSTERS</text>
      </g>
      <circle cx="198" cy="66" r="35" fill="#fffdf6" stroke="#d8d1c1" strokeWidth="2" />
      <StatusIcon type={icon} />
    </svg>
  );
}
