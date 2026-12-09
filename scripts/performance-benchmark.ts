import { connectToDatabase, ProductModel, CategoryModel } from '@nexus/db';
import { ProductService } from '@nexus/services';
import { CacheService } from '@nexus/cache';

async function runBenchmarks() {
  console.log('================================================================');
  console.log('   NEXUS ENTERPRISE PERFORMANCE BENCHMARK & LATENCY AUDIT');
  console.log('================================================================');

  await connectToDatabase();

  const totalProducts = await ProductModel.countDocuments();
  console.log(`[Database Connected] Active Collection Size: ${totalProducts.toLocaleString()} records\n`);

  // 1. Initial Catalog Query (Page 1 with Facets)
  const t0 = Date.now();
  const page1Res = await ProductService.getProducts({ page: 1, limit: 24, sort: 'price_asc' });
  const page1Latency = Date.now() - t0;
  console.log(`[Test 1: Catalog Page 1 + Facets]`);
  console.log(`  Items retrieved: ${page1Res.products.length}`);
  console.log(`  Total matched:   ${page1Res.meta.total}`);
  console.log(`  Latency:         ${page1Latency}ms\n`);

  // 2. Paginated Catalog Query (Page 2 with Facet Optimization)
  const t1 = Date.now();
  const page2Res = await ProductService.getProducts({ page: 2, limit: 24, sort: 'price_asc' });
  const page2Latency = Date.now() - t1;
  console.log(`[Test 2: Catalog Page 2 (Optimized Facet Bypass)]`);
  console.log(`  Items retrieved: ${page2Res.products.length}`);
  console.log(`  Latency:         ${page2Latency}ms`);
  console.log(`  Speedup vs P1:   ${(((page1Latency - page2Latency) / page1Latency) * 100).toFixed(1)}% reduction\n`);

  // 3. Search Suggestions (Cold Miss vs Warm L1 Cache Hit)
  const t2 = Date.now();
  const suggestCold = await ProductService.getSearchSuggestions('shirt');
  const coldSuggestLatency = Date.now() - t2;

  const t3 = Date.now();
  const suggestWarm = await ProductService.getSearchSuggestions('shirt');
  const warmSuggestLatency = Date.now() - t3;
  console.log(`[Test 3: Search Suggestions L1 Memory Cache]`);
  console.log(`  Cold Miss Latency:  ${coldSuggestLatency}ms (retrieved ${suggestCold.suggestions.length} items)`);
  console.log(`  Warm Hit Latency:   ${warmSuggestLatency}ms`);
  console.log(`  Cache Acceleration: ${(coldSuggestLatency / Math.max(1, warmSuggestLatency)).toFixed(1)}x faster\n`);

  // 4. Product Detail Slug Lookup
  const sampleProduct = page1Res.products[0];
  const t4 = Date.now();
  const detailRes = await ProductService.getProductBySlug(sampleProduct.slug);
  const detailLatency = Date.now() - t4;
  console.log(`[Test 4: Product Detail by Slug]`);
  console.log(`  Slug:     ${sampleProduct.slug}`);
  console.log(`  Latency:  ${detailLatency}ms\n`);

  // 5. High-Concurrency Stress Test (50 Parallel Requests)
  console.log(`[Test 5: Concurrency Simulation — 50 Parallel Operations]`);
  const concurrencyCount = 50;
  const latencies: number[] = [];
  const testQueries = ['cotton', 'blazer', 'shoes', 'silk', 'watch', 'denim', 'trousers', 'jacket'];

  const startTime = Date.now();
  await Promise.all(
    Array.from({ length: concurrencyCount }).map(async (_, idx) => {
      const q = testQueries[idx % testQueries.length];
      const reqStart = Date.now();
      await ProductService.getProducts({ search: q, limit: 12 });
      latencies.push(Date.now() - reqStart);
    })
  );
  const totalConcurrencyTime = Date.now() - startTime;

  latencies.sort((a, b) => a - b);
  const p50 = latencies[Math.floor(latencies.length * 0.5)];
  const p90 = latencies[Math.floor(latencies.length * 0.9)];
  const p95 = latencies[Math.floor(latencies.length * 0.95)];
  const p99 = latencies[Math.floor(latencies.length * 0.99)];
  const throughput = ((concurrencyCount / totalConcurrencyTime) * 1000).toFixed(1);

  console.log(`  Total Batch Duration:  ${totalConcurrencyTime}ms`);
  console.log(`  Effective Throughput:  ${throughput} req/sec`);
  console.log(`  P50 Latency:           ${p50}ms`);
  console.log(`  P90 Latency:           ${p90}ms`);
  console.log(`  P95 Latency:           ${p95}ms`);
  console.log(`  P99 Latency:           ${p99}ms`);
  console.log('================================================================\n');

  process.exit(0);
}

runBenchmarks().catch((err) => {
  console.error('Benchmark execution error:', err);
  process.exit(1);
});
