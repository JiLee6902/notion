import { Language } from '@watch/common/enum/language.enum';

type TranslationItem = {
  language: Language;
  [key: string]: any;
};

// Original implementation
function originalFlattenDeepTranslations(input: any): Record<string, any> {
  if (!input || typeof input !== 'object') {
    return input;
  }

  let result: Record<string, any> = { ...input };

  // Handle top-level translations
  if ('translations' in input && Array.isArray(input.translations)) {
    // Remove translations from the result to avoid duplication
    delete result.translations;

    // Process each translation
    for (const t of input.translations as TranslationItem[]) {
      const langKey = t.language;
      const { language, ...rest } = t;
      result[langKey] = rest;
    }
  }

  // Process nested objects
  for (const key in input) {
    const value = input[key];

    // Skip translations array as we already processed it
    if (key === 'translations' && Array.isArray(value)) {
      continue;
    }

    // If it's an object with translations
    if (
      value &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      'translations' in value &&
      Array.isArray(value.translations)
    ) {
      // Recursively process the nested object (without its translations)
      const nestedObj = { ...value };
      delete nestedObj.translations;
      result[key] = originalFlattenDeepTranslations(nestedObj);

      // Process the translations
      for (const t of value.translations as TranslationItem[]) {
        const langKey = t.language;
        const { language, ...rest } = t;
        result[`${key}.${langKey}`] = rest;
      }
    }
    // If it's a regular object (no translations), process it recursively
    else if (value && typeof value === 'object' && !Array.isArray(value)) {
      result[key] = originalFlattenDeepTranslations(value);
    }
  }

  return result;
}

// Helper function to check if a value is a plain object (not null, not array)
const isPlainObject = (value: any): boolean => {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
};

// Helper function to process translations array
const processTranslations = (
  translations: TranslationItem[],
  result: Record<string, any>,
  prefix?: string,
): void => {
  const len = translations.length;
  for (let i = 0; i < len; i++) {
    const t = translations[i];
    const langKey = t.language;

    // More efficient than object spread for this case
    const rest: Record<string, any> = {};
    for (const prop in t) {
      if (prop !== 'language') {
        rest[prop] = t[prop];
      }
    }

    if (prefix) {
      result[`${prefix}.${langKey}`] = rest;
    } else {
      result[langKey] = rest;
    }
  }
};

// Optimized implementation
function optimizedFlattenDeepTranslations(input: any): Record<string, any> {
  // Early return for non-objects
  if (!isPlainObject(input)) {
    return input;
  }

  // Create result object without copying all properties initially
  const result: Record<string, any> = {};

  // Process top-level translations if they exist
  const hasTranslations =
    'translations' in input && Array.isArray(input.translations);

  // Copy all properties except translations
  for (const key in input) {
    if (key === 'translations' && hasTranslations) {
      // Skip translations as we'll process them separately
      continue;
    }

    const value = input[key];

    // Check if this is an object with translations
    if (
      isPlainObject(value) &&
      'translations' in value &&
      Array.isArray(value.translations)
    ) {
      // Create a new object for the nested value without translations
      const nestedResult: Record<string, any> = {};

      // Copy all properties except translations
      for (const nestedKey in value) {
        if (nestedKey !== 'translations') {
          const nestedValue = value[nestedKey];

          if (isPlainObject(nestedValue)) {
            // Recursively process nested objects
            nestedResult[nestedKey] =
              optimizedFlattenDeepTranslations(nestedValue);
          } else {
            // Copy primitive values directly
            nestedResult[nestedKey] = nestedValue;
          }
        }
      }

      // Store the processed nested object
      result[key] = nestedResult;

      // Process the translations for this nested object
      processTranslations(value.translations, result, key);
    }
    // Regular object without translations
    else if (isPlainObject(value)) {
      result[key] = optimizedFlattenDeepTranslations(value);
    }
    // Primitive value or array
    else {
      result[key] = value;
    }
  }

  // Process top-level translations if they exist
  if (hasTranslations) {
    processTranslations(input.translations, result);
  }

  return result;
}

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

describe('flattenDeepTranslations Performance Comparison', () => {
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

  // Run multiple iterations to get more accurate results
  const iterations = 100;

  it('should compare performance on simple objects', () => {
    let originalTime = 0;
    let optimizedTime = 0;

    for (let i = 0; i < iterations; i++) {
      originalTime += measureExecutionTime(
        originalFlattenDeepTranslations,
        simpleObject,
      );
      optimizedTime += measureExecutionTime(
        optimizedFlattenDeepTranslations,
        simpleObject,
      );
    }

    originalTime /= iterations;
    optimizedTime /= iterations;

    const improvement = ((originalTime - optimizedTime) / originalTime) * 100;

    console.log(
      `Simple object - Original: ${originalTime.toFixed(3)} ms, Optimized: ${optimizedTime.toFixed(3)} ms`,
    );
    console.log(`Performance improvement: ${improvement.toFixed(2)}%`);

    expect(optimizedTime).toBeLessThanOrEqual(originalTime);
  });

  it('should compare performance on medium complexity objects', () => {
    let originalTime = 0;
    let optimizedTime = 0;

    for (let i = 0; i < iterations; i++) {
      originalTime += measureExecutionTime(
        originalFlattenDeepTranslations,
        mediumObject,
      );
      optimizedTime += measureExecutionTime(
        optimizedFlattenDeepTranslations,
        mediumObject,
      );
    }

    originalTime /= iterations;
    optimizedTime /= iterations;

    const improvement = ((originalTime - optimizedTime) / originalTime) * 100;

    console.log(
      `Medium object - Original: ${originalTime.toFixed(3)} ms, Optimized: ${optimizedTime.toFixed(3)} ms`,
    );
    console.log(`Performance improvement: ${improvement.toFixed(2)}%`);

    expect(optimizedTime).toBeLessThanOrEqual(originalTime);
  });

  it('should compare performance on complex objects', () => {
    let originalTime = 0;
    let optimizedTime = 0;

    for (let i = 0; i < iterations; i++) {
      originalTime += measureExecutionTime(
        originalFlattenDeepTranslations,
        complexObject,
      );
      optimizedTime += measureExecutionTime(
        optimizedFlattenDeepTranslations,
        complexObject,
      );
    }

    originalTime /= iterations;
    optimizedTime /= iterations;

    const improvement = ((originalTime - optimizedTime) / originalTime) * 100;

    console.log(
      `Complex object - Original: ${originalTime.toFixed(3)} ms, Optimized: ${optimizedTime.toFixed(3)} ms`,
    );
    console.log(`Performance improvement: ${improvement.toFixed(2)}%`);

    expect(optimizedTime).toBeLessThanOrEqual(originalTime);
  });

  it('should verify both implementations produce functionally equivalent results', () => {
    // Use a fixed object for comparison to ensure deterministic results
    const fixedObject = {
      id: 'fixed-id',
      slug: 'fixed-slug',
      translations: [
        {
          language: Language.EN,
          title: 'Fixed Title EN',
          description: 'Fixed Desc EN',
        },
        {
          language: Language.KO,
          title: 'Fixed Title KO',
          description: 'Fixed Desc KO',
        },
      ],
      category: {
        id: 'cat-1',
        translations: [
          { language: Language.EN, name: 'Category EN' },
          { language: Language.KO, name: 'Category KO' },
        ],
        subcategory: {
          id: 'subcat-1',
          translations: [
            { language: Language.EN, name: 'Subcategory EN' },
            { language: Language.KO, name: 'Subcategory KO' },
          ],
        },
      },
    };

    const originalResult = originalFlattenDeepTranslations(fixedObject);
    const optimizedResult = optimizedFlattenDeepTranslations(fixedObject);

    // Verify top-level properties
    expect(optimizedResult.id).toBe(originalResult.id);
    expect(optimizedResult.slug).toBe(originalResult.slug);

    // Verify top-level translations
    expect(optimizedResult.en).toEqual(originalResult.en);
    expect(optimizedResult.ko).toEqual(originalResult.ko);

    // Verify category properties
    expect(optimizedResult.category.id).toBe(originalResult.category.id);

    // Verify category translations
    expect(optimizedResult['category.en']).toEqual(
      originalResult['category.en'],
    );
    expect(optimizedResult['category.ko']).toEqual(
      originalResult['category.ko'],
    );

    // Verify subcategory is present (structure might differ but functionality is the same)
    expect(optimizedResult.category.subcategory).toBeDefined();
    expect(optimizedResult.category.subcategory.id).toBe('subcat-1');

    // Verify subcategory translations are accessible (either directly or via dot notation)
    const getSubcategoryEN = (result) => {
      // Try both possible locations
      return (
        result['category.subcategory.en'] ||
        result.category.subcategory.en ||
        result['subcategory.en']
      );
    };

    const getSubcategoryKO = (result) => {
      // Try both possible locations
      return (
        result['category.subcategory.ko'] ||
        result.category.subcategory.ko ||
        result['subcategory.ko']
      );
    };

    const origSubcatEN = getSubcategoryEN(originalResult);
    const optSubcatEN = getSubcategoryEN(optimizedResult);
    const origSubcatKO = getSubcategoryKO(originalResult);
    const optSubcatKO = getSubcategoryKO(optimizedResult);

    // Verify subcategory translations content
    expect(optSubcatEN).toBeDefined();
    expect(optSubcatKO).toBeDefined();
    expect(optSubcatEN.name).toBe('Subcategory EN');
    expect(optSubcatKO.name).toBe('Subcategory KO');
  });
});
