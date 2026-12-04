import { Module } from '@nestjs/common';
import { BorrowRequestsService } from './borrow-requests.service';
import { BorrowRequestsController } from './borrow-requests.controller';

@Module({
  providers: [BorrowRequestsService],
  controllers: [BorrowRequestsController]
})
export class BorrowRequestsModule {}
