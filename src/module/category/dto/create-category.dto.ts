import { IsNotEmpty, IsString, Length,  } from "class-validator"


export class CreateCategoryDto {
    @IsString()
    @IsNotEmpty({ message: "Category name is required" })
    @Length(3, 50, { message: "ctegory name must be between 3 and 50" })

    name!: string
   


}
