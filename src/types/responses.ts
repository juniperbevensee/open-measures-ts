import type { EnrichmentSchema, StandardHit } from './schemas';

/**
 * Response from client.content()
 *
 * Contains search results and pagination information.
 *
 * @example
 * ```typescript
 * const response = await client.content({ term: 'test', site: Site.TELEGRAM });
 *
 * console.log(`Total results: ${response.total_hits}`);
 *
 * // Iterate through results
 * for (const hit of response.results) {
 *   // Access the document data via hit._source
 *   console.log(hit._source.text);           // Post content
 *   console.log(hit._source.created_at);     // Timestamp
 *   console.log(hit._source.actor?.username); // Author (with standard_fields)
 *   console.log(hit._source.context?.name);   // Channel/group name
 *   console.log(hit._source.url);             // Link to original post
 * }
 *
 * // Paginate to next page
 * if (response.search_after) {
 *   const nextPage = await client.content({
 *     term: 'test',
 *     site: Site.TELEGRAM,
 *     search_after: response.search_after,
 *   });
 * }
 * ```
 */
export interface ContentResponse {
  /**
   * Field name used for the created/timestamp field.
   * With standard_fields=true: 'created_at'
   * Without: varies by platform (e.g., 'date' for Telegram)
   */
  created_key: string;

  /**
   * Field name used for the content/text field.
   * With standard_fields=true: 'text'
   * Without: varies by platform (e.g., 'message' for Telegram)
   */
  content_key: string;

  /** Total number of matching documents across all pages */
  total_hits: number;

  /**
   * Pagination cursor for fetching the next page (single-site queries).
   * Pass this value as search_after in your next request.
   * null when no more results.
   */
  search_after?: string | null;

  /**
   * Pagination cursors for multi-site queries.
   * Maps site name to its search_after value.
   * Pass as multi_site_search_after in your next request.
   */
  multi_site_search_after?: Record<string, string> | null;

  /**
   * Array of search result hits. Each hit contains:
   * - _index: Elasticsearch index name
   * - _id: Document ID
   * - _score: Relevance score (null when sorting by date)
   * - _source: The actual document data (StandardSchema)
   */
  results: StandardHit[];
}

/**
 * Shard information
 */
export interface ShardInfo {
  total: number | null;
  successful: number;
  skipped: number;
  failed: number | null;
}

/**
 * Hits container
 */
export interface HitsContainer {
  total: Record<string, unknown>;
  max_score: number | null;
  hits: Record<string, unknown>[];
}

/**
 * Timeseries aggregation bucket
 */
export interface TimeseriesBucket {
  key_as_string: string;
  key: number;
  doc_count: number;
}

/**
 * Changepoint data
 */
export interface ChangepointData {
  indices: number[];
  scores: number[];
}

/**
 * Timeseries aggregations
 */
export interface TimeseriesAggregations {
  over_time?: {
    buckets: TimeseriesBucket[];
  };
  changepoints?: ChangepointData;
  [key: string]: unknown;
}

/**
 * Timeseries response
 */
export interface TimeseriesResponse {
  /** Key of the created field */
  created_key: string;
  /** Query execution time in ms */
  took: number;
  /** Whether query timed out */
  timed_out: boolean;
  /** Shard information */
  _shards: ShardInfo;
  /** Hits */
  hits: HitsContainer;
  /** Aggregations */
  aggregations: TimeseriesAggregations;
}

/**
 * Activity aggregation bucket
 */
export interface ActivityBucket {
  key: string;
  doc_count: number;
}

/**
 * Activity response
 */
export interface ActivityResponse {
  /** Key of the created field */
  created_key: string;
  /** Query execution time */
  took: number;
  /** Whether query timed out */
  timed_out: boolean;
  /** Shard information */
  _shards: ShardInfo;
  /** Hits */
  hits: HitsContainer;
  /** Aggregations */
  aggregations: {
    agg?: {
      doc_count_error_upper_bound: number;
      sum_other_doc_count: number;
      buckets: ActivityBucket[];
    };
    [key: string]: unknown;
  };
}

/**
 * Actor search response
 */
export interface ActorsResponse {
  /** Fields used for search */
  search_fields: string[];
  /** Pagination values */
  search_after: (string | number)[];
  /** Total hits */
  total_hits: number;
  /** Results */
  results: Record<string, unknown>[];
}

/**
 * Media query response
 */
export interface MediaResponse {
  /** Hash of downloaded media */
  _hash?: string | null;
  /** Source media ID */
  source_id: string;
  /** Source media URL */
  source_url: string;
  /** Source filename */
  source_filename?: string | null;
  /** Thumbnail hash */
  thumbnail_hash?: string | null;
  /** Thumbnail URL */
  thumbnail_url?: string | null;
  /** Error message if download failed */
  error?: string | null;
  /** Media enrichments */
  enrichments?: EnrichmentSchema[] | null;
  /** Open Measures media URL */
  openmeasures_media_url?: string | null;
  /** Open Measures thumbnail URL */
  openmeasures_thumbnail_url?: string | null;
  /** Media size in bytes */
  media_size?: number | null;
  /** MIME type */
  mimetype?: string | null;
  /** Duration in seconds */
  media_duration?: number | null;
}

/**
 * Quota information
 */
export interface QuotaResponse {
  /** User's remaining quota */
  remaining?: number;
  /** User's total quota */
  total?: number;
  /** Quota reset date */
  reset_date?: string;
  [key: string]: unknown;
}

/**
 * AI query generation response
 */
export interface QueryGenerationResponse {
  /** Original user prompt */
  prompt: string;
  /** Generated query string */
  generated_query: string;
  /** AI service used */
  service_used: string;
}

/**
 * AI query augmentation response
 */
export interface QueryAugmentationResponse {
  /** Original query */
  original_query: string;
  /** User's instruction */
  instruction: string;
  /** Augmented query */
  augmented_query: string;
  /** AI service used */
  service_used: string;
}

/**
 * Access token response
 */
export interface AccessTokenResponse {
  /** New access token */
  access_token?: string;
  /** Token type */
  token_type?: string;
  /** Expiration time */
  expires_in?: number;
  [key: string]: unknown;
}

/**
 * Crawl request item
 */
export interface CrawlRequest {
  id: string;
  crawl_type: string;
  status: boolean;
  created_at: string;
  updated_at?: string;
  [key: string]: unknown;
}

/**
 * Crawl requests response
 */
export interface CrawlRequestsResponse {
  results: CrawlRequest[];
  page: number;
  total_pages: number;
  total_count: number;
  [key: string]: unknown;
}

/**
 * API error response
 */
export interface ApiError {
  detail?: string | ValidationError[];
  message?: string;
  status_code?: number;
}

/**
 * Validation error detail
 */
export interface ValidationError {
  loc: (string | number)[];
  msg: string;
  type: string;
}
