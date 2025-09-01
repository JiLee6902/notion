import { flattenDeepTranslations } from './multiple-language.response';
import { Language } from '@watch/common/enum/language.enum';

// Create a complex nested object for benchmarking
function createComplexObject(depth: number, breadth: number) {
  const obj: any = {
    id: `id-${Math.random()}`,
    slug: `slug-${Math.random()}`,
    translations: [
      {
        language: Language.EN,
        title: `Title EN ${Math.random()}`,
        description: `Desc EN ${Math.random()}`,
      },
      {
        language: Language.KO,
        title: `Title KO ${Math.random()}`,
        description: `Desc KO ${Math.random()}`,
      },
    ],
  };

  if (depth > 0) {
    for (let i = 0; i < breadth; i++) {
      const childKey = `child${i}`;
      obj[childKey] = createComplexObject(depth - 1, breadth);
    }
  }

  return obj;
}

// Create an array of objects for benchmarking
function createObjectArray(
  size: number,
  objectCreator: Function,
  ...args: any[]
): any[] {
  const array: any[] = [];
  for (let i = 0; i < size; i++) {
    array.push(objectCreator(...args));
  }
  return array;
}

describe('flattenDeepTranslations Performance', () => {
  // Simple object with top-level translations
  const simpleObject = {
    id: '1',
    translations: [
      { language: Language.EN, title: 'Title EN' },
      { language: Language.KO, title: 'Title KO' },
    ],
    slug: 'abc',
  };

  // Medium complexity object
  const mediumObject = createComplexObject(2, 3); // Depth 2, Breadth 3

  // Complex object with deep nesting
  const complexObject = createComplexObject(3, 4); // Depth 3, Breadth 4

  // Helper function to measure execution time
  function measureExecutionTime(fn: Function, ...args: any[]): number {
    const start = performance.now();
    fn(...args);
    return performance.now() - start;
  }

  it('should process simple objects efficiently', () => {
    const time = measureExecutionTime(flattenDeepTranslations, simpleObject);
    console.log(`Simple object processing time: ${time.toFixed(3)} ms`);
    expect(time).toBeDefined();
  });

  it('should process medium complexity objects efficiently', () => {
    const time = measureExecutionTime(flattenDeepTranslations, mediumObject);
    console.log(`Medium object processing time: ${time.toFixed(3)} ms`);
    expect(time).toBeDefined();
  });

  it('should process complex objects efficiently', () => {
    const time = measureExecutionTime(flattenDeepTranslations, complexObject);
    console.log(`Complex object processing time: ${time.toFixed(3)} ms`);
    expect(time).toBeDefined();
  });

  // Array benchmarks
  it('should process an array of simple objects efficiently', () => {
    const simpleArray = createObjectArray(100, () => ({
      id: `id-${Math.random()}`,
      translations: [
        { language: Language.EN, title: `Title EN ${Math.random()}` },
        { language: Language.KO, title: `Title KO ${Math.random()}` },
      ],
      slug: `slug-${Math.random()}`,
    }));

    const time = measureExecutionTime(flattenDeepTranslations, simpleArray);
    console.log(
      `Array of 100 simple objects processing time: ${time.toFixed(3)} ms`,
    );
    expect(time).toBeDefined();
  });

  it('should process an array of medium complexity objects efficiently', () => {
    const mediumArray = createObjectArray(50, createComplexObject, 2, 2);

    const time = measureExecutionTime(flattenDeepTranslations, mediumArray);
    console.log(
      `Array of 50 medium objects processing time: ${time.toFixed(3)} ms`,
    );
    expect(time).toBeDefined();
  });

  it('should process an array of complex objects efficiently', () => {
    const complexArray = createObjectArray(50, createComplexObject, 3, 3);

    const time = measureExecutionTime(flattenDeepTranslations, complexArray);
    console.log(
      `Array of 50 complex objects processing time: ${time.toFixed(3)} ms`,
    );
    expect(time).toBeDefined();
  });

  // Compare array processing with manual iteration
  it('should compare array processing with manual iteration', () => {
    const simpleArray = createObjectArray(100, () => ({
      id: `id-${Math.random()}`,
      translations: [
        { language: Language.EN, title: `Title EN ${Math.random()}` },
        { language: Language.KO, title: `Title KO ${Math.random()}` },
      ],
      slug: `slug-${Math.random()}`,
    }));

    // Using the built-in array handling
    const builtInTime = measureExecutionTime(
      flattenDeepTranslations,
      simpleArray,
    );

    // Manual iteration approach
    const manualTime = measureExecutionTime(() => {
      const result: any[] = [];
      for (let i = 0; i < simpleArray.length; i++) {
        result.push(flattenDeepTranslations(simpleArray[i]));
      }
      return result;
    });

    console.log(`Array processing comparison:
      - Built-in: ${builtInTime.toFixed(3)} ms
      - Manual iteration: ${manualTime.toFixed(3)} ms
      - Improvement: ${(((manualTime - builtInTime) / manualTime) * 100).toFixed(2)}%`);

    expect(builtInTime).toBeLessThanOrEqual(manualTime * 1.1); // Allow 10% margin
  });
});
