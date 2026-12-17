import { z } from 'zod';
import { config } from '../config.js';
import { getDb } from '../db/index.js';
import { ApiError } from '../http/errors.js';
import { aiGeneratedPageSchema } from '../validation/schemas.js';

export type AiGeneratedPage = z.infer<typeof aiGeneratedPageSchema>;

export interface AiGenerateRequest {
  identity: string;
  niche: string;
  audience: string;
  contentSummary: string;
  productsSummary: string;
  socialAccounts: string;
  goal: string;
}

export interface AiProviderAdapter {
  provider: string;
  model: string;
  generateJson(prompt: string): Promise<{ jsonText: string; tokensUsed?: number }>;
}

let testAdapter: AiProviderAdapter | null = null;
export function setAiTestAdapter(adapter: AiProviderAdapter | null): void {
  testAdapter = adapter;
}

export function getActiveAiProvider(): { provider: 'gemini' | 'openai' | 'test'; model: string } | null {
  if (testAdapter) return { provider: 'test', model: testAdapter.model };
  const preferred = config.aiProvider.toLowerCase();
  if ((preferred === 'gemini' || !preferred) && config.geminiApiKey) {
    return { provider: 'gemini', model: process.env.GEMINI_MODEL || 'gemini-2.5-flash' };
  }
  if ((preferred === 'openai' || !preferred) && config.openaiApiKey) {
    return { provider: 'openai', model: 'gpt-4o-mini' };
  }
  return null;
}

export async function getAiUsageToday(tenantId: string): Promise<number> {
  const db = await getDb();
  const { rows } = await db.query<{ count: string }>(
    `select count(*)::text as count
       from ai_generations
      where tenant_id = $1
        and status in ('generated', 'applied')
        and created_at >= now() - interval '24 hours'`,
    [tenantId],
  );
  return Number(rows[0]?.count ?? 0);
}

function buildPrompt(input: AiGenerateRequest, section?: string): string {
  const scopeNote = section
    ? `Focus especially on regenerating the "${section}" section while returning the full valid JSON object.`
    : 'Generate a complete, cohesive creator link-in-bio page.';
  return [
    'You are a creator brand strategist. Return ONLY valid JSON matching this exact schema (no markdown fences):',
    '{',
    '  "headline": "string (max 120 chars)",',
    '  "bio": "string (max 500 chars)",',
    '  "intro": "string (max 800 chars)",',
    '  "metaTitle": "string (max 70 chars)",',
    '  "metaDescription": "string (max 160 chars)",',
    '  "themeKey": "saffron" | "indigo" | "emerald" | "midnight" | "rose",',
    '  "layout": "classic" | "grid" | "feature",',
    '  "accent": "#rrggbb",',
    '  "featuredLinks": [{ "title": "string", "url": "https://...", "description": "string", "icon": "link|youtube|instagram|tiktok|x|spotify|podcast|mail" }],',
    '  "products": [{ "title": "string", "description": "string", "priceMinor": number|null, "currency": "USD"|"INR", "destinationUrl": "https://...", "ctaLabel": "string" }],',
    '  "contactCta": "string"',
    '}',
    scopeNote,
    `Creator identity: ${input.identity}`,
    `Niche: ${input.niche}`,
    `Target audience: ${input.audience || 'General followers'}`,
    `Content focus: ${input.contentSummary || 'Social posts and videos'}`,
    `Products/Offers: ${input.productsSummary || 'None yet'}`,
    `Social accounts: ${input.socialAccounts || 'None specified'}`,
    `Primary goal: ${input.goal}`,
    'Rules: All URLs must start with https://. Never invent fake follower counts or fake metrics.',
  ].join('\n');
}

async function callProvider(prompt: string): Promise<{ provider: string; model: string; jsonText: string; tokensUsed: number }> {
  if (testAdapter) {
    const out = await testAdapter.generateJson(prompt);
    return { provider: testAdapter.provider, model: testAdapter.model, jsonText: out.jsonText, tokensUsed: out.tokensUsed ?? 0 };
  }
  const active = getActiveAiProvider();
  if (!active) {
    throw new ApiError(
      503,
      'ai_not_configured',
      'AI page generation is not configured on this server. Set GEMINI_API_KEY or OPENAI_API_KEY, or create your page manually.',
    );
  }

  if (active.provider === 'gemini') {
    const models = Array.from(
      new Set([active.model, 'gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash', 'gemini-1.5-flash']),
    );
    let lastStatus = 502;
    for (const model of models) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(config.geminiApiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json', temperature: 0.7 },
          }),
        },
      );
      lastStatus = res.status;
      if (res.status === 404) continue;
      if (!res.ok) {
        throw new ApiError(502, 'ai_provider_error', `AI provider returned ${res.status}. Please try again or build manually.`);
      }
      const data = (await res.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
        usageMetadata?: { totalTokenCount?: number };
      };
      const jsonText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
      return { provider: 'gemini', model, jsonText, tokensUsed: data.usageMetadata?.totalTokenCount ?? 0 };
    }
    throw new ApiError(502, 'ai_provider_error', `AI provider returned ${lastStatus}. Please try again or build manually.`);
  }

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.openaiApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: active.model,
      response_format: { type: 'json_object' },
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
    }),
  });
  if (!res.ok) {
    throw new ApiError(502, 'ai_provider_error', `AI provider returned ${res.status}. Please try again or build manually.`);
  }
  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
    usage?: { total_tokens?: number };
  };
  return {
    provider: 'openai',
    model: active.model,
    jsonText: data.choices?.[0]?.message?.content ?? '',
    tokensUsed: data.usage?.total_tokens ?? 0,
  };
}

export async function generateCreatorPageDraft(
  tenantId: string,
  input: AiGenerateRequest,
  section?: string,
): Promise<{ generationId: string; draft: AiGeneratedPage; provider: string; model: string }> {
  const used = await getAiUsageToday(tenantId);
  if (used >= config.aiDailyLimit) {
    throw new ApiError(429, 'ai_limit_reached', `Daily AI generation limit (${config.aiDailyLimit}) reached. Try again tomorrow or edit manually.`);
  }

  const prompt = buildPrompt(input, section);
  const { provider, model, jsonText, tokensUsed } = await callProvider(prompt);
  const db = await getDb();

  let parsed: AiGeneratedPage;
  try {
    const raw = JSON.parse(jsonText);
    parsed = aiGeneratedPageSchema.parse(raw);
  } catch {
    await db.query(
      `insert into ai_generations (tenant_id, provider, model, prompt_summary, status, tokens_used)
       values ($1, $2, $3, $4, 'failed', $5)`,
      [tenantId, provider, model, input.identity.slice(0, 200), tokensUsed],
    );
    throw new ApiError(502, 'ai_invalid_output', 'AI returned invalid structured data. Please regenerate or edit manually.');
  }

  const { rows } = await db.query<{ id: string }>(
    `insert into ai_generations (tenant_id, provider, model, prompt_summary, status, tokens_used, result_json)
     values ($1, $2, $3, $4, 'generated', $5, $6::jsonb)
     returning id`,
    [tenantId, provider, model, input.identity.slice(0, 200), tokensUsed, JSON.stringify(parsed)],
  );

  return { generationId: rows[0]!.id, draft: parsed, provider, model };
}

export async function applyAiDraftToTenant(tenantId: string, draft: AiGeneratedPage, generationId?: string) {
  const db = await getDb();
  // Save as draft (never auto-publish; creator must approve and publish explicitly).
  await db.query(
    `update profiles set
       headline = $2,
       bio = $3,
       intro = $4,
       meta_title = $5,
       meta_description = $6,
       theme = $7::jsonb
     where tenant_id = $1`,
    [
      tenantId,
      draft.headline,
      draft.bio,
      draft.intro,
      draft.metaTitle,
      draft.metaDescription,
      JSON.stringify({ themeKey: draft.themeKey, layout: draft.layout, accent: draft.accent }),
    ],
  );

  const linkPosRes = await db.query<{ max_pos: number | null }>('select max(position) as max_pos from links where tenant_id = $1', [tenantId]);
  let linkPos = (linkPosRes.rows[0]?.max_pos ?? -1) + 1;
  for (const l of draft.featuredLinks) {
    await db.query(
      'insert into links (tenant_id, title, url, icon, position, is_active) values ($1, $2, $3, $4, $5, true)',
      [tenantId, l.title, l.url, l.icon || 'link', linkPos++],
    );
  }

  const prodPosRes = await db.query<{ max_pos: number | null }>('select max(position) as max_pos from products where tenant_id = $1', [tenantId]);
  let prodPos = (prodPosRes.rows[0]?.max_pos ?? -1) + 1;
  for (const p of draft.products) {
    await db.query(
      'insert into products (tenant_id, title, description, price_paise, currency, destination_url, position, is_active) values ($1, $2, $3, $4, $5, $6, $7, true)',
      [tenantId, p.title, p.description, p.priceMinor, p.currency.toUpperCase(), p.destinationUrl, prodPos++],
    );
  }

  if (generationId) {
    await db.query("update ai_generations set status = 'applied' where id = $1 and tenant_id = $2", [generationId, tenantId]);
  }
}
