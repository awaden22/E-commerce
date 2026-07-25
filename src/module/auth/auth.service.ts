import { BadRequestException, ConflictException, Injectable, NotFoundException} from '@nestjs/common';

import { RedisService } from 'src/common/service/redis.service';
import { UserRepo } from 'src/Repo/user.repo';
import { SecurityService } from 'src/common/security/security.service';
import { SendEmail } from 'src/common/service/email.service';
import { emailEnums } from 'src/common/enum/email.enums';
import { ConfirmEmailDto, ForgetPasswordDto, LoginDto, ResendConfirmEmailDto, ResendForgetPasswordOtpDto, ResetPasswordDto, SignupDto, VerifyOtpForgetPasswordDto } from './dto/authentication.dto';
import { OAuth2Client } from 'google-auth-library';
import { ProivderEnum } from 'src/common/enum/user.enums';
import { ConfigService } from '@nestjs/config';
import { TokenService } from 'src/common/service/token.service';





@Injectable()
export class AuthService {

  constructor( 
   private _redisService:RedisService,
   private _userRepo:UserRepo,
   private _securityService:SecurityService,
   private _emailService : SendEmail,
   private _configService :ConfigService,
   private _token : TokenService


  ){}
     public async signup(bodydata: SignupDto) {
    const { email } = bodydata;
    const isEmail = await this._userRepo.findOne({
      filter: { email },
    });
    if (isEmail) {
      throw new ConflictException("email already exist");
    }
    console.log("Before hash:", bodydata.password);

// bodydata.password = await this._securityService.hashOperation({
//   plainText: bodydata.password,
// });

console.log("After hash:", bodydata.password);

    // if (bodydata.phone) {
    //   bodydata.phone = this._securityService.encrptionData({ data: bodydata.phone});
    // }

    const user = await this._userRepo.create({ data: bodydata });
    await this._emailService.sendOtpEmail({
      email,
      emailType: emailEnums.confirmEmail,
      subject: "confirm",
    });

    return user;
  }

  async confirmEmail(bodydata: ConfirmEmailDto) {
    const { email, otp } = bodydata;
    const user = await this._userRepo.findOne({
      filter: { email },
    });

    if (!user) {
      throw new NotFoundException("email not found");
    }

    if (user.confirmEmail) {
      throw new BadRequestException("email already verified");
    }

    const otpHash = await this._redisService.get(
      this._redisService.getOTPkey(email, emailEnums.confirmEmail),
    );

    if (!otpHash) {
      throw new BadRequestException("otp expired");
    }

    const isOtpValid = await this._securityService.compareOperation({
      plainValue: otp.toString(),
      hashValue: otpHash,
    });

    if (!isOtpValid) {
      throw new BadRequestException("invalid otp");
    }

    user.confirmEmail = true;

    await user.save();
    await this._redisService.del(
      this._redisService.getOTPkey(email, emailEnums.confirmEmail)
    );
  }

  async resendConfirmEmailOtp(bodydata: ResendConfirmEmailDto) {
    const { email } = bodydata;
    const user = await this._userRepo.findOne({
      filter: { email },
    });

    if (!user) {
      throw new NotFoundException("Email not found");
    }

    if (user.confirmEmail) {
      throw new BadRequestException("Email already verified");
    }

    await this._emailService.sendOtpEmail({
      email,
      emailType: emailEnums.confirmEmail,
      subject: "confirm",
    });
  }

  async sendOtpForgetPassword(bodydata: ForgetPasswordDto) {


    const { email } = bodydata;
    const user = await this._userRepo.findOne({
      filter: { email },
    });
    if (!user) {
      return;
    }
    if (!user.confirmEmail) {
      throw new BadRequestException(
        "please verify your email before reset password",
      );
    }
    await this._emailService.sendOtpEmail({
      email,
      emailType: emailEnums.forgetPassword,
      subject: "reset password",
    });
  }

  async verifyOtpForgetPassword(bodydata: VerifyOtpForgetPasswordDto) {
    const { email, otp } = bodydata;
    const key = this._redisService.getOTPkey(email, emailEnums.forgetPassword);

    const emailOtp = await this._redisService.get(key);
    if (!emailOtp) {
      throw new BadRequestException("otp expired");
    }
    const isOtp = await this._securityService.compareOperation({
      plainValue: otp.toString(),
      hashValue: emailOtp,
    });
    if (!isOtp) {
      throw new BadRequestException("invalid otp");
    }
  }

  async resetPassword(bodydata: ResetPasswordDto) {
    const { email, otp, newPassword } = bodydata;
    await this.verifyOtpForgetPassword({ email, otp });
    await this._userRepo.updateOne({
      filter: { email },
      update: {
        password: await this._securityService.hashOperation({ plainText: newPassword }),
        changeCreditTime: Date.now(),

      },
    });
    await this._redisService.del(
      this._redisService.getOTPkey(email, emailEnums.forgetPassword)
    )
  }

  async resendForgetPasswordOtp(bodydata: ResendForgetPasswordOtpDto) {
    const { email } = bodydata;
    const user = await this._userRepo.findOne({
      filter: { email },
    });

    if (!user) {
      throw new NotFoundException("Email not found");
    }

    if (!user.confirmEmail) {
      throw new BadRequestException("first confirm email");
    }
    await this._emailService.sendOtpEmail({
      email,
      emailType: emailEnums.forgetPassword,
      subject: "reset password",
    });
  }


 async login(bodydata: LoginDto) {
  const { email, password } = bodydata;

  const user = await this._userRepo.findOne({
    filter: { email },
  });

  if (!user) {
    console.log("User not found");
    throw new BadRequestException("invalid email or password");
  }

  if (!user.confirmEmail) {
    throw new BadRequestException("Please verify your email before login");
  }

  // اختبار مباشر


  // المقارنة الفعلية
  const isPassword = await this._securityService.compareOperation({
    plainValue: password,
    hashValue: user.password,
  });

  if (!isPassword) {
    throw new BadRequestException("password is not valid");
  }

  await this._redisService.addActiveUser(user._id);

  return {
    status: 200,
    result: await this._token.generateAceessTokenAndRefreshToken(user),
  };
}

  async verifyGoogleToken(idToken: string) {
    const client = new OAuth2Client();
    const ticket = await client.verifyIdToken({
      idToken,
      audience:  this._configService.get<string>("Client_Token_ID"),
    });
    const payload = ticket.getPayload();

   
    return payload;
  }

  async loginWithGoogle(idToken: string): Promise<{
    status: number;
    result: {
      accessToken: string;
      refreshToken: string;
    };
  }> {
    const payloadGoogleToken = await this.verifyGoogleToken(idToken);

    if (!payloadGoogleToken) {
      throw new BadRequestException("invalid token");
    }

    if (!payloadGoogleToken.email_verified) {
      throw new BadRequestException("Email must be verified");
    }

    const user = await this._userRepo.findOne({
      filter: {
        email: payloadGoogleToken.email as string,
      
      },
    });

    if (!user) {
      return this.signupWithGoogle(idToken);
    }
    if (user.Provider === ProivderEnum.System) {
  throw new BadRequestException(
    "This email is registered with email/password")
  }
  
   await this._redisService.addActiveUser(user._id); 
   
    return {
      status: 200,
      result: await this._token.generateAceessTokenAndRefreshToken(user),
    };
  }

  async signupWithGoogle(idToken: string): Promise<{
    status: number;
    result: {
      accessToken: string;
      refreshToken: string;
    };
  }> {
    const payloadGoogleToken = await this.verifyGoogleToken(idToken);

    if (!payloadGoogleToken) {
      throw new BadRequestException("invalid token");
    }

    if (!payloadGoogleToken.email_verified) {
      throw new BadRequestException("Email must be verified");
    }

    const user = await this._userRepo.findOne({
      filter: {
        email: payloadGoogleToken.email as string,
 
      },
    });

    if (user) {
      if (user.Provider === ProivderEnum.System) {
        throw new BadRequestException("This email is registered with email/password");
      }

      return this.loginWithGoogle(idToken);
    }


    const createdUser = await this._userRepo.create({
      data: {
        userName: payloadGoogleToken.name,
        email: payloadGoogleToken.email,
        Provider: ProivderEnum.Google,
        confirmEmail: true,
        profilePic: payloadGoogleToken.picture,
      },
    });

    // دعم حالتين حسب الـ repo implementation
    const newUser = Array.isArray(createdUser) ? createdUser[0] : createdUser;

    if (!newUser) {
      throw new BadRequestException("User creation failed");
    }

    await this._redisService.addActiveUser(newUser._id);

   return {
  status: 201,
  result: await this._token.generateAceessTokenAndRefreshToken(newUser ),
};
  }

 
}
