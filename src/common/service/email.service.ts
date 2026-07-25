import { BadRequestException, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createTransport, Transporter } from "nodemailer";
import { Attachment } from "nodemailer/lib/mailer";
import { RedisService } from "./redis.service";
import { emailEnums } from "../enum/email.enums";

import { SecurityService } from "../security/security.service";

@Injectable()
export class SendEmail {
    private readonly mailUser: string;
    private readonly mailPass: string;
    private readonly transporter: Transporter;

    constructor(
        private readonly _configService: ConfigService,
        private readonly _redisService: RedisService,
        private _securityService: SecurityService


    ) {
        this.mailUser = this._configService.get<string>("MAIL_USER")!;
        this.mailPass = this._configService.get<string>("MAIL_PASS")!;

        this.transporter = createTransport({
            service: "gmail",
            auth: {
                user: this.mailUser,
                pass: this.mailPass,
            },
            tls: {
                rejectUnauthorized: false,
            },
        });
    }

    async sendMail({
        to,
        subject,
        text,
        html,
        attachments,
    }: {
        to: string | string[];
        subject: string;
        text: string;
        html?: string;
        attachments?: Attachment[];
    }) {
        await this.transporter.sendMail({
            from: `Route <${this.mailUser}>`,
            to,
            subject,
            text,
            html,
            attachments,
        });
    }
    generateOtp() {
        return Math.floor(100000 + Math.random() * 900000)
    }
    async sendOtpEmail({
        email,
        emailType,
        subject,
    }: {
        email: string;
        emailType: emailEnums;
        subject: string;
    }) {
        const otpTtl = await this._redisService.ttl(
            this._redisService.getOTPkey(email, emailType),
        );
        if (otpTtl > 0) {
            throw new BadRequestException(
                ` you can request new otp after ${otpTtl} seconds`,
            );
        }
        const isBlocked = await this._redisService.exists(
            this._redisService.getOTPReqBlockkey(email, emailType),
        );
        if (isBlocked) {
            throw new BadRequestException(
                "you have exceeded the max number of otp requests",
            );
        }

        const otpRequestCount = await this._redisService.get(
            this._redisService.getOTPReqNOkey(email, emailType),
        );
        if (Number(otpRequestCount) > 5) {
            await this._redisService.set(
                this._redisService.getOTPReqBlockkey(email, emailType),
                1,
                60 * 10,
            );
            throw new BadRequestException(
                "You have exceeded the max number of otp requests",
            );
        }
        const otp = this.generateOtp()
        await this.sendMail({
            to: email,
            subject,
            text: `your otp is ${otp}`,
            html: `<p>your otp is <b>${otp}</b></p>`,
        });
        const otpHash = await this._securityService.hashOperation({ plainText: otp.toString() });

        await this._redisService.set(
            this._redisService.getOTPkey(email, emailType),
            otpHash,
            300,
        );

        await this._redisService.inc(
            this._redisService.getOTPReqNOkey(email, emailType),
        );
    }
}