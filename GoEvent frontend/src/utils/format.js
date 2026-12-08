const money = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

/** 150000 -> "৳ 1,50,000" */
export const formatBDT = (value) => `৳ ${money.format(Number(value) || 0)}`;

/** Accepts "2026-05-01" or [2026, 5, 1] (older API) and returns a Date. */
export function toDate(value) {
  if (!value) return null;
  if (value instanceof Date) return new Date(value.getFullYear(), value.getMonth(), value.getDate());
  if (Array.isArray(value)) return new Date(value[0], value[1] - 1, value[2]);
  const [y, m, d] = String(value).slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d);
}

export const toISO = (value) => {
  const d = toDate(value);
  if (!d) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export function formatDate(value) {
  const d = toDate(value);
  return d ? d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "";
}

export function formatRange(start, end) {
  const a = formatDate(start);
  const b = formatDate(end);
  return a === b ? a : `${a} – ${b}`;
}

/** Number of days in an inclusive date range. */
export function dayCount(start, end) {
  const a = toDate(start);
  const b = toDate(end);
  if (!a || !b) return 0;
  return Math.round((b - a) / 86400000) + 1;
}

export const todayISO = () => toISO(new Date());

export const capitalize = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "");

/** Shrinks an image file in the browser so uploads stay small. */
export function resizeImage(file, maxSize = 480) {
  return new Promise((resolve) => {
    if (!file.type.startsWith("image/") || file.type === "image/gif") return resolve(file);
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob(
        (blob) => resolve(blob ? new File([blob], "avatar.jpg", { type: "image/jpeg" }) : file),
        "image/jpeg",
        0.85
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}
