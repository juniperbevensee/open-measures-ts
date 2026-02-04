/**
 * Open Measures TypeScript Client
 *
 * A TypeScript library for interacting with the Open Measures API,
 * providing access to social media data for research and analysis.
 *
 * @packageDocumentation
 */

// Client
export {
  OpenMeasuresClient,
  OpenMeasuresError,
  createClient,
  type OpenMeasuresConfig,
  type ApiTier,
} from './client';

// Types - Enums
export {
  Site,
  ActorSite,
  QueryType,
  Interval,
  MediaType,
  CrawlRequestType,
  DataType,
  AttachmentType,
  ContextType,
  EnrichmentType,
  EnrichmentService,
  Source,
} from './types/enums';

// Types - Schemas
export type {
  EmailSchema,
  UrlSchema,
  StatSchema,
  SiteLabelSchema,
  OpenMeasuresLabel,
  OpenMeasuresMetaSchema,
  EnrichmentSchema,
  AttachmentSchema,
  ActorSchema,
  ContextSchema,
  HashtagSchema,
  RootPostSchema,
  ThreadSchema,
  ParentSchema,
  OpenMeasuresExtractionsSchema,
  OpenMeasuresMediaSchema,
  StandardSchema,
  StandardHit,
} from './types/schemas';

// Types - Request Parameters
export type {
  ContentParams,
  TimeseriesParams,
  ActivityParams,
  ActorsParams,
  MediaParams,
  GetCrawlRequestsParams,
  CreateCrawlRequestParams,
  UpdateCrawlRequestParams,
  RequestTelegramChannelParams,
  RequestWhatsAppChannelParams,
  RequestProfileParams,
  RequestKeywordParams,
  QueryGenerateParams,
  QueryAugmentParams,
  GetAccessTokenParams,
} from './types/requests';

// Types - Responses
export type {
  ContentResponse,
  TimeseriesResponse,
  TimeseriesBucket,
  TimeseriesAggregations,
  ChangepointData,
  ActivityResponse,
  ActivityBucket,
  ActorsResponse,
  MediaResponse,
  QuotaResponse,
  QueryGenerationResponse,
  QueryAugmentationResponse,
  AccessTokenResponse,
  CrawlRequest,
  CrawlRequestsResponse,
  ShardInfo,
  HitsContainer,
  ApiError,
  ValidationError,
} from './types/responses';
