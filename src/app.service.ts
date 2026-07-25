import { Injectable } from '@nestjs/common';
import { S3BuketService } from './common/service/s3.service';

@Injectable()
export class AppService {
  constructor(private _3BuketService:S3BuketService){}
 async getFile(path:any) {
    
    const key = path.join("/");
    const result = await this._3BuketService.getFile(key)
    return result
}
}