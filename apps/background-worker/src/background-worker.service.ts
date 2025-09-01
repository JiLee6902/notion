import { Injectable } from '@nestjs/common';
import { AppLoggerService } from '@watch/logger';

@Injectable()
export class BackgroundWorkerService {
  // private static readonly EVERY_WEEKEND = '0 0 * * 6,0';

  constructor(private readonly logger: AppLoggerService) {
    this.logger.setContext(BackgroundWorkerService.name);
    this.logger.log('BackgroundWorkerService initialized');
  }

  // @Cron(BackgroundWorkerService.EVERY_WEEKEND, {
  //   timeZone: 'Asia/Seoul',
  // })
  // async deleteExpiredToken() {
  //   const now = new Date();
  //   console.log('DEBUG CronJob now:', now);

  //   this.logger.log('Start check token user');
  //   try {
  //     const tokens = await this.tokenRepository.find({
  //       where: { expiredIn: LessThanOrEqual(now) },
  //     });

  //     await Promise.all(
  //       tokens.map((token) => this.tokenRepository.delete(token.id)),
  //     );
  //   } catch (error) {
  //     console.error(error);
  //   } finally {
  //   }
  // }
}
