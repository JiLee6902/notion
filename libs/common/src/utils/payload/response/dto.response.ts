import { ApiProperty } from '@nestjs/swagger';

export class Result<T> {
  @ApiProperty()
  object: T;

  constructor(object: T) {
    this.object = object;
  }
}

export class DtoResponse<T> {
  @ApiProperty()
  code: number;

  @ApiProperty({ type: () => Result })
  results: Result<T>;

  constructor(code: number, results: Result<T>) {
    this.code = code;
    this.results = results;
  }

  static ok<T>(body: T): DtoResponse<T> {
    return new DtoResponse(200, new Result(body));
  }

  static created<T>(body: T): DtoResponse<T> {
    return new DtoResponse(201, new Result(body));
  }
}
