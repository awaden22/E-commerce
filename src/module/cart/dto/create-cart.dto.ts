import { IsInt, IsMongoId, IsNotEmpty, IsNumber, Min } from "class-validator";



export class AddToCartDto {

    @IsMongoId()
    @IsNotEmpty({ message: "productId is required" })
    productId!: string;


    @IsNumber()
    @IsInt()
    @Min(1, { message: "quantity must be at least 1" })
    @IsNotEmpty({ message: "quantity is required" })
    quantity!: number

}
