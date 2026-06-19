import { NextRequest, NextResponse } from "next/server";
import { checkAuth } from "@/lib/auth";

async function callGemini(prompt: string): Promise<string> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY not set");

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.4, maxOutputTokens: 2000 },
      }),
      signal: AbortSignal.timeout(30000),
    },
  );

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Gemini ${res.status}: ${err.slice(0, 200)}`);
  }

  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? "";
}

export async function POST(req: NextRequest) {
  const deny = checkAuth(req);
  if (deny) return deny;

  const body = await req.json().catch(() => null);
  if (!body?.action) return NextResponse.json({ error: "action required" }, { status: 400 });

  if (body.action === "analyze-bots") {
    const botsData = body.data;
    if (!botsData) return NextResponse.json({ error: "data required" }, { status: 400 });

    const prompt = `Ты — финансовый аналитик торговых ботов. Проанализируй данные ботов и дай конкретные рекомендации.

Данные ботов (JSON):
${JSON.stringify(botsData, null, 2)}

Ответь кратко на русском (3-5 пунктов):
1. Общая оценка: хорошо/плохо идут дела
2. Какой бот лучший и почему
3. Какой бот проблемный и что с ним делать
4. Конкретные рекомендации по улучшению (монеты, таймфреймы)
5. Есть ли паттерны в daily PnL (тренд вверх/вниз)

Будь конкретен, используй числа из данных.`;

    try {
      const analysis = await callGemini(prompt);
      return NextResponse.json({ analysis });
    } catch (e) {
      return NextResponse.json({ error: e instanceof Error ? e.message : "AI error" }, { status: 500 });
    }
  }

  if (body.action === "analyze-servers") {
    const prompt = `Ты — DevOps инженер. Проанализируй метрики серверов и дай рекомендации.

Данные серверов:
${JSON.stringify(body.data, null, 2)}

Ответь кратко на русском (3-4 пункта): нагрузка, здоровье процессов, что оптимизировать.`;

    try {
      const analysis = await callGemini(prompt);
      return NextResponse.json({ analysis });
    } catch (e) {
      return NextResponse.json({ error: e instanceof Error ? e.message : "AI error" }, { status: 500 });
    }
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
