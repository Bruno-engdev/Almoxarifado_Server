import { Controller, Get, Post } from '@nestjs/common';
import { NotificationsService } from './notifications.service';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  async findAll() {
    return this.notificationsService.findAll();
  }

  @Get('unread-count')
  async getUnreadCount() {
    return this.notificationsService.getUnreadCount();
  }

  @Post('mark-all-read')
  async markAllAsRead() {
    return this.notificationsService.markAllAsRead();
  }

  @Post('refresh')
  async refresh() {
    return this.notificationsService.refreshAlerts();
  }
}
