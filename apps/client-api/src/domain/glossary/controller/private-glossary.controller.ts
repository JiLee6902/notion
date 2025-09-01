import {
  ApiBearerAuth,
  ApiExtraModels,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AppLoggerService } from '@watch/logger';
import { PrivateGlossaryService } from '../service';
import { DtoResponse, PageResponse } from '@watch/common';
import { ErrorHandlerService, GlossaryError } from '@watch/error';
import {
  FilterGlossaryRequest,
  GlossaryBookmarkResponseDto,
  GlossaryDto,
  GlossaryTranslationDto,
} from '../dto';
import { JwtAuthGuard } from '../../auth';

@ApiTags('Glossary API - Private')
@Controller('/api/private/v1/glossaries')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
export class PrivateGlossaryController {
  constructor(
    private readonly privateGlossaryService: PrivateGlossaryService,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(PrivateGlossaryController.name);
    this.errorHandlerService.setContext(PrivateGlossaryController.name);
    this.logger.log(`${PrivateGlossaryController.name} initialized`);
  }

  @ApiOperation({
    summary: 'Bookmark a glossary',
    description: 'Bookmark a glossary for the current user',
  })
  @ApiResponse({
    status: 200,
    description: 'Glossary bookmarked successfully',
    type: GlossaryBookmarkResponseDto,
  })
  @Post(':glossaryId/bookmark')
  @ApiExtraModels(GlossaryTranslationDto)
  async bookmarkGlossary(
    @Param('glossaryId') glossaryId: string,
    @Req() req: any,
  ): Promise<DtoResponse<GlossaryDto>> {
    const customerId = req.user.id;
    this.logger.log('Bookmarking glossary', { customerId, glossaryId });
    try {
      const result = await this.privateGlossaryService.bookmarkGlossary(
        customerId,
        glossaryId,
      );
      this.logger.log(`Glossary bookmarked successfully`, { result });
      return DtoResponse.ok<GlossaryDto>(result);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        GlossaryError.ERROR_WHILE_BOOKMARK_GLOSSARY,
        error,
        { customerId, glossaryId },
      );
    }
  }

  @ApiOperation({
    summary: 'Remove a glossary bookmark',
    description: 'Remove a glossary bookmark for the current user',
  })
  @ApiResponse({
    status: 200,
    description: 'Glossary bookmark removed successfully',
    type: GlossaryBookmarkResponseDto,
  })
  @Delete(':glossaryId/bookmark')
  @ApiExtraModels(GlossaryTranslationDto)
  async removeGlossaryBookmark(
    @Param('glossaryId') glossaryId: string,
    @Req() req: any,
  ): Promise<DtoResponse<GlossaryDto>> {
    const customerId = req.user.id;

    this.logger.log('Removing glossary bookmark', { customerId, glossaryId });

    try {
      const result = await this.privateGlossaryService.removeGlossaryBookmark(
        customerId,
        glossaryId,
      );

      const response = GlossaryBookmarkResponseDto.create(glossaryId, false);

      this.logger.log(`Glossary bookmark removed successfully`, { response });
      return DtoResponse.ok<GlossaryDto>(result);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        GlossaryError.ERROR_WHILE_REMOVE_GLOSSARY_BOOKMARK,
        error,
        { customerId, glossaryId },
      );
    }
  }

  @ApiOperation({
    summary: 'Get user bookmarked glossaries',
    description: 'Get all glossaries that the current user has bookmarked',
  })
  @ApiResponse({
    status: 200,
    description: 'Bookmarked glossaries retrieved successfully',
    type: PageResponse<GlossaryDto>,
  })
  @Get('bookmarked')
  @ApiExtraModels(GlossaryTranslationDto)
  async getBookmarkedGlossaries(
    @Query() query: FilterGlossaryRequest,
    @Req() req: any,
  ): Promise<PageResponse<GlossaryDto>> {
    const customerId = req.user.id;
    this.logger.log('Getting bookmarked glossaries', { customerId, query });
    try {
      if (customerId) {
        query.currentUserId = customerId;
      }
      const glossaries =
        await this.privateGlossaryService.getBookmarkedGlossaries(query);
      this.logger.log(`Bookmarked glossaries retrieved successfully`, {
        count: glossaries.contents.length,
      });
      return PageResponse.ok<GlossaryDto>(
        glossaries.pagination,
        glossaries.contents,
      );
    } catch (error) {
      throw this.errorHandlerService.handleError(
        GlossaryError.ERROR_WHILE_GET_BOOKMARKED_GLOSSARIES,
        error,
        { customerId, query },
      );
    }
  }
}
