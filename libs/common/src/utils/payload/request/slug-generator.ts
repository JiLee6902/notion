/**
 * Utility functions for generating slugs from text
 */

/**
 * Generates a URL-friendly slug from a given string
 *
 * @param text - The text to convert to a slug
 * @param options - Optional configuration for slug generation
 * @returns A URL-friendly slug
 */
export function generateSlug(
  text: string,
  options: {
    lowercase?: boolean;
    separator?: string;
    removeStopWords?: boolean;
    maxLength?: number;
    addTimestamp?: boolean;
    timestampPosition?: 'prefix' | 'suffix';
  } = {},
): string {
  if (!text) return '';

  const {
    lowercase = true,
    separator = '-',
    removeStopWords = false,
    maxLength = 100,
    addTimestamp = false,
    timestampPosition = 'suffix',
  } = options;

  // Common stop words that can be removed
  const stopWords = removeStopWords
    ? [
        'a',
        'an',
        'the',
        'and',
        'or',
        'but',
        'in',
        'on',
        'at',
        'to',
        'for',
        'with',
        'by',
      ]
    : [];

  // Convert to lowercase if specified
  let slug = lowercase ? text.toLowerCase() : text;

  // Replace diacritics (accented characters)
  slug = slug.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  // Replace spaces and special characters with separator
  slug = slug.replace(/[^\w\s-]/g, '');

  // Replace spaces with separator
  slug = slug.replace(/[\s_]+/g, separator);

  // Remove stop words if specified
  if (removeStopWords && stopWords.length > 0) {
    const words = slug.split(separator);
    const filteredWords = words.filter((word) => !stopWords.includes(word));
    slug = filteredWords.join(separator);
  }

  // Remove duplicate separators
  slug = slug.replace(new RegExp(`${separator}+`, 'g'), separator);

  // Remove leading and trailing separators
  slug = slug.replace(new RegExp(`^${separator}|${separator}$`, 'g'), '');

  // Add timestamp if specified
  if (addTimestamp) {
    // Generate timestamp (Unix timestamp in milliseconds)
    const timestamp = Date.now().toString();

    // Calculate available length for the slug part if maxLength is specified
    let availableLength = maxLength;
    if (maxLength > 0) {
      // Reserve space for timestamp and separator
      availableLength = maxLength - timestamp.length - separator.length;

      // Ensure we have at least some space for the original slug
      if (availableLength < 10) {
        availableLength = 10;
      }

      // Truncate slug if needed
      if (slug.length > availableLength) {
        slug = slug.substring(0, availableLength);

        // Ensure we don't cut in the middle of a word
        if (slug.lastIndexOf(separator) > 0) {
          slug = slug.substring(0, slug.lastIndexOf(separator));
        }
      }
    }

    // Add timestamp based on position
    if (timestampPosition === 'prefix') {
      slug = `${timestamp}${separator}${slug}`;
    } else {
      slug = `${slug}${separator}${timestamp}`;
    }
  } else {
    // Truncate to maxLength if specified (only if no timestamp is added)
    if (maxLength > 0 && slug.length > maxLength) {
      slug = slug.substring(0, maxLength);

      // Ensure we don't cut in the middle of a word
      if (slug.lastIndexOf(separator) > 0) {
        slug = slug.substring(0, slug.lastIndexOf(separator));
      }
    }
  }

  return slug;
}
