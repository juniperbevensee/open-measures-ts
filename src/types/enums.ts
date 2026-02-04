/**
 * Site/platform identifiers for content queries
 */
export const Site = {
  FOUR_CHAN: '4chan',
  EIGHT_KUN: '8kun',
  BITCHUTE_COMMENT: 'bitchute_comment',
  BITCHUTE_VIDEO: 'bitchute_video',
  BLUESKY: 'bluesky',
  DISCORD: 'discord',
  DISQUS: 'disqus',
  FASHFRONT: 'fashfront',
  FEDIVERSE: 'fediverse',
  GAB: 'gab',
  GETTR: 'gettr',
  GODWIRE: 'godwire',
  KIWIFARMS: 'kiwifarms',
  LBRY_COMMENT: 'lbry_comment',
  LBRY_VIDEO: 'lbry_video',
  MEWE: 'mewe',
  MEWE_CHAT: 'mewe_chat',
  MINDS: 'minds',
  OK: 'ok',
  PARLER: 'parler',
  POAL: 'poal',
  RUMBLE_COMMENT: 'rumble_comment',
  RUMBLE_VIDEO: 'rumble_video',
  RUTUBE_COMMENT: 'rutube_comment',
  RUTUBE_VIDEO: 'rutube_video',
  SKIBIDIFARMS: 'skibidifarms',
  SOYJAK: 'soyjak',
  TELEGRAM: 'telegram',
  TIKTOK_COMMENT: 'tiktok_comment',
  TIKTOK_VIDEO: 'tiktok_video',
  TRUTHSOCIAL: 'truthsocial',
  VK: 'vk',
  VOTEALERT: 'votealert',
  WHATSAPP: 'whatsapp',
  WIMKIN: 'wimkin',
  WIN: 'win',
} as const;

export type Site = (typeof Site)[keyof typeof Site];

/**
 * Actor site identifiers for actor queries
 */
export const ActorSite = {
  BITCHUTE_USER: 'bitchute_user',
  BLUESKY_USER: 'bluesky_user',
  DISCORD_CHANNEL: 'discord_channel',
  DISCORD_USER: 'discord_user',
  DISQUS_USER: 'disqus_user',
  FASHFRONT_USER: 'fashfront_user',
  FEDIVERSE_USER: 'fediverse_user',
  GAB_GROUP: 'gab_group',
  GAB_USER: 'gab_user',
  GETTR_USER: 'gettr_user',
  GODWIRE_USER: 'godwire_user',
  LBRY_USER: 'lbry_user',
  MEWE_GROUP: 'mewe_group',
  MEWE_USER: 'mewe_user',
  MINDS_USER: 'minds_user',
  OK_GROUP: 'ok_group',
  OK_USER: 'ok_user',
  PARLER_USER: 'parler_user',
  POAL_USER: 'poal_user',
  RUMBLE_USER: 'rumble_user',
  RUTUBE_USER: 'rutube_user',
  SKIBIDIFARMS_USER: 'skibidifarms_user',
  TELEGRAM_CHANNEL: 'telegram_channel',
  TELEGRAM_USER: 'telegram_user',
  TIKTOK_USER: 'tiktok_user',
  TRUTHSOCIAL_GROUP: 'truthsocial_group',
  TRUTHSOCIAL_USER: 'truthsocial_user',
  VK_GROUP: 'vk_group',
  VK_USER: 'vk_user',
  WHATSAPP_CHANNEL: 'whatsapp_channel',
  WHATSAPP_USER: 'whatsapp_user',
  WIMKIN_USER: 'wimkin_user',
  WIN_USER: 'win_user',
} as const;

export type ActorSite = (typeof ActorSite)[keyof typeof ActorSite];

/**
 * Query types for search operations
 */
export const QueryType = {
  /** @deprecated Use BOOLEAN_CONTENT instead */
  CONTENT: 'content',
  /** Boolean logic search over primary text field */
  BOOLEAN_CONTENT: 'boolean_content',
  /** Elasticsearch query string syntax over specified fields */
  QUERY_STRING: 'query_string',
} as const;

export type QueryType = (typeof QueryType)[keyof typeof QueryType];

/**
 * Time interval for aggregations
 */
export const Interval = {
  HOUR: 'hour',
  DAY: 'day',
  WEEK: 'week',
  MONTH: 'month',
  QUARTER: 'quarter',
  YEAR: 'year',
} as const;

export type Interval = (typeof Interval)[keyof typeof Interval];

/**
 * Media type for retrieval
 */
export const MediaType = {
  THUMBNAIL: 'thumbnail',
  MEDIA: 'media',
} as const;

export type MediaType = (typeof MediaType)[keyof typeof MediaType];

/**
 * Crawl request types
 */
export const CrawlRequestType = {
  KEYWORD: 'keyword',
  PROFILE: 'profile',
  TELEGRAM: 'telegram',
  WHATSAPP: 'whatsapp',
  CHANNEL: 'channel',
} as const;

export type CrawlRequestType = (typeof CrawlRequestType)[keyof typeof CrawlRequestType];

/**
 * Data types for content
 */
export const DataType = {
  POST: 'post',
  COMMENT: 'comment',
  MESSAGE: 'message',
} as const;

export type DataType = (typeof DataType)[keyof typeof DataType];

/**
 * Attachment types
 */
export const AttachmentType = {
  IMAGE: 'image',
  VIDEO: 'video',
  AUDIO: 'audio',
  DOCUMENT: 'document',
  URL: 'url',
} as const;

export type AttachmentType = (typeof AttachmentType)[keyof typeof AttachmentType];

/**
 * Context types
 */
export const ContextType = {
  GROUP: 'group',
  CHANNEL: 'channel',
  PAGE: 'page',
  USER: 'user',
  FORUM: 'forum',
  SERVER: 'server',
} as const;

export type ContextType = (typeof ContextType)[keyof typeof ContextType];

/**
 * Enrichment types
 */
export const EnrichmentType = {
  PHASH: 'phash',
  CLASSIFICATION: 'classification',
  ENTITY_RECOGNITION: 'entity_recognition',
  TRANSCRIPTION: 'transcription',
  MODERATION: 'moderation',
  OCR: 'OCR',
  IMAGE_CAPTION: 'image_caption',
} as const;

export type EnrichmentType = (typeof EnrichmentType)[keyof typeof EnrichmentType];

/**
 * Enrichment service types
 */
export const EnrichmentService = {
  OPENAI: 'openai',
  GOOGLE: 'google',
  OPENMEASURES: 'openmeasures',
  CLAVATA: 'clavata',
  BLIP: 'blip',
  TESSERACT: 'tesseract',
} as const;

export type EnrichmentService = (typeof EnrichmentService)[keyof typeof EnrichmentService];

/**
 * Source identifiers (internal naming)
 */
export const Source = {
  FOUR_CHAN: 'four_chan',
  EIGHT_KUN: 'eight_kun',
  BITCHUTE_COMMENT: 'bitchute_comment',
  BITCHUTE_VIDEO: 'bitchute_video',
  BLUESKY: 'bluesky',
  DISCORD: 'discord',
  DISQUS: 'disqus',
  FASHFRONT: 'fashfront',
  FEDIVERSE: 'fediverse',
  GAB: 'gab',
  GETTR: 'gettr',
  GODWIRE: 'godwire',
  KIWIFARMS: 'kiwifarms',
  LBRY_COMMENT: 'lbry_comment',
  LBRY_VIDEO: 'lbry_video',
  MEWE: 'mewe',
  MEWE_CHAT: 'mewe_chat',
  MINDS: 'minds',
  OK: 'ok',
  PARLER: 'parler',
  POAL: 'poal',
  RUMBLE_COMMENT: 'rumble_comment',
  RUMBLE_VIDEO: 'rumble_video',
  RUTUBE_COMMENT: 'rutube_comment',
  RUTUBE_VIDEO: 'rutube_video',
  SKIBIDIFARMS: 'skibidifarms',
  SOYJAK: 'soyjak',
  TELEGRAM: 'telegram',
  TRUTHSOCIAL: 'truthsocial',
  TIKTOK_COMMENT: 'tiktok_comment',
  TIKTOK_VIDEO: 'tiktok_video',
  VK: 'vk',
  WHATSAPP: 'whatsapp',
  WIN: 'win',
  WIMKIN: 'wimkin',
  VOTEALERT: 'votealert',
} as const;

export type Source = (typeof Source)[keyof typeof Source];
