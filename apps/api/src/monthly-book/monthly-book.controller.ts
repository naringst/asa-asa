import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import type { AuthenticatedUser } from '../auth/auth.types';
import { MonthlyBookService } from './monthly-book.service';

@Controller('monthly-book')
@UseGuards(AuthGuard)
export class MonthlyBookController {
  constructor(private readonly monthlyBookService: MonthlyBookService) {}

  @Get('current')
  getCurrentMonthlyBook(@CurrentUser() user: AuthenticatedUser) {
    return this.monthlyBookService.getCurrentMonthlyBook(user.id);
  }
}
