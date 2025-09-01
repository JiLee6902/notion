import { Controller, Get, Param, Query } from '@nestjs/common';
import {
  ApiExtraModels,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { DtoResponse, Page, PageResponse } from '@watch/common';

import {
  FilterFrameRequest,
  FrameDto,
  FramePageDto,
  FrameTranslationDto,
  FrameTranslationPageDto,
} from '../dto';
import { FrameService } from '../service';
import { AppLoggerService } from '@watch/logger';
import { ErrorHandlerService } from '@watch/error';
import { FrameError } from '@watch/error/message/frame-error.message';

@ApiTags('Frame API')
@Controller('/api/public/v1/frames')
@ApiExtraModels(FrameTranslationDto)
export class FrameController {
  constructor(
    private readonly frameService: FrameService,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.errorHandlerService.setContext(FrameController.name);
    this.logger.setContext(FrameController.name);
    logger.log(`${FrameController.name} initialized`);
  }

  @ApiOperation({
    summary: 'Get all frames',
    description: 'Get all frames with filtering options',
  })
  @ApiResponse({
    status: 200,
    description: 'Frames found successfully',
    type: FrameDto,
  })
  @Get()
  @ApiExtraModels(FrameTranslationPageDto)
  async filterFrames(
    @Query() query: FilterFrameRequest,
  ): Promise<PageResponse<FramePageDto>> {
    try {
      this.logger.log(`Filter frames`, { query });
      const frames = await this.frameService.filterAll(query);
      this.logger.log(`Frames filtered successfully`, { frames });
      return PageResponse.ok<FramePageDto>(frames.pagination, frames.contents);
    } catch (error) {
      this.errorHandlerService.handleError(
        FrameError.ERROR_WHILE_FILTER_FRAMES,
        error,
        { query },
      );
    }
  }

  @ApiOperation({
    summary: 'Get latest frame',
    description: 'Get the most recently created frame',
  })
  @ApiResponse({
    status: 200,
    description: 'Latest frame found successfully',
    type: FrameDto,
  })
  @Get('latest')
  async getLatestFrame(): Promise<DtoResponse<FrameDto>> {
    try {
      this.logger.log('Getting latest frame');
      const frame = await this.frameService.getLatestFrame();
      this.logger.log('Latest frame found successfully', { frame });
      return DtoResponse.ok<FrameDto>(frame);
    } catch (error) {
      this.errorHandlerService.handleError(
        FrameError.ERROR_WHILE_FIND_FRAME_BY_ID,
        error,
      );
    }
  }
  @ApiOperation({
    summary: 'Get detail frame',
    description: 'Get frame by ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Frame found successfully',
    type: FrameDto,
  })
  @Get(':id')
  async getFrameById(@Param('id') id: string): Promise<DtoResponse<FrameDto>> {
    this.logger.log('Get frame by ID', { id });
    try {
      const frame = await this.frameService.getFrameById(id);
      this.logger.log(`Frame found successfully`, { frame });
      return DtoResponse.ok<FrameDto>(frame);
    } catch (error) {
      this.errorHandlerService.handleError(
        FrameError.ERROR_WHILE_FIND_FRAME_BY_ID,
        error,
        { id },
      );
    }
  }
}
