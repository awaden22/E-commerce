import { randomUUID } from 'crypto';
import { tmpdir } from 'os';
import { BadRequestException } from '@nestjs/common';
import type { Express } from 'express';
import * as multer from 'multer';

import { StorgeApproachEnum } from '../enum/multer.enums';
import { allowedFileFormat } from '../pipe/fileValidation.pipe';

export function fileFilter(allowedFormat: string[]) {
    return (
        req: Express.Request,
        file: Express.Multer.File,
        cb: (error: Error | null, acceptFile: boolean) => void,
    ) => {
        if (!allowedFormat.includes(file.mimetype)) {
            return cb(new BadRequestException('Invalid file format'), false);
        }

        return cb(null, true);
    };
}

export function multerOptions({
    storgeApproach = StorgeApproachEnum.Memory,
    allowedFormat = allowedFileFormat.img,
    size = 5,
}: {
    allowedFormat?: string[];
    storgeApproach?: StorgeApproachEnum;
    size?: number;
} = {}) {
    const storage =
        storgeApproach === StorgeApproachEnum.Memory
            ? multer.memoryStorage()
            : multer.diskStorage({
                destination: (req, file, callback) => {
                    callback(null, tmpdir());
                },
                filename: (req, file, callback) => {
                    callback(null, `${randomUUID()}_${file.originalname}`);
                },
            });

    return {
        storage,
        fileFilter: fileFilter(allowedFormat),
        limits: {
            fileSize: size * 1024 * 1024,
        },
    };
}