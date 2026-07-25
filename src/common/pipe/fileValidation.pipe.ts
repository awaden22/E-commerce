
import { PipeTransform, Injectable, ArgumentMetadata, BadRequestException } from '@nestjs/common';

export const allowedFileFormat = {
    img: ["image/png", "image/jpeg"],
    videos: ["video/mp4"],
    pdf: ["application/pdf"],
};

@Injectable()
export class FileSizeValidationPipe implements PipeTransform {
    constructor(private allowedFileFormat: string[]){}
    transform(value: any, metadata: ArgumentMetadata) {
        if (!this.allowedFileFormat.includes(value.mimetype)) {
            throw new BadRequestException("invalid format");
         
        }
        return true

    }
}
