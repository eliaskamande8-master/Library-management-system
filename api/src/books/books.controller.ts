import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, Query, UseGuards } from '@nestjs/common';
import { BooksService } from './books.service';
import { CreateBookDto } from './dto/create-book.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
@Controller('books')
export class BooksController {
  constructor(private books: BooksService) {}
  @Get() findAll(@Query('q') q?: string) { return this.books.findAll(q); }
  @Get(':id') findOne(@Param('id', ParseIntPipe) id: number) { return this.books.findOne(id); }
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles('ADMIN') @Post()
  create(@Body() dto: CreateBookDto) { return this.books.create(dto); }
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles('ADMIN') @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: Partial<CreateBookDto>) { return this.books.update(id, dto); }
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles('ADMIN') @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) { return this.books.remove(id); }
}
