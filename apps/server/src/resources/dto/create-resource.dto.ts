import { PartialType } from '@nestjs/swagger';
import { CreateResourceInput } from '@repo/shared-types/types';
import { IsInt, IsNotEmpty, IsOptional, IsString, IsUrl, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateResourceDto implements CreateResourceInput {
  @IsString()
  @IsNotEmpty({ message: 'Title is required' })
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  @IsNotEmpty({ message: 'Category is required' })
  category: string;

  @IsString()
  @IsNotEmpty({ message: 'URL is required' })
  @IsUrl({}, { message: 'URL must be a valid URL' })
  url: string;

  @IsInt()
  @Type(() => Number)
  @Min(0, { message: 'Time to read must be 0 or greater' })
  timeToRead: number;
}

export class UpdateResourceDto extends PartialType(CreateResourceDto) {}
