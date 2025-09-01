// Benchmark for flattenDeepTranslations
const { flattenDeepTranslations } = require('./libs/common/src/utils/payload/response/multiple-language.response');

// Create a complex nested object for benchmarking
function createComplexObject(depth, breadth) {
  const obj = {
    id: `id-${Math.random()}`,
    slug: `slug-${Math.random()}`,
    translations: [
      { language: 'en', title: `Title EN ${Math.random()}`, description: `Desc EN ${Math.random()}` },
      { language: 'ko', title: `Title KO ${Math.random()}`, description: `Desc KO ${Math.random()}` }
    ]
  };

  if (depth > 0) {
    for (let i = 0; i < breadth; i++) {
      const childKey = `child${i}`;
      obj[childKey] = createComplexObject(depth - 1, breadth);
    }
  }

  return obj;
}

// Run benchmark
function runBenchmark() {
  console.log('Starting benchmark...');

  // Create test objects of varying complexity
  const simpleObject = {
    id: '1',
    translations: [
      { language: 'en', title: 'Title EN' },
      { language: 'ko', title: 'Title KO' }
    ],
    slug: 'abc',
  };

  const mediumObject = createComplexObject(2, 3); // Depth 2, Breadth 3
  const complexObject = createComplexObject(3, 4); // Depth 3, Breadth 4

  // Benchmark function
  function benchmark(name, obj) {
    console.log(`\nBenchmarking ${name}:`);

    const start = process.hrtime.bigint();
    const result = flattenDeepTranslations(obj);
    const end = process.hrtime.bigint();

    const timeInMs = Number(end - start) / 1_000_000;
    console.log(`Time: ${timeInMs.toFixed(3)} ms`);

    return result;
  }

  // Run benchmarks
  benchmark('Simple Object', simpleObject);
  benchmark('Medium Object', mediumObject);
  benchmark('Complex Object', complexObject);

  console.log('\nBenchmark complete!');
}

runBenchmark();
