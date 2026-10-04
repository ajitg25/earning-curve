const SITE_URL = "https://earning-curve.vercel.app/";

export function buildShareText(multiple: number, firstYear: number): string {
  return `My earnings have grown ${multiple.toFixed(1)}x since ${firstYear} 📈\n\nTrack your own growth curve, privately, with EarningCurve.\n\n Quote with yours here:\n${SITE_URL}`;
}

export function buildShareUrl(multiple: number, firstYear: number): string {
  const text = buildShareText(multiple, firstYear);
  return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
}
