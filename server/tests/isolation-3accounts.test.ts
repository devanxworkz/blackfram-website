import { beforeEach, describe, expect, it } from 'vitest';
import { getApp, registerUser, resetDb } from './helpers.js';

beforeEach(resetDb);

describe('3-account tenant isolation, data export & account deletion', () => {
  it('isolates data across three separate creator accounts and supports export + deletion', async () => {
    const app = await getApp();
    const alpha = await registerUser(app, { email: 'alpha@test.local', username: 'creator-alpha', password: 'password123' });
    const bravo = await registerUser(app, { email: 'bravo@test.local', username: 'creator-bravo', password: 'password123' });
    const charlie = await registerUser(app, { email: 'charlie@test.local', username: 'creator-charlie', password: 'password123' });

    // Each creator creates their own link and product
    const aLink = await alpha.agent.post('/api/links').send({ title: 'Alpha YT', url: 'https://youtube.com/@alpha' }).expect(201);
    const bLink = await bravo.agent.post('/api/links').send({ title: 'Bravo IG', url: 'https://instagram.com/bravo' }).expect(201);
    const cLink = await charlie.agent.post('/api/links').send({ title: 'Charlie Podcast', url: 'https://open.spotify.com/show/charlie' }).expect(201);

    const aProd = await alpha.agent.post('/api/products').send({ title: 'Alpha LUTs', destinationUrl: 'https://example.com/a', pricePaise: 9900 }).expect(201);
    const bProd = await bravo.agent.post('/api/products').send({ title: 'Bravo Guide', destinationUrl: 'https://example.com/b', pricePaise: 19900 }).expect(201);

    // Cross-account read/edit/delete attempts must fail
    await bravo.agent.put(`/api/links/${aLink.body.link.id}`).send({ title: 'Hacked' }).expect(404);
    await charlie.agent.delete(`/api/links/${bLink.body.link.id}`).expect(404);
    await charlie.agent.put(`/api/products/${aProd.body.product.id}`).send({ title: 'Stolen' }).expect(404);
    await alpha.agent.delete(`/api/products/${bProd.body.product.id}`).expect(404);

    // Each creator sees only their own data in export
    const alphaExport = await alpha.agent.get('/api/auth/export').expect(200);
    expect(alphaExport.body.user.email).toBe('alpha@test.local');
    expect(alphaExport.body.links).toHaveLength(1);
    expect(alphaExport.body.links[0].id).toBe(aLink.body.link.id);
    expect(alphaExport.body.products).toHaveLength(1);

    const charlieExport = await charlie.agent.get('/api/auth/export').expect(200);
    expect(charlieExport.body.links).toHaveLength(1);
    expect(charlieExport.body.links[0].id).toBe(cLink.body.link.id);
    expect(charlieExport.body.products).toHaveLength(0);

    // Account deletion requires DELETE + valid password
    await bravo.agent.delete('/api/auth/account').send({ confirmation: 'NO', password: 'password123' }).expect(422);
    await bravo.agent.delete('/api/auth/account').send({ confirmation: 'DELETE', password: 'wrongpass' }).expect(401);
    await bravo.agent.delete('/api/auth/account').send({ confirmation: 'DELETE', password: 'password123' }).expect(204);

    // Bravo session is now invalid, while Alpha and Charlie remain untouched
    await bravo.agent.get('/api/auth/me').expect(401);
    const aLinksAfter = await alpha.agent.get('/api/links').expect(200);
    expect(aLinksAfter.body.links).toHaveLength(1);
    const cLinksAfter = await charlie.agent.get('/api/links').expect(200);
    expect(cLinksAfter.body.links).toHaveLength(1);
  });
});
