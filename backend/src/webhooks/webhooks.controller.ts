import {
  Controller,
  Post,
  Body,
  Headers,
  UnauthorizedException,
  HttpCode,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { WebhooksService } from './webhooks.service';

@Controller('webhooks')
export class WebhooksController {
  private readonly logger = new Logger(WebhooksController.name);

  constructor(private readonly webhooksService: WebhooksService) {}

  @Post('daily-content')
  @HttpCode(HttpStatus.OK)
  async dailyContentTrigger(
    @Headers('x-webhook-secret') secret: string,
  ) {
    if (!this.webhooksService.validateWebhookSecret(secret)) {
      throw new UnauthorizedException('Invalid webhook secret');
    }

    this.logger.log('Daily content trigger webhook received');
    return this.webhooksService.handleDailyContentTrigger();
  }

  @Post('custom-request')
  @HttpCode(HttpStatus.OK)
  async customRequest(
    @Headers('x-webhook-secret') secret: string,
    @Body() data: any,
  ) {
    if (!this.webhooksService.validateWebhookSecret(secret)) {
      throw new UnauthorizedException('Invalid webhook secret');
    }

    this.logger.log('Custom request webhook received');
    return this.webhooksService.handleCustomRequest(data);
  }

  @Post('content-ready')
  @HttpCode(HttpStatus.OK)
  async contentReady(
    @Headers('x-webhook-secret') secret: string,
    @Body() data: any,
  ) {
    if (!this.webhooksService.validateWebhookSecret(secret)) {
      throw new UnauthorizedException('Invalid webhook secret');
    }

    this.logger.log('Content ready webhook received');
    return this.webhooksService.handleContentReady(data);
  }

  @Post('test')
  @HttpCode(HttpStatus.OK)
  async testWebhook(@Body() data: any) {
    this.logger.log('Test webhook received');
    return {
      success: true,
      message: 'Webhook endpoint is working',
      received: data,
      timestamp: new Date().toISOString(),
    };
  }
}
