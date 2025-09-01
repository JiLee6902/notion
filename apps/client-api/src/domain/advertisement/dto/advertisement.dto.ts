import { Optional } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';
import { TypeAds } from '@watch/common';
import { Advertisement } from '@watch/database';
import { Type } from 'class-transformer';
import { IsEnum } from 'class-validator';
import { format } from 'date-fns';

export class GetAdvertisementQueryDto {
  @ApiProperty({ description: 'type ads', enum: TypeAds, required: false })
  @Optional()
  @IsEnum(TypeAds)
  type: TypeAds = TypeAds.HOME;
}

export class GetAdvertisemenByNumberAndTypeQueryDto {
  @ApiProperty({ description: 'type ads', enum: TypeAds, required: false })
  @Optional()
  @IsEnum(TypeAds)
  type: TypeAds = TypeAds.HOME;

  @ApiProperty({ description: 'number, default = 1', required: false })
  @Optional()
  @Type(() => Number)
  number: number = 1;
}

export class AdvertisementResponseDto {
  @ApiProperty({ description: 'ID ads' })
  id: string;

  @ApiProperty({ description: 'url image' })
  urlImage: string;

  @ApiProperty({ description: 'url page' })
  urlPage: string;

  @ApiProperty({ description: 'Trạng thái hoạt động' })
  active: boolean;

  @ApiProperty({ description: 'Loại quảng cáo' })
  type: TypeAds;

  @ApiProperty({ description: 'Số thứ tự quảng cáo' })
  number: number;

  @ApiProperty({ description: 'Người tạo bài viết' })
  createdBy: string;

  @ApiProperty({ description: 'Người cập nhật bài viết' })
  updatedBy: string;

  @ApiProperty({ description: 'Ngày tạo bài viết' })
  createdAt: string | undefined;

  @ApiProperty({ description: 'Ngày cập nhật bài viết' })
  updatedAt: string | undefined;
}

export class AdvertisementMapper {
  static toDetailResponse(
    cateArticle: Advertisement | null,
  ): AdvertisementResponseDto {
    if (!cateArticle || Object.keys(cateArticle).length === 0) {
      return {} as AdvertisementResponseDto;
    }
    const response = new AdvertisementResponseDto();

    response.id = cateArticle.id;
    response.urlImage = cateArticle.urlImage;
    response.urlPage = cateArticle.urlPage;
    response.active = cateArticle.active;
    response.type = cateArticle.type as TypeAds;
    response.number = cateArticle.number;
    response.createdBy = cateArticle.createdBy;
    response.updatedBy = cateArticle.updatedBy;
    response.createdAt = this.formatDate('yyyy-MM-dd', cateArticle.createdAt);
    response.updatedAt = this.formatDate('yyyy-MM-dd', cateArticle.updatedAt);
    return response;
  }

  static toListResponse(
    advertisements: Advertisement[],
    length: number,
  ): AdvertisementResponseDto[] {
    const result: Advertisement[] = [];
    for (let i = 0; i < length; i++) {
      const ad = advertisements.find((a) => a.number === i + 1);
      if (!ad) {
        result.push({} as Advertisement);
      } else {
        result.push(ad);
      }
    }
    return result.map((re) => AdvertisementMapper.toDetailResponse(re));
  }

  static formatDate(dateFormat: string, date?: Date): string | undefined {
    return date ? format(new Date(date), dateFormat) : undefined;
  }
}
