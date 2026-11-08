import { memo, useId } from 'react';
import type { CSSProperties, Ref } from 'react';
import type { RoseTint } from '../types';
import { PETALS, SEPAL_ANGLES, SEPAL_PATH, ringStops } from '../graphics/roseGeometry';

interface RoseProps {
  /** 0 = closed bud, 1 = fully open. Prefer updating `--b` on the root via `ref` for animation. */
  bloom?: number;
  tint?: RoseTint;
  size?: number | string;
  className?: string;
  style?: CSSProperties;
  sepals?: boolean;
  ref?: Ref<HTMLDivElement>;
}

/**
 * The rose is driven entirely by a CSS custom property (`--b`), so scenes can
 * animate it every frame without re-rendering React.
 */
export const Rose = memo(function Rose({
  bloom = 1,
  tint = 'crimson',
  size = '100%',
  className = '',
  style,
  sepals = true,
  ref,
}: RoseProps) {
  const uid = useId().replace(/:/g, '');
  const rings = [0, 1, 2, 3, 4, 5];
  return (
    <div
      ref={ref}
      className={`rose ${className}`}
      style={{ '--b': bloom, width: size, height: size, ...style } as CSSProperties}
      aria-hidden="true"
    >
      <svg viewBox="-150 -150 300 300" focusable="false">
        <defs>
          {rings.map((r) => {
            const [c0, c1, c2] = ringStops(tint, r);
            return (
              <linearGradient key={r} id={`${uid}-g${r}`} x1="0" y1="1" x2="0" y2="0">
                <stop offset="0" stopColor={c0} />
                <stop offset="0.55" stopColor={c1} />
                <stop offset="1" stopColor={c2} />
              </linearGradient>
            );
          })}
          <linearGradient id={`${uid}-sepal`} x1="0" y1="0" x2="0" y2="-1">
            <stop offset="0" stopColor="#102416" />
            <stop offset="1" stopColor="#2d5a36" />
          </linearGradient>
          <radialGradient id={`${uid}-shadow`}>
            <stop offset="0" stopColor="#000" stopOpacity="0.55" />
            <stop offset="1" stopColor="#000" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle className="rose-shadow" cx="0" cy="6" r="118" fill={`url(#${uid}-shadow)`} />
        {sepals &&
          SEPAL_ANGLES.map((a) => (
            <path
              key={a}
              className="sepal"
              d={SEPAL_PATH}
              fill={`url(#${uid}-sepal)`}
              style={{ '--a': a } as CSSProperties}
            />
          ))}
        {PETALS.map((p, i) => (
          <path
            key={i}
            className="petal"
            d={p.path}
            fill={`url(#${uid}-g${p.ring})`}
            style={
              {
                '--a': p.a,
                '--ra': p.ra,
                '--d': p.d,
                '--s0': p.s0,
                '--dl': p.delay,
              } as CSSProperties
            }
          />
        ))}
      </svg>
    </div>
  );
});
