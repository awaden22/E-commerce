import { Global, Module } from '@nestjs/common';

import userModel from 'src/models/user.model';
import {  ConfigService } from '@nestjs/config';
import { createClient } from 'redis';
import { RedisService } from 'src/common/service/redis.service';
import { TokenService } from 'src/common/service/token.service';
import { UserRepo } from 'src/Repo/user.repo';

import { SecurityModule } from 'src/common/security/security.module';
import { JwtService } from '@nestjs/jwt';

import { SecurityService } from '../security/security.service';

@Global()
@Module({
    imports: [SecurityModule, userModel],
  
    providers: [
        {
            provide: "Redis_Client",
            inject: [ConfigService],


            useFactory: async (configService: ConfigService) => {
                const client = createClient({
                    url: configService.get<string>("REDIS_URL")
                })
                client.on("error", (err) => {
                    console.log('redis error')
                    console.log(err);
                })
                await client.connect()
                console.log("redis connect");
                return client

            }

        },
        RedisService,
        TokenService,
        UserRepo,
        ConfigService,
        JwtService,
        SecurityService,




    ],
    exports: [RedisService, TokenService, UserRepo, JwtService]
})
export class sharedModule { }
