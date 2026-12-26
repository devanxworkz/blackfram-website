import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { getApp, registerUser, resetDb } from './helpers.js';
import { setAiTestAdapter } from '../src/services/ai.js';
import { config } from '../src/config.js';

beforeEach(resetDb);
afterEach(() => {
  setAiTestAdapter(null);
});

describe('creator onboarding and AI page generator', () => {
  it('saves onboarding preferences and social links', async () => {
    const app = await getApp();
    const { agent } = await registerUser(app, { email: 'ob@test.local', username: 'ob-creator' });

    const res = await agent
      .put('/api/profile/onboarding')
      .send({
        displayName: 'Aarav Visuals',
        country: 'IN',
        preferredLanguage: 'en',
        niche: 'photographer',
        primaryGoal: 'Get brand collaborations & enquiries',
        socialLinks: [
          { title: 'Instagram', url: 'https://instagram.com/aarav', icon: 'instagram' },
        ],
      })
      .expect(200);

    expect(res.body.profile.niche).toBe('photographer');
    expect(res.body.profile.country).toBe('IN');
    expect(res.body.profile.onboardingCompletedAt).toBeTruthy();

    const links = await agent.get('/api/links').expect(200);
    expect(links.body.links).toHaveLength(1);
    expect(links.body.links[0].title).toBe('Instagram');
  });

  it('returns 503 ai_not_configured when no AI provider key is set', async () => {
    const prevGemini = config.geminiApiKey;
    const prevOpenai = config.openaiApiKey;
    config.geminiApiKey = '';
    config.openaiApiKey = '';
    try {
      const app = await getApp();
      const { agent } = await registerUser(app, { email: 'noai@test.local', username: 'noai-user' });

      const status = await agent.get('/api/ai/status').expect(200);
      expect(status.body.configured).toBe(false);

      const gen = await agent
        .post('/api/ai/generate-page')
        .send({ identity: 'Tech YouTuber', niche: 'youtube' })
        .expect(503);
      expect(gen.body.error.code).toBe('ai_not_configured');
    } finally {
      config.geminiApiKey = prevGemini;
      config.openaiApiKey = prevOpenai;
    }
  });

  it('generates, validates, regenerates section, and applies AI draft without auto-publishing', async () => {
    setAiTestAdapter({
      provider: 'test',
      model: 'test-json',
      async generateJson() {
        return {
          tokensUsed: 120,
          jsonText: JSON.stringify({
            headline: 'Filmmaker & Gear Reviewer',
            bio: 'Weekly camera breakdowns & LUTs for indie creators.',
            intro: 'Subscribe for honest gear reviews.',
            metaTitle: 'Aarav | Filmmaker',
            metaDescription: 'Camera reviews, LUTs, and collaboration enquiries.',
            themeKey: 'indigo',
            layout: 'classic',
            accent: '#4f46e5',
            featuredLinks: [
              { title: 'YouTube Channel', url: 'https://youtube.com/@aarav', description: 'Weekly videos', icon: 'youtube' },
            ],
            products: [
              { title: 'Cinema LUT Pack', description: '12 color grades', priceMinor: 49900, currency: 'INR', destinationUrl: 'https://example.com/luts', ctaLabel: 'Get LUTs' },
            ],
            contactCta: 'Book a shoot',
          }),
        };
      },
    });

    const app = await getApp();
    const { agent } = await registerUser(app, { email: 'ai@test.local', username: 'ai-creator' });

    const gen = await agent
      .post('/api/ai/generate-page')
      .send({ identity: 'Indie filmmaker', niche: 'youtube' })
      .expect(200);

    expect(gen.body.generationId).toBeTruthy();
    expect(gen.body.draft.headline).toBe('Filmmaker & Gear Reviewer');

    const regen = await agent
      .post('/api/ai/regenerate-section')
      .send({ identity: 'Indie filmmaker', niche: 'youtube', section: 'seo' })
      .expect(200);
    expect(regen.body.section).toBe('seo');

    const applied = await agent
      .post('/api/ai/apply-draft')
      .send({ generationId: gen.body.generationId, draft: gen.body.draft })
      .expect(200);

    expect(applied.body.profile.headline).toBe('Filmmaker & Gear Reviewer');
    // Must stay draft until creator explicitly publishes
    expect(applied.body.profile.isPublished).toBe(false);

    const links = await agent.get('/api/links').expect(200);
    expect(links.body.links).toHaveLength(1);
    const products = await agent.get('/api/products').expect(200);
    expect(products.body.products).toHaveLength(1);
  });
});
