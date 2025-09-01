import { Controller, Get } from '@nestjs/common';

@Controller()
export class TrackingProcessorController {
  @Get('health')
  health() {
    return { status: 'ok' };
  }
}
