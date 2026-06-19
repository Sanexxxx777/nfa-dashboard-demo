import { NextRequest, NextResponse } from "next/server";
import {
  loadSubs, saveSubs, generateId, validateSub,
  effectiveRenewal, monthlyBurn, daysUntil,
  type Subscription,
} from "@/lib/subs";
import { checkAuth } from "@/lib/auth";

interface SubResponse extends Subscription {
  effectiveRenewal: string;
  daysUntilRenewal: number;
  monthlyEqUsd: number;
}

function decorate(s: Subscription): SubResponse {
  const eff = effectiveRenewal(s);
  return {
    ...s,
    effectiveRenewal: eff,
    daysUntilRenewal: daysUntil(eff),
    monthlyEqUsd: Math.round(monthlyBurn(s) * 100) / 100,
  };
}

export async function GET(req: NextRequest) {
  const deny = checkAuth(req);
  if (deny) return deny;

  const list = loadSubs();
  const decorated = list.map(decorate);
  const monthlyTotal = list.reduce((s, x) => s + monthlyBurn(x), 0);
  const yearlyTotal = monthlyTotal * 12;
  const activeCount = list.filter((x) => x.status === "active" || x.status === "trial").length;
  const upcoming = decorated
    .filter((x) => (x.status === "active" || x.status === "trial") && x.daysUntilRenewal >= 0 && x.daysUntilRenewal <= 14)
    .sort((a, b) => a.daysUntilRenewal - b.daysUntilRenewal);

  return NextResponse.json({
    items: decorated,
    summary: {
      monthlyUsd: Math.round(monthlyTotal * 100) / 100,
      yearlyUsd: Math.round(yearlyTotal * 100) / 100,
      activeCount,
      totalCount: list.length,
      upcoming: upcoming.slice(0, 5).map((x) => ({
        id: x.id, service: x.service, days: x.daysUntilRenewal, date: x.effectiveRenewal, priceUsd: x.priceUsd,
      })),
    },
  });
}

export async function POST(req: NextRequest) {
  const deny = checkAuth(req);
  if (deny) return deny;

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });

  const err = validateSub(body);
  if (err) return NextResponse.json({ error: err }, { status: 400 });

  const now = new Date().toISOString();
  const sub: Subscription = {
    id: generateId(),
    service: String(body.service).trim(),
    plan: body.plan?.trim() || undefined,
    priceUsd: Number(body.priceUsd),
    cycle: body.cycle,
    lastPaid: body.lastPaid,
    nextRenewal: body.nextRenewal || undefined,
    status: body.status,
    account: body.account?.trim() || undefined,
    note: body.note?.trim() || undefined,
    url: body.url?.trim() || undefined,
    createdAt: now,
    updatedAt: now,
  };

  const list = loadSubs();
  list.push(sub);
  saveSubs(list);
  return NextResponse.json(decorate(sub), { status: 201 });
}

export async function PUT(req: NextRequest) {
  const deny = checkAuth(req);
  if (deny) return deny;

  const body = await req.json().catch(() => null);
  if (!body?.id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const err = validateSub(body);
  if (err) return NextResponse.json({ error: err }, { status: 400 });

  const list = loadSubs();
  const idx = list.findIndex((x) => x.id === body.id);
  if (idx === -1) return NextResponse.json({ error: "Subscription not found" }, { status: 404 });

  list[idx] = {
    ...list[idx],
    service: String(body.service).trim(),
    plan: body.plan?.trim() || undefined,
    priceUsd: Number(body.priceUsd),
    cycle: body.cycle,
    lastPaid: body.lastPaid,
    nextRenewal: body.nextRenewal || undefined,
    status: body.status,
    account: body.account?.trim() || undefined,
    note: body.note?.trim() || undefined,
    url: body.url?.trim() || undefined,
    updatedAt: new Date().toISOString(),
  };
  saveSubs(list);
  return NextResponse.json(decorate(list[idx]));
}

export async function DELETE(req: NextRequest) {
  const deny = checkAuth(req);
  if (deny) return deny;

  const body = await req.json().catch(() => null);
  if (!body?.id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const list = loadSubs();
  const filtered = list.filter((x) => x.id !== body.id);
  if (filtered.length === list.length) {
    return NextResponse.json({ error: "Subscription not found" }, { status: 404 });
  }
  saveSubs(filtered);
  return NextResponse.json({ ok: true });
}
