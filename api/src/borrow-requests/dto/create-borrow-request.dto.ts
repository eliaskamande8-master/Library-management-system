import { IsString } from 'class-validator';

export class CreateBorrowRequestDto {
  @IsString()
  bookId!: string;
}