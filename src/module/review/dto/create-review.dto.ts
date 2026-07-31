import { Type } from "class-transformer"
import { IsInt, IsMongoId, IsNotEmpty, IsNumber, IsString, Length, Min } from "class-validator"

export class CreateReviewDto {


    @IsString()
    @IsNotEmpty({ message: "comment name is required" })
    @Length(3, 50, { message: "comment name must be between 3 and 500" })

    comment!: string



    @IsInt()
    @IsNumber()
    @Type(() => Number)
    @Min(1)
    @IsNotEmpty({ message: "rating  is required" })
    rating!: number

    @IsMongoId()
    @IsNotEmpty({ message: "productId is required" })
    product!: string;





}
