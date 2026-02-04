/**
 * Basic usage examples for the Open Measures TypeScript client
 *
 * Run with: npx tsx examples/basic-usage.ts
 */

import 'dotenv/config';
import {
  OpenMeasuresClient,
  Site,
  QueryType,
  Interval,
  ActorSite,
} from '../src';

async function main() {
  // Create a client - uses Pro API if OPEN_MEASURES_API_KEY is set
  const client = new OpenMeasuresClient({
    apiKey: process.env.OPEN_MEASURES_API_KEY,
  });

  console.log(`Using ${client.tier} API\n`);

  // Example 1: Search for content with standard fields
  console.log('=== Content Search ===');
  const contentResults = await client.content({
    term: 'climate',
    site: Site.TELEGRAM,
    querytype: QueryType.BOOLEAN_CONTENT,
    standard_fields: true, // Use standardized field names
    limit: 5,
  });

  console.log(`Found ${contentResults.total_hits} results`);
  for (const hit of contentResults.results) {
    const text = hit._source.text ?? '';
    console.log(`- [${hit._source.created_at}] ${text.slice(0, 80)}...`);
  }
  console.log();

  // Example 2: Get timeseries data
  console.log('=== Timeseries ===');
  const timeseries = await client.timeseries({
    term: 'bitcoin',
    site: Site.TELEGRAM,
    interval: Interval.DAY,
    since: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), // Last 30 days
  });

  console.log('Daily counts (last 5 days):');
  const buckets = timeseries.aggregations.over_time?.buckets ?? [];
  for (const bucket of buckets.slice(-5)) {
    console.log(`  ${bucket.key_as_string}: ${bucket.doc_count}`);
  }
  console.log();

  // Example 3: Get activity by channel
  console.log('=== Top Channels ===');
  const activity = await client.activity({
    term: 'crypto',
    site: Site.TELEGRAM,
    agg_by: 'channelusername', // Telegram-specific field
    aggregation_size: 5,
  });

  const activityBuckets = activity.aggregations.agg?.buckets ?? [];
  for (const bucket of activityBuckets) {
    console.log(`  ${bucket.key}: ${bucket.doc_count} posts`);
  }
  console.log();

  // Pro API examples
  if (client.tier === 'pro') {
    // Example 4: Search for actors
    console.log('=== Actor Search ===');
    try {
      const actors = await client.actors({
        term: 'news',
        site: ActorSite.TELEGRAM_CHANNEL,
        limit: 5,
      });

      console.log(`Found ${actors.total_hits} channels`);
      for (const actor of actors.results) {
        const a = actor as Record<string, unknown>;
        console.log(`  - ${a.username || a.name || a.title || 'Unknown'}`);
      }
    } catch (err) {
      console.log(`  Error: ${err}`);
    }
    console.log();

    // Example 5: Check quota
    console.log('=== API Quota ===');
    try {
      const quota = await client.quota();
      const usage = quota as { organization_usage?: { core_api_monthly_requests_count?: number } };
      console.log(`Monthly API requests: ${usage.organization_usage?.core_api_monthly_requests_count ?? 'N/A'}`);
    } catch (err) {
      console.log(`  Error: ${err}`);
    }
    console.log();

    // Example 6: AI Query Generation (requires prompt permissions)
    console.log('=== AI Query Generation ===');
    try {
      const generated = await client.queryGenerate({
        user_message: 'Find posts about election misinformation',
      });
      console.log(`Generated query: ${generated.generated_query}`);
    } catch (err) {
      console.log(`  Not available or error: ${err}`);
    }
    console.log();
  }

  // Example 7: Iterate through paginated results
  console.log('=== Paginated Iteration (first 10) ===');
  let count = 0;
  for await (const hit of client.contentIterator({
    term: 'test',
    site: Site.TELEGRAM,
    standard_fields: true,
    limit: 5,
  })) {
    const text = hit._source.text ?? '';
    console.log(`  ${++count}. ${text.slice(0, 50)}...`);
    if (count >= 10) break;
  }
}

main().catch(console.error);
