import { NextRequest, NextResponse } from "next/server";
import { loadSubs, effectiveRenewal, daysUntil } from "@/lib/subs";
import { sendTelegramAlert } from "@/lib/alerts";
import { checkAuth } from "@/lib/auth";

const ALERT_DAYS_DEFAULT = 3;

export async function POST(req: NextRequest) {
  const deny = checkAuth(req);
  if (deny) return deny;

  const url = new URL(req.url);
  const threshold = Number(url.searchParams.get("days") ?? ALERT_DAYS_DEFAULT);
  const dryRun = url.searchParams.get("dry") === "1";

  const subs = loadSubs();
  const candidates = subs
    .filter((s) => s.status === "active" || s.status === "trial")
    .map((s) => {
      const eff = effectiveRenewal(s);
      return { ...s, eff, days: daysUntil(eff) };
    })
    .filter((s) => s.days >= 0 && s.days <= threshold)
    .sort((a, b) => a.days - b.days);

  if (candidates.length === 0) {
    return NextResponse.json({ sent: false, candidates: 0, message: "no upcoming renewals" });
  }

  const lines = candidates.map((s) => {
    const when = s.days === 0 ? "сегодня" : s.days === 1 ? "завтра" : `через ${s.days}d`;
    return `• <b>${escapeHtml(s.service)}</b>${s.plan ? ` (${escapeHtml(s.plan)})` : ""} — $${s.priceUsd.toFixed(2)} ${when} (${s.eff})`;
  });
  const total = candidates.reduce((sum, s) => sum + s.priceUsd, 0);
  const text = `💳 <b>AI Subs — upcoming renewals</b>\n\n${lines.join("\n")}\n\n<i>Сумма: $${total.toFixed(2)}</i>`;

  if (dryRun) {
    return NextResponse.json({ sent: false, candidates: candidates.length, dry: true, preview: text });
  }

  const ok = await sendTelegramAlert(text);
  return NextResponse.json({ sent: ok, candidates: candidates.length });
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
