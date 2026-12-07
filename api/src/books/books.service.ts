import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto } from './dto/create-book.dto';
@Injectable()
export class BooksService {
  constructor(private prisma: PrismaService) {}
  findAll(q?: string) {
    return this.prisma.book.findMany({
      where: q ? { OR: [{ title: { contains: q } }, { author: { contains: q } }] } : undefined,
      include: { genre: true }, orderBy: { createdAt: 'desc' }
    });
  }
  async findOne(id: number) {
    const b = await this.prisma.book.findUnique({ where: { id }, include: { genre: true } });
    if (!b) throw new NotFoundException('Book not found');
    return b;
  }
  create(dto: CreateBookDto) { return this.prisma.book.create({ data: dto }); }
  update(id: number, dto: Partial<CreateBookDto>) { return this.prisma.book.update({ where: { id }, data: dto }); }
  remove(id: number) { return this.prisma.book.delete({ where: { id } }); }
}
