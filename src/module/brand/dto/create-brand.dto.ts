import { ArrayNotEmpty, IsArray, IsMongoId, IsNotEmpty, IsString, Length } from "class-validator";

export class CreateBrandDto {

    @IsString()
    @IsNotEmpty({ message: "Category name is required" })
    @Length(3, 50, { message: "ctegory name must be between 3 and 50" })

    name!: string

    @IsArray()
    @ArrayNotEmpty({ message: "At least one category is required" })
    @IsMongoId({
        each: true,
        message: "Each categoryId must be a valid MongoDB ObjectId",
    })
    categoryIds!: string[];

}
