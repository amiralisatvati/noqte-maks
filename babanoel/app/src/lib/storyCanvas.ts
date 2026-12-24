import {
  ASSETS,
  RARITY_STYLES,
  toPersianDigits,
  type GiftCardData,
  type NaughtyNiceResult,
} from '../data/santaContent';

function wrapRtlText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string,
  alpha = 1
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const rad = i % 2 === 0 ? r : r * 0.36;
    const a = (i * Math.PI) / 4;
    const px = cx + Math.cos(a) * rad;
    const py = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

export async function generateStoryPng(params: {
  card: GiftCardData;
  naughtyNice: NaughtyNiceResult;
  userName: string;
  vipUnlocked: boolean;
}): Promise<string> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const { card, naughtyNice, userName, vipUnlocked } = params;
  const rStyle = RARITY_STYLES[card.rarity];
  const displayName = userName.trim() || 'دوست ویژه بابانوئل';

  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  // 1. Deep Midnight Sky + Celestial Tarot Card Background Artwork
  const bgImg = await loadImage(ASSETS.storyCardBg);
  if (bgImg) {
    ctx.drawImage(bgImg, 0, 0, W, H);
    const veil = ctx.createLinearGradient(0, 0, 0, H);
    veil.addColorStop(0, 'rgba(6, 11, 25, 0.25)');
    veil.addColorStop(0.5, 'rgba(6, 11, 25, 0.48)');
    veil.addColorStop(1, 'rgba(4, 8, 17, 0.72)');
    ctx.fillStyle = veil;
    ctx.fillRect(0, 0, W, H);
  } else {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
    skyGrad.addColorStop(0, '#071225');
    skyGrad.addColorStop(0.45, '#060B19');
    skyGrad.addColorStop(1, '#040811');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, H);
  }

  // Soft Rarity Aura
  const aura = ctx.createRadialGradient(W / 2, 720, 40, W / 2, 720, 560);
  aura.addColorStop(0, vipUnlocked ? 'rgba(255,183,3,0.34)' : rStyle.glow);
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 120, W, 1200);

  // Inner subtle rounded glass container for crystal-clear typography
  const padX = 82;
  const cardTop = 180;
  const cardW = W - padX * 2;
  const cardH = 1560;
  const drawRound = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  };
  drawRound(padX, cardTop, cardW, cardH, 48);
  ctx.fillStyle = 'rgba(6, 12, 24, 0.42)';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = rStyle.accentHex;
  ctx.stroke();

  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Brand Header
  ctx.font = '700 36px "Vazirmatn", sans-serif';
  ctx.fillStyle = '#FFE082';
  ctx.fillText('جعبه جادویی بابانوئل · ۲۰۲۷', W / 2, 290);

  // Rarity label
  ctx.font = '800 34px "Vazirmatn", sans-serif';
  ctx.fillStyle = rStyle.badgeColor;
  const rarityText = vipUnlocked
    ? `نسخه ویژه VIP · ${rStyle.label}`
    : `درجه کارت · ${rStyle.label}`;
  ctx.fillText(rarityText, W / 2, 376);

  // Medallion Star
  drawStar(ctx, W / 2, 540, 68, rStyle.accentHex, 0.96);
  drawStar(ctx, W / 2, 540, 28, '#FFF8E1', 0.96);

  // Engraved Gold User Name
  ctx.font = '500 30px "Vazirmatn", sans-serif';
  ctx.fillStyle = 'rgba(226, 232, 240, 0.88)';
  ctx.fillText('حکاکی‌شده به نامِ', W / 2, 690);

  const nameGrad = ctx.createLinearGradient(250, 740, 830, 820);
  nameGrad.addColorStop(0, '#FFE8A3');
  nameGrad.addColorStop(0.5, '#FFB703');
  nameGrad.addColorStop(1, '#FFF4D1');
  ctx.font = '900 72px "Vazirmatn", sans-serif';
  ctx.fillStyle = nameGrad;
  ctx.fillText(displayName, W / 2, 770);

  // Card Title
  ctx.font = '800 44px "Vazirmatn", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  const titleLines = wrapRtlText(ctx, card.title, cardW - 140);
  let yCursor = 900;
  for (const line of titleLines) {
    ctx.fillText(line, W / 2, yCursor);
    yCursor += 64;
  }

  // Divider
  yCursor += 20;
  ctx.strokeStyle = 'rgba(255, 183, 3, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(220, yCursor);
  ctx.lineTo(W - 220, yCursor);
  ctx.stroke();
  yCursor += 64;

  // Prediction Heading
  ctx.font = '700 30px "Vazirmatn", sans-serif';
  ctx.fillStyle = '#FFD166';
  ctx.fillText('پیش‌بینی اختصاصی سال ۲۰۲۷', W / 2, yCursor);
  yCursor += 64;

  // Fortune lines
  ctx.font = '400 34px "Vazirmatn", sans-serif';
  ctx.fillStyle = '#F1F5F9';
  const fortuneLines = wrapRtlText(ctx, card.fortune, cardW - 150);
  for (const line of fortuneLines) {
    ctx.fillText(line, W / 2, yCursor);
    yCursor += 56;
  }

  // Naughty-or-Nice Stamp Box
  const stampY = 1410;
  drawRound(140, stampY, W - 280, 174, 30);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = 'rgba(255, 183, 3, 0.45)';
  ctx.stroke();

  ctx.font = '800 36px "Vazirmatn", sans-serif';
  ctx.fillStyle = '#34D399';
  ctx.fillText(
    `${toPersianDigits(naughtyNice.nicePercent)}٪ بچه خوب — ${toPersianDigits(naughtyNice.naughtyPercent)}٪ شیطنت`,
    W / 2,
    stampY + 56
  );

  ctx.font = '400 25px "Vazirmatn", sans-serif';
  ctx.fillStyle = '#E2E8F0';
  const reasonLines = wrapRtlText(ctx, naughtyNice.reason, W - 340).slice(0, 2);
  reasonLines.forEach((rl, idx) => {
    ctx.fillText(rl, W / 2, stampY + 112 + idx * 36);
  });

  // Footer
  ctx.font = '600 26px "Vazirmatn", sans-serif';
  ctx.fillStyle = '#FFE082';
  ctx.fillText(
    `ماه شانس: ${card.luckyMonth}  ·  نشانه: ${card.luckyItem}`,
    W / 2,
    1642
  );
  ctx.font = '500 24px "Vazirmatn", sans-serif';
  ctx.fillStyle = 'rgba(203, 213, 225, 0.85)';
  ctx.fillText(`سریال ${card.serialCode}  ·  جعبه جادویی بابانوئل`, W / 2, 1696);

  return canvas.toDataURL('image/png');
}

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export async function generateCosmosStoryPng(params: {
  displayDateFa: string;
  moonNameFa: string;
  illumination: number;
  ageDays: number;
  phase: number;
  moonPersonalityFa: string;
  zodiacNameFa: string;
  elementFa: string;
  planetFa: string;
  colorFa: string;
  traitFa: string;
  forecast2027Fa: string;
  nasaTitle: string;
  nasaImageUrl: string;
  userName: string;
}): Promise<string> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  // Deep cosmic sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#04081B');
  sky.addColorStop(0.45, '#0A1330');
  sky.addColorStop(1, '#030714');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Twinkling starfield
  for (let i = 0; i < 90; i++) {
    const sx = ((i * 197 + 53) % W);
    const sy = ((i * 349 + 91) % H);
    const sr = i % 7 === 0 ? 3.5 : i % 3 === 0 ? 2 : 1.2;
    drawStar(ctx, sx, sy, sr * 2.2, i % 5 === 0 ? '#FFE8A3' : '#BAE6FD', 0.25 + (i % 6) * 0.12);
  }

  // Optional NASA Space photo header (with safe CORS guard so export never throws)
  const nasaImg = await loadImage(params.nasaImageUrl);
  let headerLoaded = false;
  if (nasaImg) {
    try {
      ctx.save();
      drawRoundRect(ctx, 84, 150, W - 168, 420, 42);
      ctx.clip();
      const imgAspect = nasaImg.width / Math.max(1, nasaImg.height);
      const boxW = W - 168;
      const boxH = 420;
      const boxAspect = boxW / boxH;
      let dw = boxW;
      let dh = boxH;
      let dx = 84;
      let dy = 150;
      if (imgAspect > boxAspect) {
        dw = boxH * imgAspect;
        dx = 84 - (dw - boxW) / 2;
      } else {
        dh = boxW / imgAspect;
        dy = 150 - (dh - boxH) / 2;
      }
      ctx.drawImage(nasaImg, dx, dy, dw, dh);
      const fade = ctx.createLinearGradient(0, 320, 0, 570);
      fade.addColorStop(0, 'rgba(6,11,28,0)');
      fade.addColorStop(1, 'rgba(6,11,28,0.92)');
      ctx.fillStyle = fade;
      ctx.fillRect(84, 150, boxW, boxH);
      ctx.restore();
      headerLoaded = true;
    } catch {
      headerLoaded = false;
    }
  }

  // Glass border card
  drawRoundRect(ctx, 64, 120, W - 128, 1680, 52);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(129, 140, 248, 0.55)';
  ctx.stroke();

  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Header label
  ctx.font = '800 34px "Vazirmatn", sans-serif';
  ctx.fillStyle = '#FFE082';
  ctx.fillText('رصدخانه ناسا · ماه و طالع شب تولد', W / 2, headerLoaded ? 515 : 260);
  if (headerLoaded) {
    ctx.font = '500 22px "Vazirmatn", sans-serif';
    ctx.fillStyle = '#93C5FD';
    ctx.fillText(params.nasaTitle.slice(0, 58), W / 2, 548);
  }

  // Draw illuminated Moon disc mathematically
  const moonY = headerLoaded ? 740 : 540;
  const moonR = 112;
  const glow = ctx.createRadialGradient(W / 2, moonY, 50, W / 2, moonY, 210);
  glow.addColorStop(0, 'rgba(255, 233, 179, 0.45)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(W / 2, moonY, 210, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(W / 2, moonY, moonR, 0, Math.PI * 2);
  ctx.fillStyle = '#111C33';
  ctx.fill();
  ctx.clip();
  // Illuminated portion approximation matching illumination %
  const illumRatio = Math.max(0.05, Math.min(1, params.illumination / 100));
  const isWaxing = params.phase <= 0.5;
  const offset = (1 - illumRatio) * moonR * 1.9 * (isWaxing ? -1 : 1);
  const lit = ctx.createRadialGradient(W / 2 - 20, moonY - 25, 12, W / 2, moonY, moonR);
  lit.addColorStop(0, '#FFFDF4');
  lit.addColorStop(0.6, '#FFE8A3');
  lit.addColorStop(1, '#C9B38C');
  ctx.fillStyle = lit;
  ctx.beginPath();
  ctx.arc(W / 2, moonY, moonR, 0, Math.PI * 2);
  ctx.fill();
  if (params.illumination < 96) {
    ctx.fillStyle = '#0F1B33';
    ctx.beginPath();
    ctx.arc(W / 2 + offset, moonY, moonR * 0.98, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  const textStart = moonY + 170;
  ctx.font = '700 30px "Vazirmatn", sans-serif';
  ctx.fillStyle = '#7DD3FC';
  ctx.fillText(`شب تولد: ${params.displayDateFa}`, W / 2, textStart);

  ctx.font = '900 54px "Vazirmatn", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(`${params.moonNameFa}`, W / 2, textStart + 72);

  ctx.font = '600 30px "Vazirmatn", sans-serif';
  ctx.fillStyle = '#FFE082';
  ctx.fillText(
    `روشنایی ${toPersianDigits(params.illumination)}٪  ·  سن ماه ${toPersianDigits(params.ageDays)} روز`,
    W / 2,
    textStart + 134
  );

  // Moon personality
  ctx.font = '400 31px "Vazirmatn", sans-serif';
  ctx.fillStyle = '#E2E8F0';
  let yc = textStart + 210;
  for (const line of wrapRtlText(ctx, params.moonPersonalityFa, W - 210).slice(0, 3)) {
    ctx.fillText(line, W / 2, yc);
    yc += 50;
  }

  // Zodiac Panel
  const zTop = Math.max(yc + 42, 1280);
  drawRoundRect(ctx, 108, zTop, W - 216, 370, 36);
  ctx.fillStyle = 'rgba(139, 92, 246, 0.16)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(196, 181, 253, 0.45)';
  ctx.stroke();

  ctx.font = '900 40px "Vazirmatn", sans-serif';
  ctx.fillStyle = '#FFE082';
  ctx.fillText(`طالع فلکی: ${params.zodiacNameFa}`, W / 2, zTop + 62);

  ctx.font = '700 26px "Vazirmatn", sans-serif';
  ctx.fillStyle = '#C4B5FD';
  ctx.fillText(
    `عنصر: ${params.elementFa}  ·  سیاره: ${params.planetFa}  ·  رنگ شانس: ${params.colorFa}`,
    W / 2,
    zTop + 124
  );

  ctx.font = '400 29px "Vazirmatn", sans-serif';
  ctx.fillStyle = '#F8FAFC';
  let zy = zTop + 204;
  for (const line of wrapRtlText(ctx, params.forecast2027Fa, W - 280).slice(0, 3)) {
    ctx.fillText(line, W / 2, zy);
    zy += 46;
  }

  // Footer
  ctx.font = '700 28px "Vazirmatn", sans-serif';
  ctx.fillStyle = '#FFD166';
  const nameLine = params.userName.trim() ? `${params.userName.trim()}  ·  ` : '';
  ctx.fillText(`${nameLine}جعبه جادویی بابانوئل · ۲۰۲۷`, W / 2, 1732);

  try {
    return canvas.toDataURL('image/png');
  } catch {
    // Safety fallback if external image tainted canvas on strict browser policy
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#060B19';
    ctx.fillRect(0, 0, W, H);
    ctx.font = '800 40px "Vazirmatn", sans-serif';
    ctx.fillStyle = '#FFE082';
    ctx.fillText(`${params.moonNameFa} — ${params.zodiacNameFa}`, W / 2, H / 2);
    return canvas.toDataURL('image/png');
  }
}

export async function generateOracleStoryPng(params: {
  crystalLabel: string;
  powerWord: string;
  omenPoem: string;
  prophecy: string;
  luckyNumber: number;
  auraColor: string;
  seasonScores: { spring: number; summer: number; autumn: number; winter: number };
  wishText?: string;
  userName?: string;
}): Promise<string> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  // Arctic Aurora Ice Backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#041428');
  bg.addColorStop(0.45, '#07223B');
  bg.addColorStop(1, '#040B1A');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(W / 2, 560, 40, W / 2, 560, 560);
  glow.addColorStop(0, 'rgba(56, 189, 248, 0.35)');
  glow.addColorStop(0.55, 'rgba(52, 211, 153, 0.14)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, 1200);

  for (let i = 0; i < 65; i++) {
    drawStar(
      ctx,
      (i * 173 + 41) % W,
      (i * 293 + 67) % H,
      i % 5 === 0 ? 10 : 5,
      i % 3 === 0 ? '#BAE6FD' : '#A7F3D0',
      0.25 + (i % 5) * 0.12
    );
  }

  drawRoundRect(ctx, 72, 130, W - 144, 1660, 52);
  ctx.fillStyle = 'rgba(5, 18, 36, 0.56)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.65)';
  ctx.stroke();

  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = '800 34px "Vazirmatn", sans-serif';
  ctx.fillStyle = '#7DD3FC';
  ctx.fillText(`جعبه بلوری یخی · ${params.crystalLabel}`, W / 2, 260);

  drawStar(ctx, W / 2, 410, 62, '#38BDF8', 0.95);
  drawStar(ctx, W / 2, 410, 26, '#E0F2FE', 1);

  ctx.font = '600 32px "Vazirmatn", sans-serif';
  ctx.fillStyle = '#BAE6FD';
  ctx.fillText('کلمه قدرت سال ۲۰۲۷ تو', W / 2, 545);

  const wGrad = ctx.createLinearGradient(260, 600, 820, 700);
  wGrad.addColorStop(0, '#FFFFFF');
  wGrad.addColorStop(0.5, '#7DD3FC');
  wGrad.addColorStop(1, '#FFE082');
  ctx.font = '900 102px "Vazirmatn", sans-serif';
  ctx.fillStyle = wGrad;
  ctx.fillText(`«${params.powerWord}»`, W / 2, 650);

  // Poem
  ctx.font = '700 34px "Vazirmatn", sans-serif';
  ctx.fillStyle = '#FFE082';
  let py = 800;
  for (const line of wrapRtlText(ctx, params.omenPoem, W - 220)) {
    ctx.fillText(line, W / 2, py);
    py += 54;
  }

  // Prophecy box
  py += 26;
  drawRoundRect(ctx, 124, py, W - 248, 250, 32);
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = 'rgba(125,211,252,0.38)';
  ctx.stroke();

  ctx.font = '400 31px "Vazirmatn", sans-serif';
  ctx.fillStyle = '#F1F5F9';
  let fy = py + 62;
  for (const line of wrapRtlText(ctx, params.prophecy, W - 300).slice(0, 4)) {
    ctx.fillText(line, W / 2, fy);
    fy += 48;
  }

  // Lucky number & aura color
  const badgeY = py + 310;
  ctx.font = '800 32px "Vazirmatn", sans-serif';
  ctx.fillStyle = '#E0F2FE';
  ctx.fillText(
    `عدد شانس: ${toPersianDigits(params.luckyNumber)}   ·   رنگ هاله: ${params.auraColor}`,
    W / 2,
    badgeY
  );

  // 4-season bars
  const barY = badgeY + 76;
  const seasons = [
    { label: 'بهار', val: params.seasonScores.spring },
    { label: 'تابستان', val: params.seasonScores.summer },
    { label: 'پاییز', val: params.seasonScores.autumn },
    { label: 'زمستان', val: params.seasonScores.winter },
  ];
  const slotW = 190;
  const startX = W / 2 - slotW * 2 + 20;
  seasons.forEach((s, idx) => {
    const bx = startX + idx * slotW;
    drawRoundRect(ctx, bx, barY, 150, 18, 9);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fill();
    drawRoundRect(ctx, bx, barY, Math.round((150 * s.val) / 100), 18, 9);
    ctx.fillStyle = '#38BDF8';
    ctx.fill();
    ctx.font = '700 24px "Vazirmatn", sans-serif';
    ctx.fillStyle = '#CBD5E1';
    ctx.fillText(`${s.label} ${toPersianDigits(s.val)}٪`, bx + 75, barY + 50);
  });

  // Sealed wish ribbon (if provided)
  if (params.wishText && params.wishText.trim()) {
    const wy = barY + 115;
    drawRoundRect(ctx, 130, wy, W - 260, 160, 30);
    ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.55)';
    ctx.stroke();

    ctx.font = '700 25px "Vazirmatn", sans-serif';
    ctx.fillStyle = '#6EE7B7';
    ctx.fillText('آرزوی مهروموم‌شده در گوی برفی', W / 2, wy + 46);

    ctx.font = '800 32px "Vazirmatn", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(`«${params.wishText.trim().slice(0, 42)}»`, W / 2, wy + 104);
  }

  // Footer
  ctx.font = '700 28px "Vazirmatn", sans-serif';
  ctx.fillStyle = '#FFE082';
  const nameLine = params.userName?.trim() ? `${params.userName.trim()}  ·  ` : '';
  ctx.fillText(`${nameLine}جعبه جادویی بابانوئل · ۲۰۲۷`, W / 2, 1720);

  return canvas.toDataURL('image/png');
}

