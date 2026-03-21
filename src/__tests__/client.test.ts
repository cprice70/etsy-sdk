import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { EtsyClient } from '../client.js';

describe('EtsyClient', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('constructs with partial config', () => {
    const client = new EtsyClient({
      clientId: 'test-client',
      apiKey: 'test-key',
      sharedSecret: 'test-secret',
      accessToken: 'token123'
    });

    expect(client).toBeDefined();
  });

  it('handles GET requests', async () => {
    const client = new EtsyClient({
      clientId: 'test-client',
      accessToken: 'token123'
    });

    global.fetch = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ listing_id: 123 })
    } as Response));

    const result = await client.call('GET', '/application/listings/123', {});
    expect(result).toEqual({ listing_id: 123 });
  });

  it('builds headers with Bearer token', async () => {
    const client = new EtsyClient({
      clientId: 'test-client',
      accessToken: 'mytoken'
    });

    global.fetch = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({})
    } as Response));

    await client.call('GET', '/listings', {});

    expect(global.fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        headers: expect.objectContaining({
          'Authorization': 'Bearer mytoken'
        })
      })
    );
  });

  it('builds headers with x-api-key (keystring format)', async () => {
    const client = new EtsyClient({
      clientId: 'test-client',
      apiKey: 'mykey',
      sharedSecret: 'mysecret'
    });

    global.fetch = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({})
    } as Response));

    await client.call('GET', '/listings', {});

    expect(global.fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        headers: expect.objectContaining({
          'x-api-key': 'mykey:mysecret'
        })
      })
    );
  });

  it('builds headers with x-api-key (api key only)', async () => {
    const client = new EtsyClient({
      clientId: 'test-client',
      apiKey: 'mykey'
    });

    global.fetch = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({})
    } as Response));

    await client.call('GET', '/listings', {});

    expect(global.fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        headers: expect.objectContaining({
          'x-api-key': 'mykey'
        })
      })
    );
  });

  it('handles POST requests with body', async () => {
    const client = new EtsyClient({
      clientId: 'test-client',
      accessToken: 'token123'
    });

    global.fetch = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ success: true })
    } as Response));

    const result = await client.call('POST', '/listings', {
      body: { title: 'My Listing' }
    });

    expect(result).toEqual({ success: true });
    expect(global.fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ title: 'My Listing' }),
        headers: expect.objectContaining({
          'Content-Type': 'application/json'
        })
      })
    );
  });

  it('handles PATCH requests', async () => {
    const client = new EtsyClient({
      clientId: 'test-client',
      accessToken: 'token123'
    });

    global.fetch = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ updated: true })
    } as Response));

    const result = await client.call('PATCH', '/listings/123', {
      body: { title: 'Updated' }
    });

    expect(result).toEqual({ updated: true });
    expect(global.fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        method: 'PATCH'
      })
    );
  });

  it('handles DELETE requests', async () => {
    const client = new EtsyClient({
      clientId: 'test-client',
      accessToken: 'token123'
    });

    global.fetch = vi.fn(async () => ({
      ok: true,
      status: 204
    } as Response));

    const result = await client.call('DELETE', '/listings/123', {});

    expect(result).toEqual({});
    expect(global.fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        method: 'DELETE'
      })
    );
  });

  it('handles 204 No Content', async () => {
    const client = new EtsyClient({
      clientId: 'test-client',
      accessToken: 'token123'
    });

    global.fetch = vi.fn(async () => ({
      ok: true,
      status: 204
    } as Response));

    const result = await client.call('DELETE', '/listings/123', {});

    expect(result).toEqual({});
  });

  it('includes query parameters in URL', async () => {
    const client = new EtsyClient({
      clientId: 'test-client',
      accessToken: 'token123'
    });

    global.fetch = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({})
    } as Response));

    await client.call('GET', '/listings', {
      query: { limit: '10', sort: 'created' }
    });

    const callUrl = (global.fetch as any).mock.calls[0][0];
    expect(callUrl).toContain('limit=10');
    expect(callUrl).toContain('sort=created');
  });

  it('throws error on non-200 status without oauth option', async () => {
    const client = new EtsyClient({
      clientId: 'test-client',
      accessToken: 'token123'
    });

    global.fetch = vi.fn(async () => ({
      ok: false,
      status: 404,
      json: async () => ({ error: 'Not found' })
    } as Response));

    await expect(
      client.call('GET', '/listings/999', {})
    ).rejects.toThrow('HTTP 404: Not found');
  });

  it('throws error when oauth required but no access token', async () => {
    const client = new EtsyClient({
      clientId: 'test-client'
    });

    await expect(
      client.call('GET', '/listings', { oauth: true })
    ).rejects.toThrow('This command requires OAuth');
  });

  it('proactively refreshes token when < 60s to expiry', async () => {
    const now = Math.floor(Date.now() / 1000);
    const expiresAt = now + 30; // 30 seconds from now

    const client = new EtsyClient({
      clientId: 'test-client',
      accessToken: 'oldtoken',
      refreshToken: 'refresh123',
      accessTokenExpiresAt: expiresAt
    });

    global.fetch = vi.fn(async (url, init) => {
      const urlStr = typeof url === 'string' ? url : url.toString();

      // Token refresh request
      if (urlStr.includes('oauth/token')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            access_token: 'newtoken',
            refresh_token: 'refresh123',
            expires_in: 3600
          })
        } as Response;
      }

      // API request
      return {
        ok: true,
        status: 200,
        json: async () => ({ result: 'success' })
      } as Response;
    });

    const result = await client.call('GET', '/listings', {});

    expect(result).toEqual({ result: 'success' });
    // Should have called fetch twice: once for token refresh, once for API call
    expect(global.fetch).toHaveBeenCalledTimes(2);
    // First call should be to token endpoint
    expect((global.fetch as any).mock.calls[0][0]).toContain('oauth/token');
  });

  it('does not proactively refresh if token expires_at env var is set', async () => {
    const now = Math.floor(Date.now() / 1000);
    const expiresAt = now + 30; // 30 seconds from now

    const client = new EtsyClient({
      clientId: 'test-client',
      accessToken: 'oldtoken',
      refreshToken: 'refresh123',
      accessTokenExpiresAt: expiresAt
    });

    const originalEnv = process.env.ETSY_ACCESS_TOKEN;
    process.env.ETSY_ACCESS_TOKEN = 'envtoken';

    global.fetch = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ result: 'success' })
    } as Response));

    await client.call('GET', '/listings', {});

    expect(global.fetch).toHaveBeenCalledTimes(1);

    if (originalEnv) {
      process.env.ETSY_ACCESS_TOKEN = originalEnv;
    } else {
      delete process.env.ETSY_ACCESS_TOKEN;
    }
  });

  it('reactively refreshes token on 401 and retries request', async () => {
    const client = new EtsyClient({
      clientId: 'test-client',
      accessToken: 'oldtoken',
      refreshToken: 'refresh123',
      accessTokenExpiresAt: Math.floor(Date.now() / 1000) + 3600
    });

    let callCount = 0;

    global.fetch = vi.fn(async (url, init) => {
      const urlStr = typeof url === 'string' ? url : url.toString();

      // Token refresh request
      if (urlStr.includes('oauth/token')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            access_token: 'newtoken',
            refresh_token: 'refresh123',
            expires_in: 3600
          })
        } as Response;
      }

      // API request - first call returns 401, second returns 200
      callCount++;
      if (callCount === 1) {
        return {
          ok: false,
          status: 401,
          json: async () => ({ error: 'Unauthorized' })
        } as Response;
      }

      return {
        ok: true,
        status: 200,
        json: async () => ({ result: 'success' })
      } as Response;
    });

    const result = await client.call('GET', '/listings', {});

    expect(result).toEqual({ result: 'success' });
    // Should have called fetch 3 times: API (401), token refresh, API (200)
    expect(global.fetch).toHaveBeenCalledTimes(3);
  });

  it('includes error message from response body on error', async () => {
    const client = new EtsyClient({
      clientId: 'test-client',
      accessToken: 'token123'
    });

    global.fetch = vi.fn(async () => ({
      ok: false,
      status: 400,
      json: async () => ({ message: 'Bad request details' })
    } as Response));

    await expect(
      client.call('GET', '/listings', {})
    ).rejects.toThrow('HTTP 400: Bad request details');
  });

  it('handles error response without body', async () => {
    const client = new EtsyClient({
      clientId: 'test-client',
      accessToken: 'token123'
    });

    global.fetch = vi.fn(async () => ({
      ok: false,
      status: 500,
      json: async () => { throw new Error('not json'); }
    } as Response));

    await expect(
      client.call('GET', '/listings', {})
    ).rejects.toThrow('HTTP 500');
  });
});
