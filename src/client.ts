import type {
  ActivityParams,
  ActivityResponse,
  ActorsParams,
  ActorsResponse,
  ContentParams,
  ContentResponse,
  CreateCrawlRequestParams,
  CrawlRequestsResponse,
  GetAccessTokenParams,
  GetCrawlRequestsParams,
  MediaParams,
  MediaResponse,
  QueryAugmentationResponse,
  QueryAugmentParams,
  QueryGenerateParams,
  QueryGenerationResponse,
  QuotaResponse,
  RequestKeywordParams,
  RequestProfileParams,
  RequestTelegramChannelParams,
  RequestWhatsAppChannelParams,
  TimeseriesParams,
  TimeseriesResponse,
  UpdateCrawlRequestParams,
  AccessTokenResponse,
} from './types';

/** Helper to convert params to record */
function toRecord(params: object): Record<string, unknown> {
  return params as Record<string, unknown>;
}

/**
 * Configuration options for the Open Measures client
 */
export interface OpenMeasuresConfig {
  /**
   * API key (JWT token) for authenticated requests.
   * Required for Pro API access.
   */
  apiKey?: string;

  /**
   * Base URL for the API.
   * @default 'https://api.openmeasures.io' for public, 'https://pro.api.openmeasures.io' for pro
   */
  baseUrl?: string;

  /**
   * Request timeout in milliseconds.
   * @default 30000
   */
  timeout?: number;

  /**
   * Custom fetch implementation (for testing or environments without native fetch)
   */
  fetch?: typeof fetch;
}

/**
 * API tier
 */
export type ApiTier = 'public' | 'pro';

const PUBLIC_API_URL = 'https://api.openmeasures.io';
const PRO_API_URL = 'https://pro.api.openmeasures.io';

/**
 * Open Measures API Client
 *
 * Provides access to the Open Measures API for searching and analyzing
 * content from various social media and online platforms.
 *
 * @example
 * ```typescript
 * // Public API (rate limited, 6-month delayed data)
 * const publicClient = new OpenMeasuresClient();
 *
 * // Pro API with authentication
 * const proClient = new OpenMeasuresClient({
 *   apiKey: process.env.OPEN_MEASURES_API_KEY,
 * });
 *
 * // Search for content
 * const results = await proClient.content({
 *   term: 'example',
 *   site: 'telegram',
 *   limit: 100,
 * });
 * ```
 */
export class OpenMeasuresClient {
  private readonly apiKey?: string;
  private readonly baseUrl: string;
  private readonly timeout: number;
  private readonly fetchFn: typeof fetch;
  readonly tier: ApiTier;

  constructor(config: OpenMeasuresConfig = {}) {
    this.apiKey = config.apiKey;
    this.timeout = config.timeout ?? 30000;
    this.fetchFn = config.fetch ?? globalThis.fetch;
    this.tier = config.apiKey ? 'pro' : 'public';

    // Set base URL based on tier or explicit config
    if (config.baseUrl) {
      this.baseUrl = config.baseUrl;
    } else {
      this.baseUrl = this.tier === 'pro' ? PRO_API_URL : PUBLIC_API_URL;
    }
  }

  /**
   * Make an authenticated API request
   */
  private async request<T>(
    endpoint: string,
    method: 'GET' | 'POST' = 'GET',
    params?: Record<string, unknown>
  ): Promise<T> {
    const url = new URL(endpoint, this.baseUrl);

    // Add query parameters
    if (params && method === 'GET') {
      for (const [key, value] of Object.entries(params)) {
        if (value === undefined || value === null) continue;

        if (Array.isArray(value)) {
          // Handle array parameters
          for (const item of value) {
            url.searchParams.append(key, String(item));
          }
        } else if (value instanceof Date) {
          url.searchParams.append(key, value.toISOString());
        } else {
          url.searchParams.append(key, String(value));
        }
      }
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (this.apiKey) {
      headers['Authorization'] = `Bearer ${this.apiKey}`;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await this.fetchFn(url.toString(), {
        method,
        headers,
        signal: controller.signal,
        ...(method === 'POST' && params ? { body: JSON.stringify(params) } : {}),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({})) as Record<string, unknown>;
        let message: string;
        if (typeof errorData.detail === 'string') {
          message = errorData.detail;
        } else if (Array.isArray(errorData.detail)) {
          message = errorData.detail.map((e: { msg?: string }) => e.msg || JSON.stringify(e)).join('; ');
        } else if (typeof errorData.message === 'string') {
          message = errorData.message;
        } else {
          message = `HTTP ${response.status}`;
        }
        throw new OpenMeasuresError(message, response.status, errorData);
      }

      return response.json() as Promise<T>;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  /**
   * Search for content across platforms
   *
   * Returns posts, comments, and messages from social media platforms.
   * Supports pagination, filtering, and media retrieval.
   *
   * @example
   * ```typescript
   * const results = await client.content({
   *   term: 'climate change',
   *   site: ['telegram', 'gab'],
   *   since: '2024-01-01',
   *   until: '2024-06-01',
   *   limit: 100,
   *   standard_fields: true,
   * });
   *
   * for (const hit of results.results) {
   *   console.log(hit._source.text);
   * }
   * ```
   */
  async content(params: ContentParams = {}): Promise<ContentResponse> {
    return this.request<ContentResponse>('/content', 'GET', toRecord(params));
  }

  /**
   * Get timeseries data for a search term
   *
   * Returns aggregated counts over time, useful for trend analysis.
   * Optionally includes changepoint detection.
   *
   * @example
   * ```typescript
   * const timeseries = await client.timeseries({
   *   term: 'bitcoin',
   *   site: 'telegram',
   *   interval: 'day',
   *   since: '2024-01-01',
   *   changepoint: true,
   * });
   *
   * for (const bucket of timeseries.aggregations.over_time.buckets) {
   *   console.log(`${bucket.key_as_string}: ${bucket.doc_count}`);
   * }
   * ```
   */
  async timeseries(params: TimeseriesParams): Promise<TimeseriesResponse> {
    return this.request<TimeseriesResponse>('/timeseries', 'GET', toRecord(params));
  }

  /**
   * Get aggregated activity data
   *
   * Aggregate content by a specified field, such as finding
   * the most active users or channels for a search term.
   *
   * @example
   * ```typescript
   * const activity = await client.activity({
   *   term: 'conspiracy',
   *   site: 'telegram',
   *   agg_by: 'context.username',
   *   aggregation_size: 20,
   * });
   *
   * for (const bucket of activity.aggregations.agg.buckets) {
   *   console.log(`${bucket.key}: ${bucket.doc_count} posts`);
   * }
   * ```
   */
  async activity(params: ActivityParams): Promise<ActivityResponse> {
    return this.request<ActivityResponse>('/activity', 'GET', toRecord(params));
  }

  /**
   * Search for actors (users, channels, groups)
   *
   * Find profile information including follower counts, bios,
   * and contact information when available.
   *
   * @example
   * ```typescript
   * const actors = await client.actors({
   *   term: 'news',
   *   site: 'telegram_channel',
   *   limit: 50,
   * });
   *
   * for (const actor of actors.results) {
   *   console.log(actor.username, actor.stats?.followers);
   * }
   * ```
   */
  async actors(params: ActorsParams): Promise<ActorsResponse> {
    return this.request<ActorsResponse>('/actors', 'GET', toRecord(params));
  }

  /**
   * Retrieve media objects
   *
   * Get downloadable URLs for media content (images, videos, etc.)
   * associated with posts.
   *
   * @example
   * ```typescript
   * const media = await client.media({
   *   media_hash: 'abc123...',
   *   site: 'telegram',
   *   media_type: 'media',
   * });
   *
   * console.log(media.openmeasures_media_url);
   * ```
   */
  async media(params: MediaParams = {}): Promise<MediaResponse> {
    return this.request<MediaResponse>('/media', 'GET', toRecord(params));
  }

  /**
   * Get current API quota information (Pro API only)
   *
   * @example
   * ```typescript
   * const quota = await client.quota();
   * console.log(`Remaining: ${quota.remaining}/${quota.total}`);
   * ```
   */
  async quota(): Promise<QuotaResponse> {
    this.requirePro('quota');
    return this.request<QuotaResponse>('/quota', 'GET');
  }

  /**
   * Get a new access token using a refresh token (Pro API only)
   */
  async getAccessToken(params: GetAccessTokenParams): Promise<AccessTokenResponse> {
    this.requirePro('getAccessToken');
    return this.request<AccessTokenResponse>('/get_access_token', 'GET', toRecord(params));
  }

  /**
   * Get crawl requests (Pro API only)
   *
   * Retrieve existing crawl requests for monitoring keywords,
   * profiles, or channels.
   */
  async getCrawlRequests(params: GetCrawlRequestsParams): Promise<CrawlRequestsResponse> {
    this.requirePro('getCrawlRequests');
    return this.request<CrawlRequestsResponse>('/get_crawl_requests', 'GET', toRecord(params));
  }

  /**
   * Create a new crawl request (Pro API only)
   *
   * Request monitoring of a keyword, profile, or channel.
   */
  async createCrawlRequest(params: CreateCrawlRequestParams): Promise<Record<string, unknown>> {
    this.requirePro('createCrawlRequest');
    return this.request<Record<string, unknown>>('/crawl_request', 'POST', toRecord(params));
  }

  /**
   * Update an existing crawl request (Pro API only)
   *
   * Enable/disable crawling or media collection.
   */
  async updateCrawlRequest(params: UpdateCrawlRequestParams): Promise<Record<string, unknown>> {
    this.requirePro('updateCrawlRequest');
    return this.request<Record<string, unknown>>('/update_crawl_request', 'POST', toRecord(params));
  }

  /**
   * Search crawl requests with filtering (Pro API only)
   *
   * Convenience method for searching through existing crawl requests.
   *
   * @example
   * ```typescript
   * // Search for telegram channel crawls containing "news"
   * const crawls = await client.searchCrawlRequests({
   *   crawl_type: CrawlRequestType.TELEGRAM,
   *   crawl_filter: 'news',
   * });
   *
   * // Search keyword monitors on multiple platforms
   * const keywords = await client.searchCrawlRequests({
   *   crawl_type: CrawlRequestType.KEYWORD,
   *   crawl_filter: 'election',
   *   sources: 'telegram,gab',
   * });
   *
   * for (const crawl of crawls.results) {
   *   console.log(crawl.id, crawl.status);
   * }
   * ```
   */
  async searchCrawlRequests(params: GetCrawlRequestsParams): Promise<CrawlRequestsResponse> {
    this.requirePro('searchCrawlRequests');
    return this.request<CrawlRequestsResponse>('/get_crawl_requests', 'GET', toRecord(params));
  }

  /**
   * Request a Telegram channel to be crawled (Pro API only)
   *
   * Submit a request for Open Measures to start collecting data from
   * a Telegram channel.
   *
   * @example
   * ```typescript
   * // Request a channel to be crawled
   * await client.requestTelegramChannel({
   *   channel: 'durov',
   * });
   *
   * // Request with media collection enabled
   * await client.requestTelegramChannel({
   *   channel: 'raborb',
   *   collect_media: true,
   * });
   * ```
   */
  async requestTelegramChannel(params: RequestTelegramChannelParams): Promise<Record<string, unknown>> {
    this.requirePro('requestTelegramChannel');
    return this.request<Record<string, unknown>>('/crawl_request', 'POST', {
      crawl_type: 'telegram',
      channel: params.channel,
      // Note: media_status might need to be set via updateCrawlRequest after creation
    });
  }

  /**
   * Request a WhatsApp channel to be crawled (Pro API only)
   *
   * Submit a request for Open Measures to start collecting data from
   * a WhatsApp channel.
   *
   * @example
   * ```typescript
   * await client.requestWhatsAppChannel({
   *   channel: 'channel-id-or-link',
   * });
   * ```
   */
  async requestWhatsAppChannel(params: RequestWhatsAppChannelParams): Promise<Record<string, unknown>> {
    this.requirePro('requestWhatsAppChannel');
    return this.request<Record<string, unknown>>('/crawl_request', 'POST', {
      crawl_type: 'whatsapp',
      channel: params.channel,
    });
  }

  /**
   * Request a profile to be crawled (Pro API only)
   *
   * Submit a request for Open Measures to collect profile information
   * for a user, channel, or group.
   *
   * @example
   * ```typescript
   * // Request a Gab user profile
   * await client.requestProfile({
   *   source: 'gab',
   *   profile: 'username',
   *   datatype: 'user',
   * });
   *
   * // Request a Telegram channel profile
   * await client.requestProfile({
   *   source: 'telegram',
   *   profile: 'channelname',
   *   datatype: 'channel',
   * });
   *
   * // Request with additional metadata
   * await client.requestProfile({
   *   source: 'truthsocial',
   *   profile: 'realDonaldTrump',
   *   datatype: 'user',
   *   source_url: 'https://truthsocial.com/@realDonaldTrump',
   * });
   * ```
   */
  async requestProfile(params: RequestProfileParams): Promise<Record<string, unknown>> {
    this.requirePro('requestProfile');
    return this.request<Record<string, unknown>>('/crawl_request', 'POST', {
      crawl_type: 'profile',
      source: params.source,
      profile: params.profile,
      datatype: params.datatype,
      source_id: params.source_id,
      source_url: params.source_url,
    });
  }

  /**
   * Request keyword monitoring (Pro API only)
   *
   * Submit a request for Open Measures to monitor a keyword or phrase
   * on a specific platform.
   *
   * @example
   * ```typescript
   * // Monitor for "bitcoin" on Telegram
   * await client.requestKeywordMonitoring({
   *   keyword: 'bitcoin',
   *   source: 'telegram',
   * });
   *
   * // Monitor a phrase on Gab
   * await client.requestKeywordMonitoring({
   *   keyword: 'election fraud',
   *   source: 'gab',
   * });
   * ```
   */
  async requestKeywordMonitoring(params: RequestKeywordParams): Promise<Record<string, unknown>> {
    this.requirePro('requestKeywordMonitoring');
    return this.request<Record<string, unknown>>('/crawl_request', 'POST', {
      crawl_type: 'keyword',
      keyword: params.keyword,
      source: params.source,
    });
  }

  /**
   * Generate a query from natural language (Pro API only)
   *
   * Use AI to convert a natural language description into
   * a proper search query.
   *
   * @example
   * ```typescript
   * const result = await client.queryGenerate({
   *   user_message: 'Find posts about election fraud from verified accounts',
   * });
   * console.log(result.generated_query);
   * ```
   */
  async queryGenerate(params: QueryGenerateParams): Promise<QueryGenerationResponse> {
    this.requirePro('queryGenerate');
    return this.request<QueryGenerationResponse>('/ai/query-generate', 'POST', toRecord(params));
  }

  /**
   * Augment an existing query with AI (Pro API only)
   *
   * Refine or modify an existing query based on instructions.
   *
   * @example
   * ```typescript
   * const result = await client.queryAugment({
   *   query: 'election fraud',
   *   instruction: 'Add terms for ballot tampering and exclude retweets',
   * });
   * console.log(result.augmented_query);
   * ```
   */
  async queryAugment(params: QueryAugmentParams): Promise<QueryAugmentationResponse> {
    this.requirePro('queryAugment');
    return this.request<QueryAugmentationResponse>('/ai/query-augment', 'POST', toRecord(params));
  }

  /**
   * Helper to iterate through all pages of content results
   *
   * @example
   * ```typescript
   * for await (const hit of client.contentIterator({
   *   term: 'example',
   *   site: 'telegram',
   *   limit: 1000,
   * })) {
   *   console.log(hit._source.text);
   * }
   * ```
   */
  async *contentIterator(params: ContentParams) {
    let searchAfter: string | undefined;

    while (true) {
      const response = await this.content({
        ...params,
        search_after: searchAfter,
      });

      for (const hit of response.results) {
        yield hit;
      }

      if (!response.search_after || response.results.length === 0) {
        break;
      }

      searchAfter = response.search_after;
    }
  }

  /**
   * Ensure the client has Pro API access
   */
  private requirePro(method: string): void {
    if (this.tier !== 'pro') {
      throw new OpenMeasuresError(
        `${method}() requires Pro API access. Initialize the client with an apiKey.`,
        403
      );
    }
  }
}

/**
 * Custom error class for Open Measures API errors
 */
export class OpenMeasuresError extends Error {
  constructor(
    message: string,
    public readonly statusCode?: number,
    public readonly response?: unknown
  ) {
    super(message);
    this.name = 'OpenMeasuresError';
  }
}

/**
 * Create a new Open Measures client
 *
 * @example
 * ```typescript
 * const client = createClient({ apiKey: 'your-api-key' });
 * ```
 */
export function createClient(config?: OpenMeasuresConfig): OpenMeasuresClient {
  return new OpenMeasuresClient(config);
}
