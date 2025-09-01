import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order, OrderDetail, OrderDetailTranslation } from '@watch/database';
import { OrderController } from './controller';
import { OrderService } from './service';
import { OrderRepository } from './repository';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, OrderDetail, OrderDetailTranslation]),
  ],
  controllers: [OrderController],
  providers: [OrderService, OrderController, OrderRepository],
  exports: [OrderController],
})
export class OrderModule {}
