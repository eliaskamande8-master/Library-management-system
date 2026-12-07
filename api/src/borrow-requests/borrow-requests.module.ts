import { Module } from '@nestjs/common';
import { BorrowRequestsController } from './borrow-requests.controller';
@Module({ controllers: [BorrowRequestsController] })
export class BorrowRequestsModule {}
