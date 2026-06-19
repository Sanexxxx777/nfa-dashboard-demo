import { NextRequest, NextResponse } from "next/server";
import { loadAlerts, saveAlerts, resolveSymbol, fetchPrice, sendTelegramAlert, generateId, type PriceAlert } from "@/lib/alerts";
import { checkAuth } from "@/lib/auth";

// GET — list alerts + check prices + trigger
export async function GET(req: NextRequest) {
  const deny = checkAuth(req);
  if (deny) return deny;

  const alerts = loadAlerts();

  const symbols = [...new Set(alerts.filter(a => a.enabled).map(a => resolveSymbol(a.symbol)))];
  const prices: Record<string, number> = {};

  const results = await Promise.allSettled(
    symbols.map(async (sym) => {
      const price = await fetchPrice(sym);
      if (price !== null) prices[sym] = price;
    })
  );
  const failedCount = results.filter(r => r.status === "rejected").length;
  if (failedCount > 0) console.warn(`[alerts] ${failedCount}/${symbols.length} price fetches failed`);

  let changed = false;
  for (const alert of alerts) {
    const sym = resolveSymbol(alert.symbol);
    const price = prices[sym];
    if (price === undefined) continue;

    // Store previous price BEFORE updating current (for cross detection)
    const prevPrice = alert.currentPrice;
    alert.previousPrice = prevPrice;
    alert.currentPrice = price;

    if (!alert.enabled || alert.triggered) continue;

    let shouldTrigger = false;
    if (alert.direction === "above" && price >= alert.targetPrice) {
      shouldTrigger = true;
    } else if (alert.direction === "below" && price <= alert.targetPrice) {
      shouldTrigger = true;
    } else if (alert.direction === "cross" && prevPrice !== undefined) {
      // Actual cross detection: price went from one side of target to the other
      const wasBelowOrAt = prevPrice < alert.targetPrice;
      const isAboveOrAt = price >= alert.targetPrice;
      const wasAboveOrAt = prevPrice > alert.targetPrice;
      const isBelowOrAt = price <= alert.targetPrice;
      if ((wasBelowOrAt && isAboveOrAt) || (wasAboveOrAt && isBelowOrAt)) {
        shouldTrigger = true;
      }
    }
    changed = true; // currentPrice updated

    if (shouldTrigger) {
      alert.triggered = true;
      alert.lastTriggered = new Date().toISOString();

      const dirLabel = alert.direction === "above" ? "above" : alert.direction === "below" ? "below" : "crossed";
      const msg = `🔔 <b>Price Alert</b>\n\n<b>${alert.symbol}</b> is now <b>$${price.toFixed(2)}</b>\nTarget: $${alert.targetPrice} (${dirLabel})\n${alert.note ? `Note: ${alert.note}` : ""}`;
      sendTelegramAlert(msg); // fire-and-forget, don't block response
    }
  }

  if (changed) saveAlerts(alerts);

  return NextResponse.json(alerts);
}

// POST — create new alert
export async function POST(req: NextRequest) {
  const deny = checkAuth(req);
  if (deny) return deny;

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });

  if (body.action === "test-telegram") {
    const ok = await sendTelegramAlert("✅ <b>NFA Dashboard</b>\n\nTelegram alerts connected successfully!");
    return ok
      ? NextResponse.json({ ok: true })
      : NextResponse.json({ error: "Failed to send" }, { status: 500 });
  }

  const { symbol, targetPrice, direction, note } = body;

  if (!symbol || targetPrice === undefined || !direction) {
    return NextResponse.json({ error: "symbol, targetPrice, direction required" }, { status: 400 });
  }

  const price = Number(targetPrice);
  if (!Number.isFinite(price) || price <= 0) {
    return NextResponse.json({ error: "targetPrice must be a positive number" }, { status: 400 });
  }

  if (!["above", "below", "cross"].includes(direction)) {
    return NextResponse.json({ error: "direction must be above/below/cross" }, { status: 400 });
  }

  const yahooSym = resolveSymbol(symbol);
  const currentPrice = await fetchPrice(yahooSym);

  const alert: PriceAlert = {
    id: generateId(),
    symbol: symbol.toUpperCase().replace("$", ""),
    targetPrice: price,
    direction,
    enabled: true,
    triggered: false,
    currentPrice: currentPrice ?? undefined,
    createdAt: new Date().toISOString(),
    note: note || undefined,
  };

  const alerts = loadAlerts();
  alerts.push(alert);
  saveAlerts(alerts);

  return NextResponse.json(alert, { status: 201 });
}

// PUT — update alert
export async function PUT(req: NextRequest) {
  const deny = checkAuth(req);
  if (deny) return deny;

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });

  const { id, ...updates } = body;
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const alerts = loadAlerts();
  const idx = alerts.findIndex(a => a.id === id);
  if (idx === -1) return NextResponse.json({ error: "Alert not found" }, { status: 404 });

  if (updates.enabled !== undefined) alerts[idx].enabled = Boolean(updates.enabled);
  if (updates.triggered !== undefined) alerts[idx].triggered = Boolean(updates.triggered);
  if (updates.targetPrice !== undefined) {
    const p = Number(updates.targetPrice);
    if (Number.isFinite(p) && p > 0) alerts[idx].targetPrice = p;
  }
  if (updates.direction !== undefined && ["above", "below", "cross"].includes(updates.direction)) {
    alerts[idx].direction = updates.direction;
  }
  if (updates.note !== undefined) alerts[idx].note = updates.note || undefined;

  saveAlerts(alerts);
  return NextResponse.json(alerts[idx]);
}

// DELETE — remove alert
export async function DELETE(req: NextRequest) {
  const deny = checkAuth(req);
  if (deny) return deny;

  const body = await req.json().catch(() => null);
  if (!body?.id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const alerts = loadAlerts();
  const filtered = alerts.filter(a => a.id !== body.id);
  if (filtered.length === alerts.length) {
    return NextResponse.json({ error: "Alert not found" }, { status: 404 });
  }

  saveAlerts(filtered);
  return NextResponse.json({ ok: true });
}
