import { buildShareId } from "./data.js";

export function createShareUrl(item) {
  const base = new URL("./", window.location.href);
  base.search = "";
  base.hash = "";
  const id = buildShareId(item);
  const isOfflineHafez = String(id).startsWith("hafez-") && item.offlineFallback === true;
  if (!String(id).startsWith("hafez-") || isOfflineHafez) {
    return new URL(`p/${encodeURIComponent(id)}/`, base).toString();
  }
  base.searchParams.set("item", id);
  return base.toString();
}

export function shareHeading(item, displayName = "") {
  const name = String(displayName || "").trim();
  const isFaal = item?.type === "hafez" || String(item?.id || "").startsWith("hafez-");
  if (isFaal) return name ? `فالِ ${name}` : "فال حافظ";
  return name ? `نقطهٔ ${name}` : "یک مکث از نقطه‌مکث";
}

export function shareText(item, { displayName = "" } = {}) {
  const heading = shareHeading(item, displayName);
  const author = item.author ? `\n— ${item.author}` : "";
  const source = item.sourceUrl ? `\nمنبع: ${item.sourceUrl}` : item.source ? `\n${item.source}` : "";
  return `${heading}\n\n${item.text}${author}${source}\n\nنقطه‌مکث | برای لحظه‌هایی که به یک کلمه نیاز داری.`;
}

export async function copyText(value) {
  try {
    if (navigator.clipboard?.writeText && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch { /* use the accessible fallback below */ }
  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.append(textarea);
  textarea.select();
  let copied = false;
  try { copied = document.execCommand("copy"); } catch { copied = false; }
  textarea.remove();
  return copied;
}

function wrapText(context, text, maxWidth) {
  const rows = [];
  for (const paragraph of String(text || "").split("\n")) {
    if (!paragraph.trim()) {
      rows.push("");
      continue;
    }
    let line = "";
    for (const word of paragraph.split(/\s+/)) {
      const test = line ? `${line} ${word}` : word;
      if (line && context.measureText(test).width > maxWidth) {
        rows.push(line);
        line = word;
      } else {
        line = test;
      }
    }
    if (line) rows.push(line);
  }
  return rows;
}

export async function drawShareCard(canvas, item, size = "1080x1350", displayName = "") {
  const [width, height] = size.split("x").map(Number);
  const allowedSizes = new Set(["1080x1350", "1080x1920", "1200x630"]);
  if (!allowedSizes.has(size)) throw new TypeError("اندازهٔ تصویر پشتیبانی نمی‌شود.");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("امکان ساخت تصویر در این مرورگر وجود ندارد.");
  try { await document.fonts.ready; } catch { /* fallback fonts remain available */ }
  const compact = height === 630;
  const margin = compact ? 78 : 92;
  const ink = "#e6eaf5";
  const muted = "#93a0c4";
  const gold = "#22d3ee";
  const paper = "#131a33";
  context.fillStyle = paper;
  context.fillRect(0, 0, width, height);
  context.strokeStyle = "rgba(34,211,238,.30)";
  context.lineWidth = 2;
  context.strokeRect(28, 28, width - 56, height - 56);
  context.strokeStyle = "rgba(167,139,250,.22)";
  context.strokeRect(45, 45, width - 90, height - 90);

  const left = margin;
  const right = width - margin;
  const contentWidth = width - margin * 2;
  context.direction = "rtl";
  context.textAlign = "right";
  context.fillStyle = gold;
  context.font = "500 30px Vazirmatn, Tahoma, sans-serif";
  context.fillText("نقطه‌مکث", right, compact ? 105 : 135);
  context.direction = "rtl";
  context.textAlign = "right";
  context.fillStyle = muted;
  context.font = "500 22px Vazirmatn, Tahoma, sans-serif";
  context.fillText(shareHeading(item, displayName), right, compact ? 180 : 225, contentWidth);
  context.direction = "ltr";
  context.textAlign = "left";
  context.fillStyle = muted;
  context.font = "500 18px Arial, sans-serif";
  context.fillText("NOQTE MAKS", left, compact ? 105 : 135);
  context.fillStyle = gold;
  context.fillRect(left, compact ? 200 : 245, contentWidth, 2);

  let raw = String(item.text || "");
  let fontSize = compact ? 41 : 49;
  context.direction = "rtl";
  context.textAlign = "right";
  let rows = [];
  while (fontSize > 30) {
    context.font = `500 ${fontSize}px "Vazirmatn", Tahoma, sans-serif`;
    rows = wrapText(context, raw, contentWidth);
    const lineHeight = fontSize * (compact ? 1.75 : 1.9);
    if (rows.length * lineHeight < height * (compact ? .55 : .47)) break;
    fontSize -= 2;
  }
  const maxRows = compact ? 3 : height === 1350 ? 9 : 13;
  if (rows.length > maxRows) {
    rows = rows.slice(0, maxRows);
    rows[maxRows - 1] = `${rows[maxRows - 1].replace(/[.…]+$/u, "")} …`;
  }
  const lineHeight = fontSize * (compact ? 1.75 : 1.9);
  const blockHeight = rows.length * lineHeight;
  let y = compact ? (height - blockHeight) / 2 + 20 : Math.max(420, (height - blockHeight) / 2 + 8);
  context.fillStyle = ink;
  context.font = `500 ${fontSize}px "Vazirmatn", Tahoma, sans-serif`;
  for (const row of rows) {
    if (row) context.fillText(row, right, y, contentWidth);
    y += lineHeight;
  }

  const author = item.author || "";
  context.fillStyle = muted;
  context.font = "400 26px Vazirmatn, Tahoma, sans-serif";
  context.direction = "rtl";
  context.textAlign = "right";
  context.fillText(author, right, Math.min(height - 155, y + (compact ? 24 : 38)), contentWidth);

  context.fillStyle = gold;
  context.fillRect(left, height - 118, contentWidth, 2);
  context.fillStyle = muted;
  context.font = "400 19px Vazirmatn, Tahoma, sans-serif";
  context.direction = "rtl";
  context.textAlign = "right";
  context.fillText("برای لحظه‌هایی که به یک کلمه نیاز داری.", right, height - 76);
  context.direction = "ltr";
  context.textAlign = "left";
  context.font = "400 16px Arial, sans-serif";
  context.fillText("amiralisatvati.github.io/noqte-maks", left, height - 76);
  return canvas;
}

export function canvasToBlob(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("ساخت فایل تصویر ناموفق بود.")), "image/png");
  });
}
