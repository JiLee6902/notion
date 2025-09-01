import { ApiProperty } from '@nestjs/swagger';

/**
 * Base Pagination Structure
 */
export class Pagination {
  @ApiProperty({ default: 0 })
  total!: number;

  @ApiProperty({ default: 0 })
  totalPages!: number;

  @ApiProperty({ default: 0 })
  limit!: number;

  @ApiProperty({ default: true })
  first!: boolean;

  @ApiProperty({ default: true })
  last!: boolean;

  @ApiProperty({ default: true })
  hasNext!: boolean;

  @ApiProperty({ default: true })
  hasPrevious!: boolean;

  @ApiProperty({ default: 0 })
  nextPage!: number;

  @ApiProperty({ default: 0 })
  previousPage!: number;

  /**
   * Static method to map pagination data
   */
  static map(total: number, page: number, limit: number): Pagination {
    const totalPages = Math.ceil(total / limit);
    return {
      total,
      limit,
      totalPages,
      first: page === 1,
      last: page === totalPages,
      hasNext: page < totalPages,
      hasPrevious: page > 1,
      nextPage: page < totalPages ? page + 1 : null,
      previousPage: page > 1 ? page - 1 : null,
    } as Pagination;
  }
}

export class ResultObject<T> {
  @ApiProperty({ default: 0 })
  count: number;

  @ApiProperty({ type: () => [Object] })
  rows: T[];

  @ApiProperty({ default: 0 })
  total?: number;

  constructor(rows: T[], total?: number) {
    this.rows = rows || [];
    this.count = this.rows.length;
    this.total = total ?? 0;
  }
}
export class ListResult<T> {
  @ApiProperty({ type: () => ResultObject })
  objects: ResultObject<T>;

  @ApiProperty({ type: () => Object, required: false })
  extraData?: Record<string, any>;

  constructor(content: T[], total: number, extraData?: Record<string, any>) {
    this.objects = new ResultObject(content, total);
    this.extraData = extraData;
  }
}
export class PageResponse<T> {
  @ApiProperty({ default: 200 })
  code: number;

  @ApiProperty({ type: () => ListResult })
  results: ListResult<T>;

  @ApiProperty({ type: () => Pagination })
  pagination: Pagination;

  constructor(
    pagination: Pagination,
    content: T[],
    extraData?: Record<string, any>,
  ) {
    this.code = 200;
    this.pagination = pagination;
    this.results = new ListResult(content, pagination.total, extraData);
  }

  static ok<T>(
    page: Pagination,
    content: T[],
    extraData?: Record<string, any>,
  ): PageResponse<T> {
    return new PageResponse(page, content, extraData);
  }

  static async okAll<T>(content: T[]): Promise<PageResponse<T>> {
    const page = await Pagination.map(content.length, 1, content.length);
    return new PageResponse(page, content);
  }
}

export class Page {
  contents: any[];
  pagination: Pagination;

  constructor(contents: any[], pagination: Pagination) {
    this.contents = contents;
    this.pagination = pagination;
  }

  static map<T>(contents: T[], total: number, query: any): Page {
    return new Page(contents, Pagination.map(total, query.page, query.limit));
  }
}
