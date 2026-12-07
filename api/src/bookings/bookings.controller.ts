import { Body, Controller, Get, Param, ParseIntPipe, Post, Put, Req, UseGuards } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(private prisma: PrismaService) {}
  @Post() create(@Req() req: any, @Body() dto: { spaceId: number; date: string }) {
    return this.prisma.booking.create({ data: { userId: req.user.userId, spaceId: dto.spaceId, date: new Date(dto.date) } });
  }
  @Get('mine') mine(@Req() req: any) {
    return this.prisma.booking.findMany({ where: { userId: req.user.userId }, include: { space: true } });
  }
  @UseGuards(RolesGuard) @Roles('ADMIN') @Get() all() {
    return this.prisma.booking.findMany({ include: { space: true, user: true } });
  }
  @UseGuards(RolesGuard) @Roles('ADMIN') @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: { status: any }) {
    return this.prisma.booking.update({ where: { id }, data: { status: dto.status } });
  }
}
