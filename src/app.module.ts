import { sharedModule } from 'src/common/module/shared.module';
import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './module/auth/auth.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { OrderModule } from './module/order/order.module';
import { UserModule } from './module/user/user.module';
import { MongooseModule } from '@nestjs/mongoose';
import { Connection } from 'mongoose';

import { JwtModule } from '@nestjs/jwt';
import { S3BuketService } from './common/service/s3.service';

import { SubCategoryModule } from './module/sub-category/sub-category.module';
import { BrandModule } from './module/brand/brand.module';
import { CategoryModule } from './module/category/category.module';
import { ProductModule } from './module/product/product.module';
import { CartModule } from './cart/cart.module';




@Module({
  imports: [ ConfigModule.forRoot({
    envFilePath: '.env.dev',
    isGlobal:true
    

  }),
  JwtModule.register({
      global: true,
  }),
 MongooseModule.forRootAsync({
  imports: [ConfigModule],
  useFactory : async (configService: ConfigService) => ({
    uri: configService.get<string>('Database_URL'),
      onConnectionCreate: (connection: Connection) => {
    connection.on('connected', () => console.log('connected'));
    connection.on('open', () => console.log('open'));
    connection.on('disconnected', () => console.log('disconnected'));
    connection.on('reconnected', () => console.log('reconnected'));
    connection.on('disconnecting', () => console.log('disconnecting'));

    return connection;
  },
  }),
  inject: [ConfigService],
}),
sharedModule,AuthModule, OrderModule, UserModule, CategoryModule, SubCategoryModule, BrandModule, ProductModule, CartModule
],
exports:[],
  controllers: [AppController],
  providers: [AppService,S3BuketService],
})
export class AppModule { }
