import { NextRequest, NextResponse } from "next/server";
import { loadTransactions, saveTransactions, generateId, validateTx, type Transaction } from "@/lib/finance";
import { checkAuth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const deny = checkAuth(req);
  if (deny) return deny;
  return NextResponse.json(loadTransactions());
}

export async function POST(req: NextRequest) {
  const deny = checkAuth(req);
  if (deny) return deny;

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });

  const err = validateTx(body);
  if (err) return NextResponse.json({ error: err }, { status: 400 });

  const tx: Transaction = {
    id: generateId(),
    date: body.date,
    amountUsd: Number(body.amountUsd),
    amountRub: Number(body.amountRub),
    rate: Number(body.rate),
    type: body.type,
  };

  const list = loadTransactions();
  list.push(tx);
  saveTransactions(list);
  return NextResponse.json(tx, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const deny = checkAuth(req);
  if (deny) return deny;

  const body = await req.json().catch(() => null);
  if (!body?.id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const err = validateTx(body);
  if (err) return NextResponse.json({ error: err }, { status: 400 });

  const list = loadTransactions();
  const idx = list.findIndex((t) => t.id === body.id);
  if (idx === -1) return NextResponse.json({ error: "Transaction not found" }, { status: 404 });

  list[idx] = {
    id: body.id,
    date: body.date,
    amountUsd: Number(body.amountUsd),
    amountRub: Number(body.amountRub),
    rate: Number(body.rate),
    type: body.type,
  };
  saveTransactions(list);
  return NextResponse.json(list[idx]);
}

export async function DELETE(req: NextRequest) {
  const deny = checkAuth(req);
  if (deny) return deny;

  const body = await req.json().catch(() => null);
  if (!body?.id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const list = loadTransactions();
  const filtered = list.filter((t) => t.id !== body.id);
  if (filtered.length === list.length) {
    return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
  }
  saveTransactions(filtered);
  return NextResponse.json({ ok: true });
}
