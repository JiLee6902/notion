import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { KafkaConfigService } from './kafka-config.service';
import { KafkaProducerService } from './kafka-producer.service';
import { LoggerModule } from '@watch/logger';

@Module({
  imports: [ConfigModule, LoggerModule],
  providers: [KafkaConfigService, KafkaProducerService],
  exports: [KafkaConfigService, KafkaProducerService],
})
export class KafkaModule {}
