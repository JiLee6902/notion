import { HttpException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, QueryRunner, Repository } from 'typeorm';
import { AuthError, ErrorHandlerService, InternalServerErrorException } from '@watch/error';
import { Admin } from '@watch/database';
import { AppLoggerService } from '@watch/logger';

@Injectable()
export class AuthRepository {
  constructor(
    @InjectRepository(Admin)
    private readonly adminRepository: Repository<Admin>,
    private readonly dataSource: DataSource,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(AuthRepository.name);
    this.errorHandlerService.setContext(AuthRepository.name);
    this.logger.log('Auth Repository initialized');
  }

  async findAdminById(
    id: string,
    queryRunner: QueryRunner | null = null,
  ): Promise<Admin | null> {
    try {
      this.logger.log(`Finding admin by ID`, { id });
      let admin: Admin | PromiseLike<Admin | null> | null;
      if (queryRunner) {
        admin = await queryRunner.manager.findOne(Admin, {
          where: { id },
        });
      } else {
        admin = await this.adminRepository.findOne({ where: { id } });
      }
      if (admin) {
        this.logger.log(`Admin found with ID`, { id });
      } else {
        this.logger.warn(`No admin found with ID`, { id });
      }
      return admin;
    } catch (error) {
      throw this.errorHandlerService.handleError(
        AuthError.ERROR_WHILE_FIND_EMPLOYEE,
        error,
        { id }
      );
    }
  }

  async findAdminByEmail(
    email: string,
    queryRunner: QueryRunner | null = null,
  ): Promise<Admin | null> {
    try {
      this.logger.log(`Finding admin by email`, { email });
      let admin: Admin | PromiseLike<Admin | null> | null;
      if (queryRunner) {
        admin = await queryRunner.manager.findOne(Admin, {
          where: { email },
        });
      } else {
        admin = await this.adminRepository.findOne({ where: { email } });
      }
      if (admin) {
        this.logger.debug(`Admin found with email`, { email });
      } else {
        this.logger.debug(`No admin found with email`, { email });
      }
      return admin;
    } catch (error) {
      throw this.errorHandlerService.handleError(
        AuthError.ERROR_WHILE_FIND_EMPLOYEE,
        error,
        { email }
      );
    }
  }

  async createAdmin(
    admin: Partial<Admin>,
    queryRunner: QueryRunner | null = null,
  ): Promise<Admin> {
    try {
      this.logger.log(`Registering admin`, { admin });
      let registeredAdmin: Admin | PromiseLike<Admin | null> | null;
      if (queryRunner) {
        registeredAdmin = await queryRunner.manager.save(Admin, admin);
      } else {
        registeredAdmin = await this.adminRepository.save(admin);
      }
      if (registeredAdmin) {
        this.logger.log(`Admin registered`, { admin });
      } else {
        this.logger.warn(`Admin not registered`, { admin });
      }
      return registeredAdmin;
    } catch (error) {
      throw this.errorHandlerService.handleError(
        AuthError.ERROR_WHILE_CREATE_CUSTOMER,
        error,
        { admin }
      );
    }
  }
}
