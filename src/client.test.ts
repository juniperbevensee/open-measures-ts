import { describe, it, expect, vi, beforeEach } from 'vitest';
import { OpenMeasuresClient, OpenMeasuresError, createClient } from './client';
import { Site, QueryType, Interval } from './types';

describe('OpenMeasuresClient', () => {
  describe('constructor', () => {
    it('should create a public client when no API key provided', () => {
      const client = new OpenMeasuresClient();
      expect(client.tier).toBe('public');
    });

    it('should create a pro client when API key provided', () => {
      const client = new OpenMeasuresClient({ apiKey: 'test-key' });
      expect(client.tier).toBe('pro');
    });

    it('should use custom base URL when provided', () => {
      const client = new OpenMeasuresClient({ baseUrl: 'https://custom.api.com' });
      expect(client.tier).toBe('public');
    });
  });

  describe('createClient', () => {
    it('should create a client instance', () => {
      const client = createClient();
      expect(client).toBeInstanceOf(OpenMeasuresClient);
    });
  });

  describe('request handling', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let mockFetch: any;

    beforeEach(() => {
      mockFetch = vi.fn();
    });

    it('should make GET requests with query params', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ results: [], total_hits: 0 }),
      });

      const client = new OpenMeasuresClient({ fetch: mockFetch });
      await client.content({ term: 'test', site: Site.TELEGRAM, limit: 10 });

      expect(mockFetch).toHaveBeenCalledTimes(1);
      const [url] = mockFetch.mock.calls[0];
      expect(url).toContain('/content');
      expect(url).toContain('term=test');
      expect(url).toContain('site=telegram');
      expect(url).toContain('limit=10');
    });

    it('should handle array parameters', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ results: [], total_hits: 0 }),
      });

      const client = new OpenMeasuresClient({ fetch: mockFetch });
      await client.content({ term: 'test', site: [Site.TELEGRAM, Site.GAB] });

      const [url] = mockFetch.mock.calls[0];
      expect(url).toContain('site=telegram');
      expect(url).toContain('site=gab');
    });

    it('should include authorization header for pro client', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ results: [], total_hits: 0 }),
      });

      const client = new OpenMeasuresClient({ apiKey: 'my-token', fetch: mockFetch });
      await client.content({ term: 'test' });

      const [, options] = mockFetch.mock.calls[0] as [string, { headers: Record<string, string> }];
      expect(options.headers['Authorization']).toBe('Bearer my-token');
    });

    it('should throw OpenMeasuresError on API error', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 400,
        json: () => Promise.resolve({ detail: 'Bad request' }),
      });

      const client = new OpenMeasuresClient({ fetch: mockFetch });

      await expect(client.content({ term: 'test' })).rejects.toThrow(OpenMeasuresError);
      await expect(client.content({ term: 'test' })).rejects.toMatchObject({
        statusCode: 400,
      });
    });
  });

  describe('Pro API methods', () => {
    it('should throw error when calling pro methods without API key', async () => {
      const client = new OpenMeasuresClient();

      await expect(client.quota()).rejects.toThrow('requires Pro API access');
      await expect(client.queryGenerate({ user_message: 'test' })).rejects.toThrow(
        'requires Pro API access'
      );
    });
  });

  describe('contentIterator', () => {
    it('should iterate through paginated results', async () => {
      const mockFetch = vi.fn();
      mockFetch
        .mockResolvedValueOnce({
          ok: true,
          json: () =>
            Promise.resolve({
              results: [{ _id: '1' }, { _id: '2' }],
              search_after: 'token1',
              total_hits: 4,
            }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () =>
            Promise.resolve({
              results: [{ _id: '3' }, { _id: '4' }],
              search_after: null,
              total_hits: 4,
            }),
        });

      const client = new OpenMeasuresClient({ fetch: mockFetch });
      const results = [];

      for await (const hit of client.contentIterator({ term: 'test' })) {
        results.push(hit);
      }

      expect(results).toHaveLength(4);
      expect(mockFetch).toHaveBeenCalledTimes(2);
    });
  });
});

describe('OpenMeasuresError', () => {
  it('should create error with message and status code', () => {
    const error = new OpenMeasuresError('Test error', 404);
    expect(error.message).toBe('Test error');
    expect(error.statusCode).toBe(404);
    expect(error.name).toBe('OpenMeasuresError');
  });

  it('should include response data', () => {
    const response = { detail: 'Not found' };
    const error = new OpenMeasuresError('Test error', 404, response);
    expect(error.response).toEqual(response);
  });
});

describe('Type exports', () => {
  it('should export Site enum values', () => {
    expect(Site.TELEGRAM).toBe('telegram');
    expect(Site.GAB).toBe('gab');
    expect(Site.FOUR_CHAN).toBe('4chan');
  });

  it('should export QueryType enum values', () => {
    expect(QueryType.BOOLEAN_CONTENT).toBe('boolean_content');
    expect(QueryType.QUERY_STRING).toBe('query_string');
  });

  it('should export Interval enum values', () => {
    expect(Interval.DAY).toBe('day');
    expect(Interval.HOUR).toBe('hour');
    expect(Interval.MONTH).toBe('month');
  });
});
