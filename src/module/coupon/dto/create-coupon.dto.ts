import { IsDateString, IsInt, IsNotEmpty, IsNumber, IsString, Min } from "class-validator";

export class CreateCouponDto {
    @IsString()
    @IsNotEmpty({
        message: "coupon code is required"
    })
    code!: string

    @IsInt()
    @IsNumber()
    @IsNotEmpty({
        message: "coupon discountPercentage is required"
    })
    discountPercentage!: number

    @IsDateString({},

        { message: "coupon expireDate is required" }
    )
    expireDate!: number

    @IsInt()
    @Min(1)
    maxUsers!: number
}
