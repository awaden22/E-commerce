// import { Transform } from "class-transformer";
// import {

//   IsBoolean,

//   IsEmail,
//   IsEnum,
//   IsOptional,
//   IsPhoneNumber,
//   IsString,
//   IsStrongPassword,
//   MaxLength,
//   MinLength,
//   ValidateIf,
// } from "class-validator";
// import { IsMatch } from "src/validation/matchPassword.validation";




// export class SignupDto {


//   @IsString()
//   @MinLength(3)
//   @MaxLength(16)
//   userName!: string;


//   @IsEmail()
//   email!: string;

//   @Transform((obj) => {
//     const { value } = obj
//     if (value == "true" || value == 1) return true
//     if (value == "false" || value == 0) return false
//   })
//   @IsBoolean()
//   flag!: boolean


//   @IsMatch(["email"])
//   cEmail!: string

//   @IsStrongPassword({ minLength: 16, minUppercase: 3 })
//   password!: string;


//   @ValidateIf((obj) => { return obj.password })
//   @IsMatch(['password'])
//   confirmPassword!: string;

//   @IsEnum(["Male", "Female"])
//   gender!: string;

//   @IsPhoneNumber("EG")
//   @IsOptional()
//   phone!: string;
// }


// export class SignupQueryDto {
//   @IsString()
//   @MinLength(3)
//   @MaxLength(16)
//   test!: string
// }