import {
  ApiExtraModels,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Controller, Get, Param, Query } from '@nestjs/common';
import { AppLoggerService } from '@watch/logger';
import { HandbookService } from '../service';
import { DtoResponse } from '@watch/common';
import { ErrorHandlerService, HandbookError } from '@watch/error';
import {
  FilterHandbookRequest,
  HandbookDetailDto,
  HandbookFilterResponse,
  HandbookFilterResponseWrapper,
  HandbookTranslationDetailDto,
  HandbookTranslationFilterResponse,
} from '../dto';

@ApiTags('Handbook API')
@Controller('/api/public/v1/handbooks')
export class HandbookController {
  constructor(
    private readonly handbookService: HandbookService,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(HandbookController.name);
    this.errorHandlerService.setContext(HandbookController.name);
    logger.log(`${HandbookController.name} initialized`);
  }

  @ApiOperation({
    summary: 'Get picked handbook for the homepage',
    description: 'Get the picked handbook for the homepage',
  })
  @ApiResponse({
    status: 200,
    description: 'The picked handbook found successfully',
    type: HandbookDetailDto,
  })
  @Get('is-picked')
  @ApiExtraModels(HandbookTranslationFilterResponse)
  async getLatestHandbook(): Promise<
    DtoResponse<HandbookFilterResponse | null>
  > {
    this.logger.log('Get the picked handbook');
    try {
      const handbook = await this.handbookService.getPickedHandbook();
      this.logger.log(`The picked handbook found successfully`, { handbook });
      return DtoResponse.ok<HandbookFilterResponse | null>(handbook);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        HandbookError.ERROR_WHILE_GET_PICKED_HANDBOOK,
        error,
      );
    }
  }

  @ApiOperation({
    summary: 'Get detail handbooks',
    description: 'Get all handbooks by ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Handbook found successfully',
    type: HandbookDetailDto,
  })
  @Get(':id')
  @ApiExtraModels(HandbookTranslationDetailDto)
  async getHandbookById(
    @Param('id') id: string,
  ): Promise<DtoResponse<HandbookDetailDto>> {
    this.logger.log('Get handbook by ID', { id });
    try {
      const handbook = await this.handbookService.getHandbookById(id);
      this.logger.log(`Handbook found successfully`, { handbook });
      return DtoResponse.ok<HandbookDetailDto>(handbook);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        HandbookError.ERROR_WHILE_FIND_HANDBOOK_BY_ID,
        error,
        { id },
      );
    }
  }

  @ApiOperation({
    summary: 'Get all handbooks',
    description: 'Get all handbooks',
  })
  @ApiResponse({
    status: 200,
    description: 'Handbooks found successfully',
    type: HandbookFilterResponseWrapper,
  })
  @Get()
  @ApiExtraModels(HandbookTranslationFilterResponse)
  async filterHandbooks(
    @Query() query: FilterHandbookRequest,
  ): Promise<HandbookFilterResponseWrapper> {
    this.logger.log('Filter handbooks', { query });
    try {
      const handbooks = await this.handbookService.filter(query);
      this.logger.log(`Handbooks filtered successfully`, { handbooks });
      return HandbookFilterResponseWrapper.fromHandbooks(handbooks.contents);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        HandbookError.ERROR_WHILE_FILTER_HANDBOOKS,
        error,
        { query },
      );
    }
  }
}
