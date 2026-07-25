import {
  IsMongoId,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Min,
} from 'class-validator';

export class CreateProductDto {
  @IsString()
  @Length(3, 200)
  name!: string;

  @IsOptional()
  @IsString()
  @Length(3, 500)
  overview?: string;

  @IsNumber()
  @Min(1)
  price!: number;

  @IsNumber()
  @Min(1)
  stock!: number;

  @IsMongoId()
  categoryId!: string;

  @IsMongoId()
  brandId!: string;


  
}