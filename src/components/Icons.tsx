import type { ReactNode, SVGProps } from 'react';

type IconProps = Omit<SVGProps<SVGSVGElement>, 'children'> & { size?: number };

function make(children: ReactNode, filled = false) {
  return function Icon({ size = 20, ...rest }: IconProps) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill={filled ? 'currentColor' : 'none'}
        stroke={filled ? 'none' : 'currentColor'}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
        {...rest}
      >
        {children}
      </svg>
    );
  };
}

export const MenuIcon = make(<path d="M4 8h16M4 16h16" />);
export const CloseIcon = make(<path d="M6 6l12 12M18 6L6 18" />);
export const SoundIcon = make(
  <>
    <path d="M4 10v4h3l5 4V6L7 10H4z" />
    <path d="M16 9.5a4 4 0 010 5M18.5 7a7.5 7.5 0 010 10" />
  </>,
);
export const MuteIcon = make(
  <>
    <path d="M4 10v4h3l5 4V6L7 10H4z" />
    <path d="M16 9.5l5 5M21 9.5l-5 5" />
  </>,
);
export const BreezeIcon = make(<path d="M3 9h10a3 3 0 10-3-3M3 14h14a3 3 0 11-3 3M3 19h6" />);
export const GlobeIcon = make(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
  </>,
);
export const InfoIcon = make(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5M12 8h.01" />
  </>,
);
export const ArrowIcon = make(<path d="M5 12h14M13 6l6 6-6 6" />);
export const PlayIcon = make(<path d="M7 4.5v15l12-7.5-12-7.5z" />, true);
export const PauseIcon = make(
  <>
    <rect x="6" y="5" width="4" height="14" rx="1" />
    <rect x="14" y="5" width="4" height="14" rx="1" />
  </>,
  true,
);
export const PrevIcon = make(
  <>
    <path d="M6 5v14" />
    <path d="M18 6l-8 6 8 6V6z" fill="currentColor" stroke="none" />
  </>,
);
export const NextIcon = make(
  <>
    <path d="M18 5v14" />
    <path d="M6 6l8 6-8 6V6z" fill="currentColor" stroke="none" />
  </>,
);
export const RestartIcon = make(<path d="M4 12a8 8 0 108-8H8M8 1l-4 3 4 3" />);
export const DownloadIcon = make(<path d="M12 4v11M7 11l5 5 5-5M5 20h14" />);
export const CheckIcon = make(<path d="M5 12.5l4.5 4.5L19 7.5" />);
export const MusicIcon = make(
  <>
    <path d="M9 18V6l10-2v12" />
    <circle cx="6.5" cy="18" r="2.5" />
    <circle cx="16.5" cy="16" r="2.5" />
  </>,
);
export const ExternalIcon = make(<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5" />);
export const SparkIcon = make(<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z" />);
export const BouquetIcon = make(
  <>
    <circle cx="12" cy="8" r="3.2" />
    <circle cx="7.5" cy="10.5" r="2.4" />
    <circle cx="16.5" cy="10.5" r="2.4" />
    <path d="M12 12l-3 8h6l-3-8z" />
  </>,
);
export const CodeIcon = make(<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />);
export const MailIcon = make(
  <>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3.5 6.5L12 13l8.5-6.5" />
  </>,
);
export const PlusIcon = make(<path d="M12 5v14M5 12h14" />);
export const MinusIcon = make(<path d="M5 12h14" />);
export const DiceIcon = make(
  <>
    <rect x="4" y="4" width="16" height="16" rx="3" />
    <path d="M8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01" strokeWidth={2.4} />
  </>,
);
export const RoseIcon = make(
  <>
    <circle cx="12" cy="10" r="6" />
    <path d="M9 10a3 3 0 106 0M12 16v5M12 19c2-2 4-2 5-1" />
  </>,
);
export const SpotifyIcon = make(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M7 9.5c3.5-1 7.5-.7 10.5 1M7.5 12.5c3-.8 6-.5 8.5 1M8 15.3c2.4-.6 4.7-.4 6.7.7" />
  </>,
);
export const HeadphonesIcon = make(
  <>
    <path d="M4 13a8 8 0 0116 0" />
    <rect x="3" y="13" width="3.5" height="6" rx="1.5" />
    <rect x="17.5" y="13" width="3.5" height="6" rx="1.5" />
  </>,
);
