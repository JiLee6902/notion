import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Customer } from '@watch/database';
import { KafkaModule } from '@watch/kafka-core';
import { MailController } from './controller/mail.controller';
import { CustomerRepository } from './repository/customer.repository';
import { MailService } from './service/mail.service';

@Module({
  imports: [ConfigModule, KafkaModule, TypeOrmModule.forFeature([Customer])],
  controllers: [MailController],
  providers: [MailService, CustomerRepository],
})
export class MailModule {}
