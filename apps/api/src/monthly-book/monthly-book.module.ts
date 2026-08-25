import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { PrismaModule } from '../prisma/prisma.module';
import { MonthlyBookController } from './monthly-book.controller';
import { MonthlyBookService } from './monthly-book.service';

@Module({
  imports: [AuthModule, PrismaModule],
  controllers: [MonthlyBookController],
  providers: [MonthlyBookService],
})
export class MonthlyBookModule {}
