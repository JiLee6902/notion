import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Customer, Product } from '@watch/database/entities';
import { DataSource, QueryRunner, Repository } from 'typeorm';
import { AppLoggerService } from '@watch/logger';
import { ErrorHandlerService, ProductError } from '@watch/error';

@Injectable()
export class ProductRepository {
  constructor(
    @InjectRepository(Product)
    private readonly profileRepository: Repository<Product>,
    private readonly dataSource: DataSource,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(ProductRepository.name);
    this.errorHandlerService.setContext(ProductRepository.name);
  }
}
