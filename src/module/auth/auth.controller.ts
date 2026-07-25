import { Controller, Post, Body, HttpCode, HttpStatus, ValidationPipe, UsePipes, Res } from '@nestjs/common';
import { AuthService } from './auth.service';

import type { Response } from 'express';
import { ConfirmEmailDto, ForgetPasswordDto, LoginDto, ResendConfirmEmailDto, ResendForgetPasswordOtpDto, ResetPasswordDto, SignupDto, signupGoogleDto, VerifyOtpForgetPasswordDto } from './dto/authentication.dto';



@UsePipes(new ValidationPipe({
  whitelist: true,
  forbidNonWhitelisted: true
}))


@Controller('auth')
export class AuthController {
  constructor(private _authService: AuthService) { }


  @HttpCode(HttpStatus.OK)
  @Post('signup')
 async signup(
    @Body() body: SignupDto) {
    const result = await this._authService.signup(body)
    return result
  }


  @Post('login')
  async login(
    @Body() body: LoginDto,) {
    const result = await this._authService.login(body)
    return result
  }

  @Post('confirm-email-otp')
  async confirmEmail(
    @Body() body: ConfirmEmailDto,) {
    const result =await this._authService.confirmEmail(body)
    return result
  }

  @Post('resend-confirm-email-otp')
  async resendConfirmEmailOtp(
    @Body() body: ResendConfirmEmailDto) {
    const result = await this._authService.resendConfirmEmailOtp(body)
    return result
  }

  @Post('send-forget-password-otp')
  async sendOtpForgetPassword(
    @Body() body: ForgetPasswordDto) {
    const result = await this._authService.sendOtpForgetPassword(body)
    return result
  }

  @Post('resend-forget-password-otp')
  async ResendConfirmEmailDto(
    @Body() body: ResendForgetPasswordOtpDto) {
    const result = await this._authService.resendForgetPasswordOtp(body)
    return result
  }
  
  @Post('verify-forget-password-otp')
  async verifyOtpForgetPassword(
    @Body() body: VerifyOtpForgetPasswordDto) {
    const result =  await this._authService.verifyOtpForgetPassword(body)
    return result
  }

  @Post('reset-forget-password-otp')
  async resetPassword(
    @Body() body: ResetPasswordDto) {
    const result = await this._authService.resetPassword(body)
    return result 
  }
  
  @Post('signup/gmail')
  async signupWithGoogle(
    @Body() body: signupGoogleDto,
    @Res({passthrough:true})res:Response

  ) {
    const result =await this._authService.signupWithGoogle(body.idToken)
    res.status(200)
    return result
  }
}
