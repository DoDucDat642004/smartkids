import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Query,
  UseGuards,
  Put,
  Req,
} from '@nestjs/common';
import { FinanceService } from './finance.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard, isAdminOrStaff } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';

@Controller('finance')
export class FinanceController {
  constructor(private readonly financeService: FinanceService) {}

  @Post('packages')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  createPackage(@Body() body: any) {
    return this.financeService.createPackage(body);
  }

  @Get('packages')
  getPackages(@Query('active') active: string) {
    return this.financeService.getPackages(active === 'true');
  }

  @Put('packages/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  updatePackage(@Param('id') id: string, @Body() body: any) {
    return this.financeService.updatePackage(id, body);
  }

  @Delete('packages/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  deletePackage(@Param('id') id: string) {
    return this.financeService.deletePackage(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('transactions')
  createTransaction(@Body() body: any, @Req() req: any) {
    const userId = String(req.user._id);
    return this.financeService.createTransaction({
      packageId: body?.packageId,
      method: body?.method,
      userId,
    });
  }

  @Put('transactions/:id/confirm')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  confirmTransaction(@Param('id') id: string) {
    return this.financeService.confirmTransaction(id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('transactions')
  getTransactions(@Req() req: any) {
    const admin = isAdminOrStaff(req?.user);
    return this.financeService.getTransactions(
      req?.user?._id ? String(req.user._id) : undefined,
      admin,
    );
  }

  @Get('subscriptions')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  getSubscriptions() {
    return this.financeService.getSubscriptions();
  }
}
