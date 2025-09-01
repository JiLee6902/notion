import { Injectable } from '@nestjs/common';
import { AppLoggerService } from '@watch/logger';
import { GlobalSearchRepository } from '../repository';
import { ErrorHandlerService, ProfileError } from '@watch/error';
import { SearchGlobalRequest, SearchGlobalResponse } from '../dto';

@Injectable()
export class GlobalSearchService {
  constructor(
    private readonly globalSearchRepository: GlobalSearchRepository,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(GlobalSearchService.name);
    this.errorHandlerService.setContext(GlobalSearchService.name);
    this.logger.log(`${GlobalSearchService.name} initialized`);
  }

  /**
   * Perform a global search across profiles, glossaries, products, and repositories
   * @param query The search query parameters
   * @returns A response containing the search results
   */
  async globalSearch(query: SearchGlobalRequest) {
    try {
      this.logger.log('Global search', { query });
      const [profiles, glossaries, products, repository, article] =
        await Promise.all([
          this.globalSearchRepository.searchProfile(query),
          this.globalSearchRepository.searchGlossary(query),
          this.globalSearchRepository.searchProduct(query),
          this.globalSearchRepository.searchRepository(query),
          this.globalSearchRepository.searchArticle(query),
        ]);

      const searchResponse: SearchGlobalResponse = {
        glossaries: glossaries.contents,
        profiles: profiles.contents,
        products: products.contents,
        repositories: repository.contents,
        articles: article.contents,
      };
      this.logger.log(`Global search completed successfully`, {
        searchResponse,
      });
      return searchResponse;
    } catch (error) {
      throw this.errorHandlerService.handleError(
        ProfileError.ERROR_WHILE_FILTER_PROFILES,
        error,
        { query },
      );
    }
  }
}
