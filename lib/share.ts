const SITE_URL = "https://earning-curve.vercel.app/";

export function buildShareText(multiple: number, firstYear: number): string {
  return `My earnings have grown ${multiple.toFixed(1)}x since ${firstYear} 📈 Track your own growth curve, privately, with EarningCurve.\n\nCheck your here: ${SITE_URL}`;
}

export function buildShareUrl(multiple: number, firstYear: number): string {
  const text = buildShareText(multiple, firstYear);
  return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
}
