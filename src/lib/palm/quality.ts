/** Pure photo-quality check from greyscale pixel values (0–255): too dark, blown out, or flat (low contrast). */
export type PhotoIssue = "dark" | "bright" | "flat" | null;

export function photoIssue(lum: ArrayLike<number>): PhotoIssue {
  const n = lum.length;
  if (!n) return null;
  let sum = 0;
  for (let i = 0; i < n; i++) sum += lum[i]!;
  const mean = sum / n;
  let v = 0;
  for (let i = 0; i < n; i++) v += (lum[i]! - mean) ** 2;
  const sd = Math.sqrt(v / n);
  if (mean < 70) return "dark";
  if (mean > 225) return "bright";
  if (sd < 18) return "flat";
  return null;
}
