export interface PosterData {
  brand: string;
  title: string;
  date: string;
  footer: string;
  entries: { label: string; text: string }[];
}

const isArabic = (s: string) => /[\u0600-\u06FF]/.test(s);

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > maxW && cur) {
      lines.push(cur);
      cur = w;
    } else cur = test;
  }
  if (cur) lines.push(cur);
  return lines;
}

/** "The Next Pages" poster. Everything on it comes from what the user typed; nothing is invented. */
export function drawPagesPoster(ctx: CanvasRenderingContext2D, d: PosterData, width: number): void {
  const k = width / 1080;
  ctx.save();
  ctx.scale(k, k);
  const bg = ctx.createRadialGradient(540, 420, 60, 540, 640, 1000);
  bg.addColorStop(0, '#2b0f18');
  bg.addColorStop(1, '#0b0507');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.strokeStyle = '#dcc496';
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 2;
  ctx.strokeRect(40, 40, 1000, 1270);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  const ls = (v: string) => {
    if ('letterSpacing' in ctx) (ctx as unknown as { letterSpacing: string }).letterSpacing = v;
  };

  // brand
  const brandAr = isArabic(d.brand);
  ctx.direction = brandAr ? 'rtl' : 'ltr';
  ctx.fillStyle = '#dcc496';
  ctx.font = brandAr ? '700 44px "Aref Ruqaa", serif' : '500 24px Jost, sans-serif';
  ls(brandAr ? '0px' : '9px');
  ctx.fillText(d.brand, 540, 108);
  ls('0px');

  // the date, large
  ctx.direction = 'ltr';
  ctx.fillStyle = '#f4e9df';
  ctx.font = 'italic 500 210px "Cormorant Garamond", serif';
  ctx.fillText(d.date, 540, 340);

  // title
  const titleAr = isArabic(d.title);
  ctx.direction = titleAr ? 'rtl' : 'ltr';
  ctx.fillStyle = '#dcc496';
  ctx.font = titleAr ? '700 70px "Aref Ruqaa", serif' : 'italic 500 62px "Cormorant Garamond", serif';
  ctx.fillText(d.title, 540, 490);

  // entries
  let y = 610;
  for (const e of d.entries) {
    const ar = isArabic(e.text);
    ctx.direction = ar ? 'rtl' : 'ltr';
    ctx.font = ar ? '600 46px "Cairo Variable", sans-serif' : 'italic 500 52px "Cormorant Garamond", serif';
    const lines = wrap(ctx, e.text, 800).slice(0, 2);
    const block = 38 + lines.length * 64 + 26;
    if (y + block > 1170) break;
    ctx.fillStyle = '#dcc496';
    const labelAr = isArabic(e.label);
    ctx.direction = labelAr ? 'rtl' : 'ltr';
    ctx.font = labelAr ? '600 28px "Cairo Variable", sans-serif' : '500 22px Jost, sans-serif';
    ls(labelAr ? '0px' : '7px');
    ctx.fillText(labelAr ? e.label : e.label.toUpperCase(), 540, y, 880);
    ls('0px');
    ctx.fillStyle = '#f4e9df';
    ctx.direction = ar ? 'rtl' : 'ltr';
    ctx.font = ar ? '600 46px "Cairo Variable", sans-serif' : 'italic 500 52px "Cormorant Garamond", serif';
    lines.forEach((l, i) => ctx.fillText(l, 540, y + 62 + i * 64, 880));
    y += block;
    ctx.strokeStyle = 'rgba(220,196,150,0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(380, y - 14);
    ctx.lineTo(700, y - 14);
    ctx.stroke();
  }

  // footer
  const fAr = isArabic(d.footer);
  ctx.direction = fAr ? 'rtl' : 'ltr';
  ctx.fillStyle = '#b99a68';
  ctx.font = fAr ? '700 44px "Aref Ruqaa", serif' : 'italic 500 40px "Cormorant Garamond", serif';
  ctx.fillText(d.footer, 540, 1258, 900);
  ctx.restore();
}
