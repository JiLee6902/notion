import { flattenDeepTranslations } from './multiple-language.response';
import { Language } from '@watch/common/enum/language.enum';

describe('flattenDeepTranslations', () => {
  it('should flatten top-level translations', () => {
    const input = {
      id: '1',
      translations: [
        { language: Language.EN, title: 'Title EN' },
        { language: Language.KO, title: 'Title KO' },
      ],
      slug: 'abc',
    };

    const result = flattenDeepTranslations(input);

    expect(result.id).toBe('1');
    expect(result.slug).toBe('abc');
    expect(result.translations.en).toEqual({ title: 'Title EN' });
    expect(result.translations.ko).toEqual({ title: 'Title KO' });
  });

  it('should flatten nested object with translations (e.g. author)', () => {
    const input = {
      id: '1',
      slug: 'abc',
      author: {
        id: 'a1',
        translations: [
          { language: Language.EN, name: 'John' },
          { language: Language.KO, name: '존' },
        ],
      },
    };

    const result = flattenDeepTranslations(input);

    expect(result.id).toBe('1');
    expect(result.slug).toBe('abc');
    expect(result.author.id).toBe('a1');
    expect(result.translations.author.en).toEqual({ name: 'John' });
    expect(result.translations.author.ko).toEqual({ name: '존' });
  });

  it('should handle both top-level and nested translations', () => {
    const input = {
      id: '2',
      slug: 'example',
      translations: [
        { language: Language.EN, title: 'EN Title' },
        { language: Language.KO, title: 'KO Title' },
      ],
      category: {
        code: 'news',
        translations: [
          { language: Language.EN, label: 'News' },
          { language: Language.KO, label: '뉴스' },
        ],
      },
    };

    const result = flattenDeepTranslations(input);

    expect(result.id).toBe('2');
    expect(result.slug).toBe('example');
    expect(result.translations.en).toEqual({ title: 'EN Title' });
    expect(result.translations.ko).toEqual({ title: 'KO Title' });
    expect(result.category.code).toBe('news');
    expect(result.translations.category.en).toEqual({ label: 'News' });
    expect(result.translations.category.ko).toEqual({ label: '뉴스' });
  });

  it('should skip flattening if no translations field exists', () => {
    const input = {
      id: '3',
      title: 'Static Title',
      author: {
        id: 'a2',
        name: 'Alice',
      },
    };

    const result = flattenDeepTranslations(input);

    expect(result.id).toBe('3');
    expect(result.title).toBe('Static Title');
    expect(result.author.id).toBe('a2');
    expect(result.author.name).toBe('Alice');
  });

  it('should handle an array of objects with translations', () => {
    const input = [
      {
        id: '1',
        translations: [
          { language: Language.EN, title: 'Title 1 EN' },
          { language: Language.KO, title: 'Title 1 KO' },
        ],
        slug: 'slug-1',
      },
      {
        id: '2',
        translations: [
          { language: Language.EN, title: 'Title 2 EN' },
          { language: Language.KO, title: 'Title 2 KO' },
        ],
        slug: 'slug-2',
      },
    ];

    const result = flattenDeepTranslations(input);

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(2);

    // Check first item
    expect(result[0].id).toBe('1');
    expect(result[0].slug).toBe('slug-1');
    expect(result[0].translations.en).toEqual({ title: 'Title 1 EN' });
    expect(result[0].translations.ko).toEqual({ title: 'Title 1 KO' });

    // Check second item
    expect(result[1].id).toBe('2');
    expect(result[1].slug).toBe('slug-2');
    expect(result[1].translations.en).toEqual({ title: 'Title 2 EN' });
    expect(result[1].translations.ko).toEqual({ title: 'Title 2 KO' });
  });

  it('should handle an array of mixed objects (with and without translations)', () => {
    const input = [
      {
        id: '1',
        translations: [
          { language: Language.EN, title: 'Title 1 EN' },
          { language: Language.KO, title: 'Title 1 KO' },
        ],
        slug: 'slug-1',
      },
      {
        id: '2',
        title: 'Static Title',
        slug: 'slug-2',
      },
    ];

    const result = flattenDeepTranslations(input);

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(2);

    // Check first item (with translations)
    expect(result[0].id).toBe('1');
    expect(result[0].slug).toBe('slug-1');
    expect(result[0].translations.en).toEqual({ title: 'Title 1 EN' });
    expect(result[0].translations.ko).toEqual({ title: 'Title 1 KO' });

    // Check second item (without translations)
    expect(result[1].id).toBe('2');
    expect(result[1].title).toBe('Static Title');
    expect(result[1].slug).toBe('slug-2');
  });

  it('should handle an array with complex nested objects', () => {
    const input = [
      {
        id: '1',
        translations: [
          { language: Language.EN, title: 'Title 1 EN' },
          { language: Language.KO, title: 'Title 1 KO' },
        ],
        category: {
          code: 'news',
          translations: [
            { language: Language.EN, label: 'News' },
            { language: Language.KO, label: '뉴스' },
          ],
        },
      },
      {
        id: '2',
        translations: [
          { language: Language.EN, title: 'Title 2 EN' },
          { language: Language.KO, title: 'Title 2 KO' },
        ],
        author: {
          id: 'a1',
          translations: [
            { language: Language.EN, name: 'John' },
            { language: Language.KO, name: '존' },
          ],
        },
      },
    ];

    const result = flattenDeepTranslations(input);

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(2);

    // Check first item
    expect(result[0].id).toBe('1');
    expect(result[0].translations.en).toEqual({ title: 'Title 1 EN' });
    expect(result[0].translations.ko).toEqual({ title: 'Title 1 KO' });
    expect(result[0].category.code).toBe('news');
    expect(result[0].translations.category.en).toEqual({ label: 'News' });
    expect(result[0].translations.category.ko).toEqual({ label: '뉴스' });

    // Check second item
    expect(result[1].id).toBe('2');
    expect(result[1].translations.en).toEqual({ title: 'Title 2 EN' });
    expect(result[1].translations.ko).toEqual({ title: 'Title 2 KO' });
    expect(result[1].author.id).toBe('a1');
    expect(result[1].translations.author.en).toEqual({ name: 'John' });
    expect(result[1].translations.author.ko).toEqual({ name: '존' });
  });

  it('should handle an empty array', () => {
    const input = [];
    const result = flattenDeepTranslations(input);

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(0);
  });
});
