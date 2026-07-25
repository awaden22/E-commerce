import {
  Body,
  Controller,
  Get,
  Post,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { UserService } from './user.service';

import { auth } from 'src/common/decorator/auth.decorator';
import { RoleEnum } from 'src/common/enum/user.enums';
import type { IHUser } from 'src/models/user.model';
import { User } from 'src/common/decorator/user.decorator';
import { FilesInterceptor } from '@nestjs/platform-express';

import { multerOptions } from 'src/common/utils/multer.config';
import { StorgeApproachEnum } from 'src/common/enum/multer.enums';

@Controller('user')
export class UserController {
  constructor(private _userService: UserService) {}

  @auth({ Roles: [RoleEnum.User] })
  @Get()
  getProfile(@User() user: IHUser) {
    return { message: 'done', user };
  }

  @auth({})
  @Post('upload-profile')
  async uploadProfileFile(@Body() body: any, @User() user: IHUser) {
    const result = await this._userService.uploadFilePic(body, user);
    return result;
  }

  @auth({})
  @Post('upload-cover')
  @UseInterceptors(
    FilesInterceptor(
      'coverPic',
      4,
      multerOptions({ storgeApproach: StorgeApproachEnum.Disk }),
    ),
  )
  async uploadCoverFile(
    @UploadedFiles() files: Express.Multer.File[],
    @User() user: IHUser, // <-- كانت ناقصة، وده سبب الـ error التاني
  ) {
    const result = await this._userService.uploadCoverFile(files, user);
    return result;
  }
}