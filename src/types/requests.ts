import type {
  ActorSite,
  CrawlRequestType,
  Interval,
  MediaType,
  QueryType,
  Site,
} from './enums';

/**
 * Parameters for content search via client.content()
 *
 * @example
 * ```typescript
 * // Basic search
 * const results = await client.content({
 *   term: 'climate change',
 *   site: Site.TELEGRAM,
 *   limit: 100,
 * });
 *
 * // Advanced search with date range and standard fields
 * const results = await client.content({
 *   term: 'election AND fraud',
 *   site: [Site.TELEGRAM, Site.GAB],
 *   querytype: QueryType.BOOLEAN_CONTENT,
 *   standard_fields: true,
 *   since: '2024-01-01',
 *   until: '2024-06-01',
 *   limit: 1000,
 * });
 *
 * // Pagination using search_after from previous response
 * const page2 = await client.content({
 *   term: 'climate change',
 *   site: Site.TELEGRAM,
 *   search_after: results.search_after,
 * });
 * ```
 */
export interface ContentParams {
  /**
   * Search query string. Supports boolean operators (AND, OR, NOT) when
   * querytype is BOOLEAN_CONTENT. Supports Elasticsearch query syntax
   * when querytype is QUERY_STRING.
   * @example 'climate change'
   * @example 'election AND (fraud OR stolen)'
   * @example 'actor.username:elonmusk' // with QUERY_STRING
   */
  term?: string;

  /**
   * Type of query to run.
   * - BOOLEAN_CONTENT: Boolean logic over primary text field (default)
   * - QUERY_STRING: Elasticsearch syntax over specified/all fields
   * @default QueryType.BOOLEAN_CONTENT
   */
  querytype?: QueryType;

  /**
   * Use standardized field names across all sources. When true, results
   * use consistent fields like `text`, `actor.username`, `context.username`.
   * When false, results use platform-specific field names.
   * @default false
   */
  standard_fields?: boolean;

  /**
   * Platform(s) to search. Can be a single site or array of sites.
   * Each site in an array counts as one API credit.
   * @example Site.TELEGRAM
   * @example [Site.TELEGRAM, Site.GAB, Site.PARLER]
   * @default Site.TELEGRAM
   */
  site?: Site | Site[];

  /**
   * Start date filter. Content posted on or after this datetime.
   * Accepts ISO 8601 string or JavaScript Date object.
   * @example '2024-01-01'
   * @example '2024-01-01T00:00:00Z'
   * @example new Date('2024-01-01')
   */
  since?: string | Date;

  /**
   * End date filter. Content posted before this datetime.
   * Accepts ISO 8601 string or JavaScript Date object.
   * @example '2024-06-01'
   */
  until?: string | Date;

  /**
   * Sort order. When true, sorts from newest to oldest.
   * @default false (oldest to newest)
   */
  sortdesc?: boolean;

  /**
   * Number of results to return per request.
   * Maximum 10,000 normally, or 1,000 if returnmedia=true.
   * Use search_after for pagination beyond this limit.
   * @default 10
   */
  limit?: number;

  /**
   * Pagination cursor for single-site queries. Use the `search_after`
   * value from the previous response to get the next page.
   * @example '2024-01-15T12:00:00.000000+00:00__123456'
   */
  search_after?: string;

  /**
   * Pagination cursors for multi-site queries. JSON string mapping
   * site names to their search_after values.
   * @example '{"telegram": "2024-01-15...__123", "gab": "2024-01-15...__456"}'
   */
  multi_site_search_after?: string;

  /**
   * Filter to only return documents that have downloaded media content.
   * Note: Use returnmedia=true to get the actual media URLs.
   * @default false
   */
  media?: boolean;

  /**
   * Include media download URLs in the `openmeasures_media_url` field.
   * Warning: This is slower and limits results to max 1,000.
   * @default false
   */
  returnmedia?: boolean;

  /**
   * Include thumbnail URLs in the `openmeasures_thumbnail_url` field.
   * Warning: This is slower and limits results to max 1,000.
   * @default false
   */
  returnthumbnails?: boolean;

  /**
   * Perceptual hash for reverse image search. Find content with
   * visually similar images to the provided hash.
   */
  phash?: string;

  /**
   * Hamming distance threshold for perceptual hash matching.
   * Lower values = more similar images. Range 0-256.
   * @default 5
   */
  phash_threshold?: number;

  /**
   * @deprecated Use querytype parameter instead
   */
  esquery?: boolean;

  /**
   * Filter by label UUIDs. Only return content with these labels.
   * Maximum 10 labels.
   */
  label_ids?: string[];

  /**
   * Include label metadata in response under openmeasures_meta.labels
   * @default false
   */
  return_labels?: boolean;
}

/**
 * Parameters for timeseries aggregation via client.timeseries()
 *
 * Returns counts of matching content over time, useful for trend analysis.
 *
 * @example
 * ```typescript
 * const timeseries = await client.timeseries({
 *   term: 'bitcoin',
 *   site: Site.TELEGRAM,
 *   interval: Interval.DAY,
 *   since: '2024-01-01',
 *   until: '2024-06-01',
 * });
 *
 * // Access the time buckets
 * for (const bucket of timeseries.aggregations.over_time?.buckets ?? []) {
 *   console.log(`${bucket.key_as_string}: ${bucket.doc_count} posts`);
 * }
 * ```
 */
export interface TimeseriesParams {
  /** Search query (required). Same syntax as ContentParams.term */
  term: string;

  /**
   * Type of query to run.
   * @default QueryType.BOOLEAN_CONTENT
   */
  querytype?: QueryType;

  /** Use standardized field names across all sources */
  standard_fields?: boolean;

  /**
   * Platform to search. Unlike content(), only single site supported.
   * @default Site.TELEGRAM
   */
  site?: Site;

  /**
   * Time interval for aggregating data points.
   * @default Interval.DAY
   */
  interval?: Interval;

  /**
   * Enable changepoint detection to identify significant shifts in the data.
   * Results appear in aggregations.changepoints
   * @default false
   */
  changepoint?: boolean;

  /** Start datetime filter (ISO 8601 string or Date) */
  since?: string | Date;

  /** End datetime filter (ISO 8601 string or Date) */
  until?: string | Date;

  /** Perceptual hash for reverse image search */
  phash?: string;

  /** Hamming distance threshold for phash (0-256) @default 5 */
  phash_threshold?: number;

  /** @deprecated Use querytype instead */
  esquery?: boolean;

  /** Filter by label UUIDs (max 10) */
  label_ids?: string[];
}

/**
 * Parameters for activity aggregation via client.activity()
 *
 * Aggregates content by a field to find top users, channels, hashtags, etc.
 *
 * @example
 * ```typescript
 * // Find top channels posting about a topic
 * const activity = await client.activity({
 *   term: 'cryptocurrency',
 *   site: Site.TELEGRAM,
 *   agg_by: 'context.username',  // or 'channelusername' without standard_fields
 *   aggregation_size: 20,
 * });
 *
 * for (const bucket of activity.aggregations.agg?.buckets ?? []) {
 *   console.log(`${bucket.key}: ${bucket.doc_count} posts`);
 * }
 *
 * // Find top users with standard fields
 * const topUsers = await client.activity({
 *   term: 'news',
 *   site: Site.GAB,
 *   standard_fields: true,
 *   agg_by: 'actor.username',
 *   aggregation_size: 10,
 * });
 * ```
 */
export interface ActivityParams {
  /** Search query (required). Same syntax as ContentParams.term */
  term: string;

  /** Type of query to run. @default QueryType.BOOLEAN_CONTENT */
  querytype?: QueryType;

  /** Use standardized field names. Affects which field names to use in agg_by */
  standard_fields?: boolean;

  /** Platform to search @default Site.TELEGRAM */
  site?: Site;

  /**
   * Field to aggregate by. Common fields:
   * - With standard_fields=true: 'actor.username', 'context.username', 'context.name'
   * - Telegram without standard_fields: 'channelusername', 'fromusername'
   * - Gab: 'user.username', 'group.title'
   */
  agg_by?: string;

  /**
   * Number of aggregation buckets to return.
   * @default 10
   * @max 100
   */
  aggregation_size?: number;

  /** Start datetime filter */
  since?: string | Date;

  /** End datetime filter */
  until?: string | Date;

  /** Perceptual hash for reverse image search */
  phash?: string;

  /** Hamming distance threshold for phash @default 5 */
  phash_threshold?: number;

  /** @deprecated Use querytype instead */
  esquery?: boolean;

  /** Filter by label UUIDs (max 10) */
  label_ids?: string[];
}

/**
 * Parameters for actor/profile search via client.actors() (Pro API)
 *
 * Search for user profiles, channels, and groups across platforms.
 * Returns profile metadata including follower counts, bios, and contact info.
 *
 * @example
 * ```typescript
 * // Search for Telegram channels by name
 * const channels = await client.actors({
 *   term: 'news',
 *   site: ActorSite.TELEGRAM_CHANNEL,
 *   limit: 50,
 * });
 *
 * for (const actor of channels.results) {
 *   console.log(actor.username, actor.stats?.followers);
 * }
 *
 * // Full search with Lucene syntax
 * const users = await client.actors({
 *   term: 'description:crypto AND stats.followers:>1000',
 *   site: ActorSite.GAB_USER,
 *   fullsearch: true,
 * });
 * ```
 */
export interface ActorsParams {
  /**
   * Search query. By default searches username/name fields.
   * With fullsearch=true, supports Lucene query syntax over all fields.
   */
  term: string;

  /**
   * Enable full search mode with Lucene query string syntax.
   * Allows searching specific fields like description, stats, etc.
   * Warning: Can be slow.
   * @default false
   */
  fullsearch?: boolean;

  /**
   * Use standardized field names in fullsearch queries.
   * Warning: Can be slow.
   * @default false
   */
  standard_fields?: boolean;

  /** Include label information in response @default false */
  return_labels?: boolean;

  /**
   * Actor type to search. Use ActorSite enum values.
   * @example ActorSite.TELEGRAM_CHANNEL
   * @example ActorSite.GAB_USER
   * @default ActorSite.TELEGRAM_CHANNEL
   */
  site?: ActorSite;

  /**
   * Number of results to return.
   * @default 10
   * @max 10000
   */
  limit?: number;

  /**
   * Pagination token from previous response's search_after field.
   */
  search_after?: string | number;
}

/**
 * Parameters for media retrieval
 */
export interface MediaParams {
  /** Type of media to retrieve */
  media_type?: MediaType;
  /** Hash of media object */
  media_hash?: string;
  /** Source platform */
  site?: Site;
}

/**
 * Parameters for searching/listing crawl requests via client.getCrawlRequests() or client.searchCrawlRequests()
 *
 * @example
 * ```typescript
 * // List all telegram channel crawl requests
 * const crawls = await client.getCrawlRequests({
 *   crawl_type: CrawlRequestType.TELEGRAM,
 *   limit: 100,
 * });
 *
 * // Search for specific crawls by filter
 * const filtered = await client.searchCrawlRequests({
 *   crawl_type: CrawlRequestType.KEYWORD,
 *   crawl_filter: 'election',
 *   sources: 'telegram,gab',
 * });
 * ```
 */
export interface GetCrawlRequestsParams {
  /**
   * Type of crawl to list/search.
   * - KEYWORD: Keyword monitoring requests
   * - PROFILE: Profile crawl requests
   * - TELEGRAM: Telegram channel requests
   * - WHATSAPP: WhatsApp channel requests
   * - CHANNEL: General channel requests
   */
  crawl_type: CrawlRequestType;

  /** Page number for pagination (starts at 1) @default 1 */
  page_number?: number;

  /**
   * Filter string to search crawl requests.
   * Searches across relevant fields like keyword, channel name, profile name.
   */
  crawl_filter?: string;

  /**
   * Filter by source platforms (comma-separated).
   * @example 'telegram'
   * @example 'telegram,gab,parler'
   */
  sources?: string;

  /** Maximum results per page @default 100 @max 1000 */
  limit?: number;
}

/**
 * Parameters for creating crawl request (generic)
 */
export interface CreateCrawlRequestParams {
  /** Type of crawl (required) */
  crawl_type: string;
  /** Telegram or WhatsApp channel */
  channel?: string;
  /** Source platform */
  source?: string;
  /** Data type for profile crawls */
  datatype?: string;
  /** Profile name */
  profile?: string;
  /** Source ID */
  source_id?: string;
  /** Source URL */
  source_url?: string;
  /** Keyword to monitor */
  keyword?: string;
}

/**
 * Parameters for requesting a Telegram channel to be crawled via client.requestTelegramChannel()
 *
 * @example
 * ```typescript
 * await client.requestTelegramChannel({
 *   channel: 'duaborovik',  // Channel username (without @)
 *   collect_media: true,    // Also download images/videos
 * });
 * ```
 */
export interface RequestTelegramChannelParams {
  /**
   * Telegram channel username (without the @ symbol).
   * @example 'durov'
   * @example 'telegram'
   */
  channel: string;

  /**
   * Whether to also collect/download media from the channel.
   * @default false
   */
  collect_media?: boolean;
}

/**
 * Parameters for requesting a WhatsApp channel to be crawled via client.requestWhatsAppChannel()
 *
 * @example
 * ```typescript
 * await client.requestWhatsAppChannel({
 *   channel: 'channel-invite-link-or-id',
 * });
 * ```
 */
export interface RequestWhatsAppChannelParams {
  /** WhatsApp channel identifier or invite link */
  channel: string;
}

/**
 * Parameters for requesting a profile to be crawled via client.requestProfile()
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
 * ```
 */
export interface RequestProfileParams {
  /**
   * Source platform for the profile.
   * @example 'telegram'
   * @example 'gab'
   * @example 'truthsocial'
   */
  source: string;

  /**
   * Profile username or identifier.
   * @example 'elonmusk'
   */
  profile: string;

  /**
   * Type of profile.
   * - 'user': Individual user account
   * - 'channel': Channel (e.g., Telegram channel)
   * - 'group': Group or community
   */
  datatype: 'user' | 'channel' | 'group';

  /** Optional source-specific ID */
  source_id?: string;

  /** Optional URL to the profile */
  source_url?: string;
}

/**
 * Parameters for requesting keyword monitoring via client.requestKeywordMonitoring()
 *
 * @example
 * ```typescript
 * // Monitor a keyword across Telegram
 * await client.requestKeywordMonitoring({
 *   keyword: 'election fraud',
 *   source: 'telegram',
 * });
 * ```
 */
export interface RequestKeywordParams {
  /**
   * Keyword or phrase to monitor.
   * @example 'bitcoin'
   * @example 'election fraud'
   */
  keyword: string;

  /**
   * Source platform to monitor.
   * @example 'telegram'
   * @example 'gab'
   */
  source: string;
}

/**
 * Parameters for updating crawl request
 *
 * @example
 * ```typescript
 * // Disable a crawl
 * await client.updateCrawlRequest({
 *   crawl_type: CrawlRequestType.TELEGRAM,
 *   crawl_id: 'abc123',
 *   crawl_status: false,
 * });
 *
 * // Enable media collection for a telegram crawl
 * await client.updateCrawlRequest({
 *   crawl_type: CrawlRequestType.TELEGRAM,
 *   crawl_id: 'abc123',
 *   media_status: true,
 * });
 * ```
 */
export interface UpdateCrawlRequestParams {
  /** Type of crawl */
  crawl_type: CrawlRequestType;

  /** ID of crawl request to update */
  crawl_id: string;

  /** Enable or disable the crawl */
  crawl_status?: boolean;

  /** Enable or disable media collection (telegram crawls only) */
  media_status?: boolean;
}

/**
 * Parameters for AI query generation
 */
export interface QueryGenerateParams {
  /** Natural language description (required) */
  user_message: string;
  /** AI service to use (e.g., 'claude') */
  service?: string;
}

/**
 * Parameters for AI query augmentation
 */
export interface QueryAugmentParams {
  /** Existing query to refine (required) */
  query: string;
  /** Instructions for refinement (required) */
  instruction: string;
  /** AI service to use */
  service?: string;
}

/**
 * Parameters for access token retrieval
 */
export interface GetAccessTokenParams {
  /** Refresh token (required) */
  refresh_token: string;
}
