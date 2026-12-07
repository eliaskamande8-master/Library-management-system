import { IsOptional, IsString, IsInt } from 'class-validator';
export class CreateBookDto {
  @IsString() title: string;
  @IsString() author: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() coverUrl?: string;
  @IsOptional() @IsInt() genreId?: number;
}
