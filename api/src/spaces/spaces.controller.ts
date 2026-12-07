import { Controller, Get, UseGuards } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
@Controller('spaces')
@UseGuards(JwtAuthGuard)
export class SpacesController {
  constructor(private prisma: PrismaService) {}
  @Get() findAll() { return this.prisma.space.findMany(); }
}
