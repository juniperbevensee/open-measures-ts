import type {
  AttachmentType,
  ContextType,
  DataType,
  EnrichmentService,
  EnrichmentType,
  Source,
} from './enums';

/**
 * Email with metadata
 */
export interface EmailSchema {
  email: string;
  domain?: string | null;
}

/**
 * URL with metadata
 */
export interface UrlSchema {
  url: string;
  type?: string | null;
  domain?: string | null;
}

/**
 * Statistics for content or actors
 */
export interface StatSchema {
  likes?: number | null;
  dislikes?: number | null;
  reshares?: number | null;
  replies?: number | null;
  views?: number | null;
  friends?: number | null;
  followers?: number | null;
  following?: number | null;
  posts?: number | null;
}

/**
 * Site-specific label
 */
export interface SiteLabelSchema {
  label: string;
  value: string | boolean | number;
}

/**
 * Open Measures label
 */
export interface OpenMeasuresLabel {
  id: string;
  name?: string | null;
  description?: string | null;
  path?: string | null;
  color?: string | null;
  is_global?: boolean;
}

/**
 * Open Measures metadata
 */
export interface OpenMeasuresMetaSchema {
  collected_by?: string | null;
  last_scraped_ts?: string | null;
  lastseents?: string | null;
  source?: Source | null;
  labels?: OpenMeasuresLabel[] | null;
}

/**
 * Enrichment data
 */
export interface EnrichmentSchema {
  type: EnrichmentType;
  service: EnrichmentService;
  calculated_date: string;
  value: string;
  reasons?: string[] | null;
  source_field?: string | null;
}

/**
 * Attachment schema
 */
export interface AttachmentSchema {
  type: AttachmentType;
  url?: string | null;
  id?: string | null;
  thumbnail_url?: string | null;
  size?: number | null;
  duration?: number | null;
  title?: string | null;
  description?: string | null;
  ext?: string | null;
}

/**
 * Actor/user profile
 */
export interface ActorSchema {
  name?: string | null;
  datatype?: string | null;
  username?: string | null;
  display_name?: string | null;
  id?: string | null;
  url?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  email?: EmailSchema | null;
  phone?: string | null;
  stats?: StatSchema | null;
  description?: string | null;
  avatar?: string | null;
  banner?: string | null;
  created_at?: string | null;
  openmeasures_meta?: OpenMeasuresMetaSchema | null;
  site_labels?: SiteLabelSchema[] | null;
}

/**
 * Context (group, channel, etc.)
 */
export interface ContextSchema {
  type?: ContextType | null;
  name?: string | null;
  id?: string | null;
  url?: string | null;
  description?: string | null;
  created_at?: string | null;
  username?: string | null;
  actor?: ActorSchema | null;
  parent_context?: ContextSchema | null;
  stats?: StatSchema | null;
  openmeasures_meta?: OpenMeasuresMetaSchema | null;
}

/**
 * Hashtag
 */
export interface HashtagSchema {
  tag: string;
  id?: string | null;
  link?: string | null;
  description?: string | null;
}

/**
 * Root post reference
 */
export interface RootPostSchema {
  id?: string | null;
  source?: Source | null;
}

/**
 * Thread information
 */
export interface ThreadSchema {
  id?: string | null;
  title?: string | null;
  url?: string | null;
  source?: Source | null;
  root_post?: RootPostSchema | null;
}

/**
 * Parent content reference
 */
export interface ParentSchema {
  parent_id?: string | null;
  datatype?: DataType | null;
  context?: ContextSchema | null;
  source?: Source | null;
}

/**
 * Extracted content attributes
 */
export interface OpenMeasuresExtractionsSchema {
  emails?: EmailSchema[] | null;
  urls?: UrlSchema[] | null;
  phones?: string[] | null;
  ip_addresses?: string[] | null;
}

/**
 * Downloaded media object
 */
export interface OpenMeasuresMediaSchema {
  _hash?: string | null;
  source_id: string;
  source_url: string;
  source_filename?: string | null;
  thumbnail_hash?: string | null;
  thumbnail_url?: string | null;
  error?: string | null;
  enrichments?: EnrichmentSchema[] | null;
  openmeasures_media_url?: string | null;
  openmeasures_thumbnail_url?: string | null;
  media_size?: number | null;
  mimetype?: string | null;
  media_duration?: number | null;
}

/**
 * Standard schema for content items
 */
export interface StandardSchema {
  id: string;
  text?: string | null;
  datatype: DataType;
  created_at: string;
  updated_at?: string | null;
  actor?: ActorSchema | null;
  url?: string | null;
  openmeasures_media?: OpenMeasuresMediaSchema[] | null;
  openmeasures_moderation?: EnrichmentSchema[] | null;
  context?: ContextSchema | null;
  parent?: ParentSchema | null;
  thread?: ThreadSchema | null;
  hashtags?: HashtagSchema[] | null;
  stats?: StatSchema | null;
  openmeasures_extractions?: OpenMeasuresExtractionsSchema | null;
  openmeasures_meta: OpenMeasuresMetaSchema;
  enrichments?: EnrichmentSchema[] | null;
  attachments?: AttachmentSchema[] | null;
}

/**
 * Standard hit in search results
 */
export interface StandardHit {
  _index: string;
  _id: string;
  _score: number | null;
  _source: StandardSchema;
}
