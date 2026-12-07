import { Body, Controller, Get, Param, ParseIntPipe, Post, Put, Req, UseGuards } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
@Controller('borrow-requests')
@UseGuards(JwtAuthGuard)
export class BorrowRequestsController {
  constructor(private prisma: PrismaService) {}
  @Post() create(@Req() req: any, @Body() dto: { bookId: number }) {
    return this.prisma.borrowRequest.create({ data: { userId: req.user.userId, bookId: dto.bookId } });
  }
  @Get('mine') mine(@Req() req: any) {
    return this.prisma.borrowRequest.findMany({ where: { userId: req.user.userId }, include: { book: true } });
  }
  @UseGuards(RolesGuard) @Roles('ADMIN') @Get() all() {
    return this.prisma.borrowRequest.findMany({ include: { book: true, user: true } });
  }
  @UseGuards(RolesGuard) @Roles('ADMIN') @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: { status: any }) {
    return this.prisma.borrowRequest.update({ where: { id }, data: { status: dto.status } });
  }
}
