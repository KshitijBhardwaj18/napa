import { Transform } from 'class-transformer';
import { IsArray, IsEnum } from 'class-validator';
import { Products } from 'plaid';

export class GetPlaidTokenQueryDto {
  @Transform(({ value }) => {
    if (value == null || value === '') return [];
    if (typeof value === 'string') {
      return value.split(',').filter((v: string) => v);
    }
    return [];
  })
  @IsArray()
  @IsEnum(Products, { each: true })
  products: Products[];
}
