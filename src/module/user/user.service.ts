import { BadRequestException, Injectable } from '@nestjs/common';

import { S3BuketService } from 'src/common/service/s3.service';
import { IHUser } from 'src/models/user.model';

@Injectable()
export class UserService {
  constructor(private readonly s3BucketService: S3BuketService) {}

  async uploadFilePic(bodydata: any, user: IHUser) {
    // تأكيد إن البيانات المطلوبة واصلة قبل ما نكمل
    if (!bodydata?.contentType || !bodydata?.originalname) {
      throw new BadRequestException(
        'contentType and originalname are required in the request body',
      );
    }

    const { key, url } = await this.s3BucketService.creatPreSigneUrl({
      contentType: bodydata.contentType,
      originalname: bodydata.originalname,
      path: 'user',
    });

    if (user.profilePics) {
      // لو فشل الحذف، منوقفش العملية عشان الصورة الجديدة أهم
      await this.s3BucketService
        .deleteFile([{ key: user.profilePics }])
        .catch((err) =>
          console.error('Failed to delete old profile pic:', err),
        );
    }

    user.profilePics = key;
    await user.save();

    return { key, url };
  }

  async uploadCoverFile(files: Express.Multer.File[], user: IHUser) {
    if (!files?.length) {
      throw new BadRequestException('At least one cover file is required');
    }

    const keys = await this.s3BucketService.uploadfiles({
      files,
      path: `user/${user._id}/coverPics`,
    });

    if (user.coverPics?.length) {
      await Promise.all(
        user.coverPics.map((coverPic) =>
          this.s3BucketService
            .deleteFile([{ key: coverPic }])
            .catch((err) =>
              console.error('Failed to delete old cover pic:', err),
            ),
        ),
      );
    }

    user.coverPics = keys;
    await user.save();

    return keys;
  }
}