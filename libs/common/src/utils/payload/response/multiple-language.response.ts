import { Language } from '@watch/common/enum/language.enum';

/**
 * Cache utility for storing and retrieving generated examples
 * This helps avoid redundant processing when generating examples
 */
class ExampleCache {
  private translationCache = new Map<string, Record<string, any>>();
  private translationsCache = new Map<
    string,
    Record<string, Record<string, any>>
  >();
  private guestCache = new Map<string, Record<string, any>>();
  private guestTranslationsCache = new Map<
    string,
    Record<string, Record<string, any>>
  >();

  getTranslation(className: string): Record<string, any> | undefined {
    return (
      this.translationCache.get(className) || this.guestCache.get(className)
    );
  }

  setTranslation(className: string, example: Record<string, any>): void {
    this.translationCache.set(className, example);
  }

  setGuestTranslation(className: string, example: Record<string, any>): void {
    this.guestCache.set(className, example);
  }

  hasTranslation(className: string): boolean {
    return (
      this.translationCache.has(className) || this.guestCache.has(className)
    );
  }

  getTranslations(
    className: string,
  ): Record<string, Record<string, any>> | undefined {
    return (
      this.translationsCache.get(className) ||
      this.guestTranslationsCache.get(className)
    );
  }

  setTranslations(
    className: string,
    examples: Record<string, Record<string, any>>,
  ): void {
    this.translationsCache.set(className, examples);
  }

  setGuestTranslations(
    className: string,
    examples: Record<string, Record<string, any>>,
  ): void {
    this.guestTranslationsCache.set(className, examples);
  }

  hasTranslations(className: string): boolean {
    return (
      this.translationsCache.has(className) ||
      this.guestTranslationsCache.has(className)
    );
  }
}

// Single instance of the cache to be used by both functions
const exampleCache = new ExampleCache();

type TranslationItem = {
  language: Language;
  [key: string]: any;
};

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

  // Initialize translations object if it doesn't exist
  if (!result.translations) {
    result.translations = {};
  }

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
      // For nested translations, we need to create a nested structure
      if (!result.translations[prefix]) {
        result.translations[prefix] = {};
      }
      result.translations[prefix][langKey] = rest;
    } else {
      // For top-level translations, add them directly to the translations object
      result.translations[langKey] = rest;
    }
  }
};

export function flattenDeepTranslations(input: any, prefix: string = ''): any {
  // Handle arrays - process each item individually
  if (Array.isArray(input)) {
    return input.map((item) => flattenDeepTranslations(item, prefix));
  }

  // Early return for non-objects
  if (!isPlainObject(input)) {
    return input;
  }

  // If input is a Date, return it directly
  if (input instanceof Date) {
    return input;
  }

  // Create result object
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
      const nestedObj = {};

      // Copy all properties except translations
      for (const nestedKey in value) {
        if (nestedKey !== 'translations') {
          nestedObj[nestedKey] = value[nestedKey];
        }
      }

      // Process the nested object (without its translations)
      const currentPrefix = prefix ? `${prefix}.${key}` : key;
      result[key] = flattenDeepTranslations(nestedObj, currentPrefix);

      // Process the translations for this nested object
      processTranslations(value.translations, result, key);
    }
    // Regular object without translations
    else if (isPlainObject(value)) {
      result[key] = flattenDeepTranslations(
        value,
        prefix ? `${prefix}.${key}` : key,
      );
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

/**
 * Generates an example object with sample values for properties of a DTO class
 * @param dtoClass The DTO class to generate an example for
 * @param isGuest Whether the example is for a guest user
 * @returns An object with sample values for properties
 */
function generateTranslationExample<T extends object>(
  dtoClass: new () => T,
  isGuest: boolean = false,
): Record<string, any> {
  // Use class name as cache key
  const className = dtoClass.name;

  // Return cached result if available
  if (exampleCache.hasTranslation(className)) {
    return exampleCache.getTranslation(className)!;
  }

  const example: Record<string, any> = {};
  const instance = new dtoClass();

  // Get all property descriptors to access decorators
  for (const key of Object.keys(instance)) {
    // Check if the property is marked with @ApiHideProperty()
    // We can't directly detect @ApiHideProperty() through metadata keys
    // Instead, check if the property has @ApiProperty metadata
    const apiPropertyMetadata = Reflect.getMetadata(
      'swagger/apiModelProperties',
      instance,
      key,
    );

    // If the property has no @ApiProperty metadata, it's likely hidden
    if (!apiPropertyMetadata) {
      continue;
    }

    const type = Reflect.getMetadata('design:type', instance, key);

    // Process based on property type
    if (type === String) {
      if (apiPropertyMetadata && apiPropertyMetadata.example) {
        // Use the example from ApiProperty if available
        example[key] = apiPropertyMetadata.example;
      } else if (apiPropertyMetadata && apiPropertyMetadata.description) {
        // Use the description as a fallback
        example[key] = apiPropertyMetadata.description;
      } else {
        // If no metadata is found, try to get the property descriptor
        const descriptor = Object.getOwnPropertyDescriptor(
          Object.getPrototypeOf(instance),
          key,
        );
        if (descriptor && descriptor.get) {
          // If it's a getter, we can't easily get its metadata
          example[key] = `Sample ${key} value`;
        } else {
          // For regular properties, check if there are any decorators
          const decorators = Reflect.getMetadataKeys(instance, key);
          if (decorators.length > 0) {
            // Try to find any metadata that might contain a description
            for (const metadataKey of decorators) {
              const metadata = Reflect.getMetadata(metadataKey, instance, key);
              if (metadata && metadata.description) {
                example[key] = metadata.description;
                break;
              }
            }
            // If no description was found in any metadata, use a default value
            if (!example[key]) {
              example[key] = `Sample ${key} value`;
            }
          } else {
            // No decorators found, use a default value
            example[key] = `Sample ${key} value`;
          }
        }
      }
    } else if (type === Number) {
      // For number properties, check if there's an example in the metadata
      if (apiPropertyMetadata && apiPropertyMetadata.example) {
        example[key] = apiPropertyMetadata.example;
      } else {
        // Default to a sample number value
        example[key] = 42; // Arbitrary sample number
      }
    } else if (Array.isArray(instance[key]) || type === Array) {
      // For array properties, check if there's an example in the metadata
      if (apiPropertyMetadata && apiPropertyMetadata.example) {
        example[key] = apiPropertyMetadata.example;
      } else if (
        apiPropertyMetadata &&
        apiPropertyMetadata.type === 'array' &&
        apiPropertyMetadata.items
      ) {
        // If it's an array of objects, extract examples from the items schema
        if (
          apiPropertyMetadata.items.type === 'object' &&
          apiPropertyMetadata.items.properties
        ) {
          // Create an array with one example object based on the properties schema
          const itemExample = {};
          for (const propName in apiPropertyMetadata.items.properties) {
            const propSchema = apiPropertyMetadata.items.properties[propName];
            if (propSchema.example) {
              itemExample[propName] = propSchema.example;
            } else {
              itemExample[propName] = `Sample ${propName} value`;
            }
          }
          example[key] = [itemExample];
        } else {
          // For arrays of primitive types, provide a sample array with one item
          example[key] = [`Sample ${key} item`];
        }
      } else {
        // Default to an empty array if no example or schema is available
        example[key] = [];
      }
    } else if (
      type === Object ||
      (type && type.prototype && type.prototype.constructor)
    ) {
      // For object properties, check if there's an example in the metadata
      if (apiPropertyMetadata && apiPropertyMetadata.example) {
        example[key] = apiPropertyMetadata.example;
      } else {
        // Otherwise, provide a sample object with meaningful content
        example[key] = { sampleKey: `Sample value for ${key}` };
      }
    } else {
      // For other types, check if there's an example in the metadata
      if (apiPropertyMetadata && apiPropertyMetadata.example) {
        example[key] = apiPropertyMetadata.example;
      } else {
        // Otherwise, provide a default value
        example[key] = `Sample ${key} value`;
      }
    }
  }

  // Cache the result for future calls
  if (isGuest) {
    exampleCache.setGuestTranslation(className, example);
  } else {
    exampleCache.setTranslation(className, example);
  }

  return example;
}

/**
 * Generates an example object with sample values for properties of a DTO class
 * This function is for objects that are not related to Language
 * @param dtoClass The DTO class to generate an example for
 * @param isGuest Whether the example is for a guest user
 * @returns An object with sample values for properties
 */
export function generateExample<T extends object>(
  dtoClass: new () => T,
  isGuest: boolean = false,
): Record<string, any> {
  // Use class name as cache key
  const className = dtoClass.name;

  // Return cached result if available
  if (exampleCache.hasTranslation(className)) {
    return exampleCache.getTranslation(className)!;
  }

  // Delegate to the internal implementation
  const example = generateTranslationExample(dtoClass, isGuest);

  // Cache the result for future calls
  if (isGuest) {
    exampleCache.setGuestTranslation(className, example);
  } else {
    exampleCache.setTranslation(className, example);
  }

  return example;
}

/**
 * Generates example objects for all languages in the Language enum
 * @param dtoClass The DTO class to generate examples for
 * @param isGuest Whether the examples are for a guest user
 * @returns An object with language codes as keys and example objects as values
 */
export function generateExampleForTranslations<T extends object>(
  dtoClass: new () => T,
  isGuest: boolean = false,
): Record<string, Record<string, any>> {
  // Use class name as cache key
  const className = dtoClass.name;

  // Return cached result if available
  if (exampleCache.hasTranslations(className)) {
    return exampleCache.getTranslations(className)!;
  }

  // Generate unique examples for each language
  const result = Object.values(Language).reduce(
    (acc, language) => {
      // Create a custom example for each language
      const example = generateTranslationExample(dtoClass, isGuest);

      // Customize the example based on the language
      if (example.title) {
        example.title = `${example.title} (${language})`;
      }
      if (example.description) {
        example.description = `${example.description} in ${language} language`;
      }
      if (example.content) {
        example.content = `Sample content in ${language} language`;
      }
      if (example.slug) {
        example.slug = `sample-slug-${language.toLowerCase()}`;
      }

      acc[language] = example;
      return acc;
    },
    {} as Record<string, Record<string, any>>,
  );

  // Cache the result for future calls
  if (isGuest) {
    exampleCache.setGuestTranslations(className, result);
  } else {
    exampleCache.setTranslations(className, result);
  }

  return result;
}
