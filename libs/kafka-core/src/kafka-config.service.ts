import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class KafkaConfigService {
  constructor(private readonly configService: ConfigService) {}

  get brokerAddress(): string {
    // Check for KAFKA_BROKERS first (used in docker-compose), then fall back to KAFKA_BROKER_ADDRESS
    const brokers = this.configService.get<string>('KAFKA_BROKERS');
    if (brokers) {
      return brokers;
    }
    const brokerAddress = this.configService.get<string>(
      'KAFKA_BROKER_ADDRESS',
      'localhost:9092',
    );
    console.log('Kafka broker address:', brokerAddress);
    return this.configService.get<string>(
      'KAFKA_BROKER_ADDRESS',
      'localhost:9092',
    );
  }

  get clientId(): string {
    return this.configService.get<string>('KAFKA_CLIENT_ID', 'watch-backend');
  }

  get groupId(): string {
    return this.configService.get<string>(
      'KAFKA_GROUP_ID',
      'watch-backend-group',
    );
  }

  getConsumerConfig(groupId?: string) {
    return {
      clientId: this.clientId,
      brokers: [this.brokerAddress],
      groupId: groupId || this.groupId,
      retry: {
        initialRetryTime: 300,
        retries: 5,
        maxRetryTime: 30000,
        factor: 0.2,
        multiplier: 2,
      },
      connectionTimeout: 10000,
      requestTimeout: 30000,
    };
  }

  /**
   * Get consumer configuration with specific options for the consumer
   * @param options Additional consumer options
   * @returns Consumer configuration
   */
  getConsumerConfigWithOptions(options: any = {}) {
    return {
      ...this.getConsumerConfig(options.groupId),
      ...options,
    };
  }

  getProducerConfig() {
    return {
      clientId: this.clientId,
      brokers: [this.brokerAddress],
      retry: {
        initialRetryTime: 300,
        retries: 5, // Tăng từ 3 lên 5
        maxRetryTime: 30000,
        factor: 2,
      },
      connectionTimeout: 10000, // Tăng từ 3000 lên 10000ms
      requestTimeout: 30000, // Thêm request timeout
    };
  }
}
