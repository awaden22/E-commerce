import { randomUUID } from "node:crypto";
import { createReadStream } from "node:fs";

import {
  DeleteObjectCommand,
  GetObjectCommand,
  ObjectCannedACL,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { StorgeApproachEnum } from "../enum/multer.enums.js";

@Injectable()
export class S3BuketService {
  private readonly region: string;
  private readonly accessKeyId: string;
  private readonly secretAccessKey: string;
  private readonly applicationName: string;
  private readonly bucketName: string;

  private readonly client: S3Client;

  constructor(private readonly configService: ConfigService) {
    this.region = this.configService.get<string>("Region_Name")!;
    this.accessKeyId = this.configService.get<string>("Access_Key_Id")!;
    this.secretAccessKey = this.configService.get<string>("Secret_Access_Key")!;
    this.applicationName = this.configService.get<string>("Application_Name")!;
    this.bucketName = this.configService.get<string>("Bucket_Name")!;

    this.client = new S3Client({
      region: this.region,
      credentials: {
        accessKeyId: this.accessKeyId,
        secretAccessKey: this.secretAccessKey,
      },
    });
  }

  async upload({
    file,
    path,
  }: {
    file: Express.Multer.File;
    path: string;
  }) {
    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: `${this.applicationName}/${path}/${randomUUID()}_${file.originalname}`,
      Body: file.buffer,
      ContentType: file.mimetype,
      ACL: ObjectCannedACL.private,
    });

    await this.client.send(command);

    return command.input.Key!;
  }

  async creatPreSigneUrl({
    originalname,
    contentType,
    path,
  }: {
    originalname: string;
    contentType: string;
    path: string;
  }) {
    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: `${this.applicationName}/${path}/${randomUUID()}_${originalname}`,
      ContentType: contentType,
      ACL: ObjectCannedACL.private,
    });

    const url = await getSignedUrl(this.client, command, {
      expiresIn: 3600,
    });

    return {
      key: command.input.Key!,
      url,
    };
  }

  async uploadLargeFile({
    file,
    path,
    uploadApproach = StorgeApproachEnum.Disk,
  }: {
    file: Express.Multer.File;
    path: string;
    uploadApproach?: StorgeApproachEnum;
  }) {
    const parallelUploads3 = new Upload({
      client: this.client,
      params: {
        Bucket: this.bucketName,
        Key: `${this.applicationName}/${path}/${randomUUID()}_${file.originalname}`,
        Body:
          uploadApproach === StorgeApproachEnum.Memory
            ? file.buffer
            : createReadStream(file.path),
        ContentType: file.mimetype,
        ACL: ObjectCannedACL.private,
      },
      partSize: 5 * 1024 * 1024,
    });

    parallelUploads3.on("httpUploadProgress", (progress) => {
      console.log(
        `file Uploading ${((progress.loaded as number) / (progress.total as number)) * 100}%`,
      );
    });

    const uploadFile = await parallelUploads3.done();

    return uploadFile.Key!;
  }

  async uploadfiles({
    files,
    path,
    uplaodApproach = StorgeApproachEnum.Memory,
  }: {
    files: Express.Multer.File[];
    path: string;
    uplaodApproach?: StorgeApproachEnum.Memory;
  }) {
    const keys = await Promise.all(
      files.map((file) =>
        uplaodApproach === StorgeApproachEnum.Memory
          ? this.upload({ file, path })
          : this.uploadLargeFile({
              file,
              path,
              uploadApproach: StorgeApproachEnum.Disk,
            }),
      ),
    );

    return keys.filter((key): key is string => key !== undefined);
  }

  async getFile(key: string) {
    const command = new GetObjectCommand({
      Bucket: this.bucketName,
      Key: key,
    });

    return this.client.send(command);
  }

  async createPreSigngetFile({
    key,
    filename,
    download,
  }: {
    key: string;
    filename?: string;
    download?: string;
  }) {
    const command = new GetObjectCommand({
      Bucket: this.bucketName,
      Key: key,
      ResponseContentDisposition:
        download === "true"
          ? `attachment;filename=${filename}`
          : undefined,
    });

    return getSignedUrl(this.client, command, {
      expiresIn: 3600,
    });
  }

  async deleteFile(keys: { key: string }[]) {
    return Promise.all(
      keys.map((file) => {
        const command = new DeleteObjectCommand({
          Bucket: this.bucketName,
          Key: file.key,
        });

        return this.client.send(command);
      }),
    );
  }
}