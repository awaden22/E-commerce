import { ArgumentMetadata, BadRequestException, Injectable, PipeTransform } from "@nestjs/common";
import { ZodType } from "zod";


@Injectable()
export class ValidationPipe implements PipeTransform{
    constructor(private _Schema:ZodType){}
    transform(value: string, metadata: ArgumentMetadata) {
        const {success,error,data} = this._Schema.safeParse(value)
        if(!success){
        console.log(
         error.issues.map((ele)=>{
          return {path:ele.path,message:ele.message}
         })       
        )
        throw new BadRequestException("validation invalid")
        }
        return {data,metadata}
    }
     
    }
    
