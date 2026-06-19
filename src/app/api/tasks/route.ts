import { NextRequest, NextResponse } from "next/server";
import { loadTasks, saveTasks, generateId, validateTask, type Task } from "@/lib/tasks";
import { checkAuth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const deny = checkAuth(req);
  if (deny) return deny;
  return NextResponse.json(loadTasks());
}

export async function POST(req: NextRequest) {
  const deny = checkAuth(req);
  if (deny) return deny;

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });

  const err = validateTask(body);
  if (err) return NextResponse.json({ error: err }, { status: 400 });

  const task: Task = {
    id: generateId(),
    label: String(body.label).trim(),
    done: Boolean(body.done),
    priority: body.priority || "normal",
    category: body.category || "other",
    note: body.note || undefined,
  };

  const list = loadTasks();
  list.unshift(task);
  saveTasks(list);
  return NextResponse.json(task, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const deny = checkAuth(req);
  if (deny) return deny;

  const body = await req.json().catch(() => null);
  if (!body?.id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const list = loadTasks();
  const idx = list.findIndex((t) => t.id === body.id);
  if (idx === -1) return NextResponse.json({ error: "Task not found" }, { status: 404 });

  if (body.label !== undefined) {
    if (typeof body.label !== "string" || body.label.trim().length === 0) {
      return NextResponse.json({ error: "label cannot be empty" }, { status: 400 });
    }
    list[idx].label = body.label.trim();
  }
  if (body.done !== undefined) list[idx].done = Boolean(body.done);
  if (body.priority && ["critical", "high", "normal", "low"].includes(body.priority)) {
    list[idx].priority = body.priority;
  }
  if (body.category && ["bots", "mm", "infra", "pnl", "security", "other"].includes(body.category)) {
    list[idx].category = body.category;
  }
  if (body.note !== undefined) list[idx].note = body.note || undefined;

  saveTasks(list);
  return NextResponse.json(list[idx]);
}

export async function DELETE(req: NextRequest) {
  const deny = checkAuth(req);
  if (deny) return deny;

  const body = await req.json().catch(() => null);
  if (!body?.id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const list = loadTasks();
  const filtered = list.filter((t) => t.id !== body.id);
  if (filtered.length === list.length) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }
  saveTasks(filtered);
  return NextResponse.json({ ok: true });
}
