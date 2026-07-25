import { IsEmail, IsEnum, IsOptional, IsPhoneNumber, IsString, Matches, MaxLength, MinLength, ValidateIf } from "class-validator";
import { IsMatch } from "src/validation/matchPassword.validation";


export class LoginDto {
    @IsEmail()
    email!: string;

    @IsString()
    password!: string;

    @IsString()
    FCM!: string;



}
export class SignupDto extends LoginDto {


    @IsString()
    @MinLength(3)
    @MaxLength(16)
    userName!: string;

    @ValidateIf((obj) => { return obj.password })
    @IsMatch(['password'])
    confirmPassword!: string;

    @IsOptional()
    @IsEnum(["Male", "Female"])
    gender!: string;

    @IsPhoneNumber("EG")
    @IsOptional()
    phone!: string;
}
export class ResendConfirmEmailDto {
    @IsEmail()
    email!: string;
}
export class ConfirmEmailDto extends ResendConfirmEmailDto {

    @Matches(/\d{6}/)
    otp!: string;
}

export class ForgetPasswordDto {
    @IsEmail()
    email!: string;
}

export class VerifyOtpForgetPasswordDto extends ForgetPasswordDto {
    @Matches(/\d{6}/)
    otp!: string;
}
export class ResetPasswordDto extends VerifyOtpForgetPasswordDto {

    @IsString()
    newPassword!:string
}
export class ResendForgetPasswordOtpDto {
    @IsEmail()
    email!: string;
}
export class signupGoogleDto {
    @IsString()
    idToken!: string;
}
// export class ResendForgetPasswordOtpDto {
//     @IsEmail()
//     email!: string;
// }
// export class ResendForgetPasswordOtpDto {
//     @IsEmail()
//     email!: string;
// }
