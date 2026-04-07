import { Controller, Get, Query } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { DashboardQueryDto } from './dto/dashboard-query.dto';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  async getDashboard(@Query() query: DashboardQueryDto) {
    return this.dashboardService.getDashboard(query);
  }

  @Get('summary')
  async getSummary(@Query() query: DashboardQueryDto) {
    return this.dashboardService.getSummary(query);
  }

  @Get('charts')
  async getCharts(@Query() query: DashboardQueryDto) {
    return this.dashboardService.getCharts(query);
  }

  @Get('monthly-consumption')
  async getMonthlyConsumption(@Query() query: DashboardQueryDto) {
    return this.dashboardService.getMonthlyConsumption(query);
  }

  @Get('monthly-in-out')
  async getMonthlyInOut(@Query() query: DashboardQueryDto) {
    return this.dashboardService.getMonthlyInOut(query);
  }

  @Get('most-consumed')
  async getMostConsumed(@Query() query: DashboardQueryDto) {
    return this.dashboardService.getMostConsumedTools(query);
  }

  @Get('stock-by-type')
  async getStockByType() {
    return this.dashboardService.getStockByType();
  }

  @Get('idle-tools')
  async getIdleTools(@Query() query: DashboardQueryDto) {
    return this.dashboardService.getIdleTools(query.idle_days || 30);
  }

  @Get('recent-movements')
  async getRecentMovements() {
    return this.dashboardService.getRecentMovements();
  }

  @Get('avg-lifespan')
  async getAverageLifespan() {
    return this.dashboardService.getAverageLifespan();
  }

  @Get('capital-parado')
  async getCapitalParado() {
    return this.dashboardService.getCapitalParado();
  }

  @Get('high-maintenance')
  async getHighMaintenance(@Query() query: DashboardQueryDto) {
    return this.dashboardService.getHighMaintenanceTools(query);
  }

  @Get('rarely-used')
  async getRarelyUsed(@Query() query: DashboardQueryDto) {
    return this.dashboardService.getRarelyUsedTools(query);
  }

  @Get('monthly-cost')
  async getMonthlyCost(@Query() query: DashboardQueryDto) {
    return this.dashboardService.getMonthlyCost(query);
  }
}
