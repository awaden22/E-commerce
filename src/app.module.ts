import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './module/auth/auth.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { OrderModule } from './module/order/order.module';
import { UserModule } from './module/user/user.module';
import { MongooseModule } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { User } from './models/user.model';



@Module({
  imports: [AuthModule, OrderModule, UserModule, ConfigModule.forRoot({
    envFilePath: ['.env.dev']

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
})
],
exports:[],
  controllers: [AppController],
  providers: [AppService,User],
})
export class AppModule { }
