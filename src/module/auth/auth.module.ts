import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';

import { SendEmail } from 'src/common/service/email.service';


import { SecurityService } from 'src/common/security/security.service';
import { LoggerMiddleware } from 'src/common/middleware/logger.middleware';



@Module({
  imports: [],
  controllers: [AuthController],

 providers:[AuthService,SendEmail,SecurityService]
})
export class AuthModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('auth')
  }
  
 }
