# open-measures

TypeScript/JavaScript client for the [Open Measures API](https://openmeasures.io/), providing access to social media data from alternative platforms for research and analysis.

## Installation

```bash
npm install open-measures
```

## Quick Start

```typescript
import { OpenMeasuresClient, Site, QueryType } from 'open-measures';

// Public API (rate limited, 6-month delayed data)
const client = new OpenMeasuresClient();

// Pro API with authentication
const proClient = new OpenMeasuresClient({
  apiKey: process.env.OPEN_MEASURES_API_KEY,
});

// Search for content
const results = await client.content({
  term: 'climate change',
  site: Site.TELEGRAM,
  limit: 100,
});

console.log(`Found ${results.total_hits} results`);
for (const hit of results.results) {
  console.log(hit._source.text);
}
```

## API Overview

### Client Configuration

```typescript
const client = new OpenMeasuresClient({
  // JWT token for Pro API access (optional for public API)
  apiKey: 'your-api-key',

  // Custom base URL (optional)
  baseUrl: 'https://pro.api.openmeasures.io',

  // Request timeout in ms (default: 30000)
  timeout: 60000,
});
```

### Content Search

Search for posts, comments, and messages across platforms.

```typescript
const results = await client.content({
  term: 'search query',
  site: Site.TELEGRAM,           // or array: [Site.TELEGRAM, Site.GAB]
  querytype: QueryType.BOOLEAN_CONTENT,
  standard_fields: true,         // Use standardized field names
  since: '2024-01-01',           // ISO 8601 date or Date object
  until: '2024-06-01',
  limit: 100,                    // Max 10000 (1000 with media)
  returnmedia: false,            // Include media URLs
  returnthumbnails: false,       // Include thumbnail URLs
});

// Iterate through results
for (const hit of results.results) {
  console.log(hit._source.text);
  console.log(hit._source.actor?.username);
  console.log(hit._source.created_at);
}

// Paginate with search_after
const page2 = await client.content({
  term: 'search query',
  site: Site.TELEGRAM,
  search_after: results.search_after,
});
```

### Paginated Iterator

Automatically paginate through all results:

```typescript
for await (const hit of client.contentIterator({
  term: 'example',
  site: Site.TELEGRAM,
  limit: 1000,
})) {
  console.log(hit._source.text);
}
```

### Timeseries

Get aggregated counts over time for trend analysis:

```typescript
const timeseries = await client.timeseries({
  term: 'bitcoin',
  site: Site.TELEGRAM,
  interval: Interval.DAY,        // HOUR, DAY, WEEK, MONTH, QUARTER, YEAR
  since: '2024-01-01',
  changepoint: true,             // Enable changepoint detection
});

for (const bucket of timeseries.aggregations.over_time?.buckets ?? []) {
  console.log(`${bucket.key_as_string}: ${bucket.doc_count}`);
}
```

### Activity Aggregation

Aggregate content by field to find top users, channels, etc.:

```typescript
const activity = await client.activity({
  term: 'news',
  site: Site.TELEGRAM,
  agg_by: 'context.username',    // Field to aggregate
  aggregation_size: 20,          // Number of buckets (max 100)
});

for (const bucket of activity.aggregations.agg?.buckets ?? []) {
  console.log(`${bucket.key}: ${bucket.doc_count} posts`);
}
```

### Actor Search (Pro API)

Find user profiles, channels, and groups:

```typescript
const actors = await client.actors({
  term: 'news',
  site: ActorSite.TELEGRAM_CHANNEL,
  fullsearch: false,             // Enable Lucene query string
  limit: 50,
});

for (const actor of actors.results) {
  console.log(actor.username, actor.stats?.followers);
}
```

### Media Retrieval (Pro API)

Get downloadable URLs for media content:

```typescript
const media = await client.media({
  media_hash: 'abc123...',
  site: Site.TELEGRAM,
  media_type: MediaType.MEDIA,   // or MediaType.THUMBNAIL
});

console.log(media.openmeasures_media_url);
```

### Quota Information (Pro API)

```typescript
const quota = await client.quota();
console.log(quota);
```

### Crawl Requests (Pro API)

Manage monitoring requests for keywords, profiles, and channels:

```typescript
// Get existing crawl requests
const crawls = await client.getCrawlRequests({
  crawl_type: CrawlRequestType.KEYWORD,
  limit: 100,
});

// Create a new crawl request
await client.createCrawlRequest({
  crawl_type: 'keyword',
  keyword: 'election',
  source: 'telegram',
});

// Update a crawl request
await client.updateCrawlRequest({
  crawl_type: CrawlRequestType.KEYWORD,
  crawl_id: 'crawl-id',
  crawl_status: false,           // Disable crawling
});
```

### AI Query Generation (Pro API)

Generate search queries from natural language:

```typescript
const generated = await client.queryGenerate({
  user_message: 'Find posts about election fraud',
  service: 'claude',
});
console.log(generated.generated_query);

// Augment existing query
const augmented = await client.queryAugment({
  query: 'election fraud',
  instruction: 'Add terms for ballot tampering',
  service: 'claude',
});
console.log(augmented.augmented_query);
```

## Supported Platforms

### Content Sites
- `4chan`, `8kun`
- `bitchute_comment`, `bitchute_video`
- `bluesky`
- `discord`
- `disqus`
- `fediverse`
- `gab`
- `gettr`
- `kiwifarms`
- `lbry_comment`, `lbry_video`
- `mewe`, `mewe_chat`
- `minds`
- `ok`
- `parler`
- `poal`
- `rumble_comment`, `rumble_video`
- `rutube_comment`, `rutube_video`
- `telegram`
- `tiktok_comment`, `tiktok_video`
- `truthsocial`
- `vk`
- `whatsapp`
- `win`
- And more...

### Actor Sites
- `telegram_channel`, `telegram_user`
- `gab_user`, `gab_group`
- `bluesky_user`
- `discord_channel`, `discord_user`
- And more...

## Query Types

- **`boolean_content`**: Boolean logic search over primary text field
- **`query_string`**: Elasticsearch query string syntax for advanced searches

## Error Handling

```typescript
import { OpenMeasuresError } from 'open-measures';

try {
  const results = await client.content({ term: 'test' });
} catch (error) {
  if (error instanceof OpenMeasuresError) {
    console.error(`API Error: ${error.message}`);
    console.error(`Status: ${error.statusCode}`);
    console.error(`Response: ${JSON.stringify(error.response)}`);
  }
}
```

## TypeScript Support

Full TypeScript support with exported types:

```typescript
import type {
  ContentParams,
  ContentResponse,
  StandardSchema,
  ActorSchema,
  Site,
} from 'open-measures';
```

## License

MIT
