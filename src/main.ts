import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SERVER_PORT } from './config/config.service';
import { ResponseInterceptor } from './common/interceptor/Response.interceptor';



async function bootstrap() {
  const app = await NestFactory.create(AppModule,{cors:true});

  app.useGlobalInterceptors(new ResponseInterceptor())
  const port = SERVER_PORT;

  await app.listen(port, () => {
    console.log(`server is running on port ${port}`);
  });
}

void bootstrap();
