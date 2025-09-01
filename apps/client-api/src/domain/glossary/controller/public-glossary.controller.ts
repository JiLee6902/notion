import {
  ApiBearerAuth,
  ApiExtraModels,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Controller, Get, Param, Query, Req, UseGuards } from '@nestjs/common';
import { AppLoggerService } from '@watch/logger';
import { PublicGlossaryService } from '../service';
import { DtoResponse, PageResponse } from '@watch/common';
import { ErrorHandlerService, GlossaryError } from '@watch/error';
import {
  FilterGlossaryRequest,
  GlossaryDto,
  GlossaryTranslationDto,
} from '../dto';
import { JwtAuthGuard } from '../../auth';

@ApiTags('Glossary API - Public')
@Controller('/api/public/v1/glossaries')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
export class PublicGlossaryController {
  constructor(
    private readonly publicGlossaryService: PublicGlossaryService,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(PublicGlossaryController.name);
    this.errorHandlerService.setContext(PublicGlossaryController.name);
    this.logger.log(`${PublicGlossaryController.name} initialized`);
  }

  @ApiOperation({
    summary: 'Get word of the day',
    description: 'Get the current word of the day glossary',
  })
  @ApiResponse({
    status: 200,
    description: 'Word of the day found successfully',
    type: GlossaryDto,
  })
  @Get('word-of-the-day')
  @ApiExtraModels(GlossaryTranslationDto)
  async getWordOfTheDay(@Req() req?: any): Promise<DtoResponse<GlossaryDto>> {
    this.logger.log('Get word of the day');
    try {
      const customerId = req?.user?.id;
      const glossary =
        await this.publicGlossaryService.getWordOfTheDay(customerId);
      return DtoResponse.ok<GlossaryDto>(glossary);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        GlossaryError.ERROR_WHILE_FIND_WORD_OF_THE_DAY,
        error,
      );
    }
  }

  @ApiOperation({
    summary: 'Get glossary by ID',
    description: 'Get a glossary by its ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Glossary found successfully',
    type: GlossaryDto,
  })
  @Get(':id')
  @ApiExtraModels(GlossaryTranslationDto)
  async getGlossaryById(
    @Param('id') id: string,
    @Req() req?: any,
  ): Promise<DtoResponse<GlossaryDto>> {
    this.logger.log('Get glossary by ID', { id });
    try {
      const customerId = req?.user?.id;
      const glossary = await this.publicGlossaryService.getGlossaryById(
        id,
        customerId,
      );
      return DtoResponse.ok<GlossaryDto>(glossary);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        GlossaryError.ERROR_WHILE_FIND_GLOSSARY_BY_ID,
        error,
        { id },
      );
    }
  }

  @ApiOperation({
    summary: 'Get all glossaries',
    description: 'Get all glossaries',
  })
  @ApiResponse({
    status: 200,
    description: 'Glossarys found successfully',
    type: GlossaryDto,
  })
  @Get()
  @ApiExtraModels(GlossaryTranslationDto)
  async filterGlossaries(
    @Query() query: FilterGlossaryRequest,
    @Req() req?: any,
  ): Promise<PageResponse<GlossaryDto>> {
    this.logger.log('Filter glossaries', { query });
    try {
      const customerId = req?.user?.id;
      if (customerId) {
        query.currentUserId = customerId;
      }
      const glossaries = await this.publicGlossaryService.filter(query);
      this.logger.log(`Glossaries filtered successfully`, { glossaries });
      return PageResponse.ok<GlossaryDto>(
        glossaries.pagination,
        glossaries.contents,
      );
    } catch (error) {
      this.errorHandlerService.handleError(
        GlossaryError.ERROR_WHILE_FILTER_GLOSSARYS,
        error,
        { query },
      );
    }
  }
}
