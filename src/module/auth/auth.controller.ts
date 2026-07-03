import { Controller, Post, Body, HttpCode, HttpStatus, ValidationPipe, UsePipes, Query } from '@nestjs/common';
import { AuthService } from './auth.service';


import { SignupDto, SignupQueryDto } from './dto/signup.dto';



UsePipes(new ValidationPipe({
  whitelist: true,
  forbidNonWhitelisted: true
}))


@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }


  @HttpCode(HttpStatus.OK)
  @Post('signup')
  signup(
    @Body()
    body: SignupDto,

    @Query()
    query: SignupQueryDto

  ) {
    return { message: "done", body, query }
  }

}
