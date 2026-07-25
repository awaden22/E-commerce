import { randomUUID} from "crypto";
import { RoleEnum } from "../enum/user.enums";
import { ConfigService } from "@nestjs/config";
import { RedisService } from "./redis.service";
import { UserRepo } from "src/Repo/user.repo";
import { BadRequestException, Injectable, UnauthorizedException } from "@nestjs/common";
import { IHUser } from "src/models/user.model";
import { TokenEnums } from "../enum/token.enums";

import { JwtPayload } from "jsonwebtoken";
import { JwtService, JwtSignOptions } from "@nestjs/jwt";

@Injectable()
export class TokenService {
    private TOKEN_SIGNATURE_User_Access: string;
    private TOKEN_SIGNATURE_User_Refresh: string;
    private TOKEN_SIGNATURE_Admin_Access: string;
    private TOKEN_SIGNATURE_Admin_Refresh: string;

    constructor(

        private readonly configService: ConfigService,
        private readonly redisService: RedisService,
        private readonly userRepo: UserRepo,
        private readonly jwtService: JwtService,
        
    ) {
        this.TOKEN_SIGNATURE_User_Access = this.configService.get<string>("TOKEN_SIGNATURE_User") as string;
        this.TOKEN_SIGNATURE_User_Refresh = this.configService.get<string>("TOKEN_SIGNATURE_User_Refresh") as string;
        this.TOKEN_SIGNATURE_Admin_Access = this.configService.get<string>("TOKEN_SIGNATURE_Admin") as string;
        this.TOKEN_SIGNATURE_Admin_Refresh = this.configService.get<string>("TOKEN_SIGNATURE_Admin_Refresh") as string;

    }


    getSignature(role = RoleEnum.User) {
        let accessSignature = "";
        let refreshSignature = "";
        switch (role) {
            case RoleEnum.User:
                accessSignature = this.TOKEN_SIGNATURE_User_Access;
                refreshSignature = this.TOKEN_SIGNATURE_User_Refresh;

                break;

            case RoleEnum.Admin:
                accessSignature = this.TOKEN_SIGNATURE_Admin_Access;
                refreshSignature = this.TOKEN_SIGNATURE_Admin_Refresh;
                break;
        }
        return { accessSignature, refreshSignature };
    }
    generateSignature({
        payload,
        signature,
        options,
    }: {
        payload: object;
        signature: string;
        options?: JwtSignOptions;
    }) {
        return this.jwtService.sign(payload, { secret: signature, ...options });
    }
    decodetoken(token: string) {
        return this.jwtService.decode(token);
    }
    verifyToken(token: string, signature: string) {
        return this.jwtService.verify(token, { secret: signature});
    }
    async generateAceessTokenAndRefreshToken(user: IHUser) {
        const tokenId = randomUUID();
        const { accessSignature, refreshSignature } = this.getSignature(user.role);
        const accessToken = this.generateSignature({
            payload: {},

            signature: accessSignature,
            options: {

                audience: [String(user.role), String(TokenEnums.Access)],
                expiresIn: 60 * 20,
                jwtid: tokenId,
                subject: user._id.toString()

            },
        });
        const refreshToken = this.generateSignature({
            payload: {},
            signature: refreshSignature,
            options: {

                audience: [String(user.role), String(TokenEnums.Refresh)],
                expiresIn: 60 * 20,
                jwtid: tokenId,
                subject: user._id.toString()
            },
        });
        return { accessToken, refreshToken };
    }
    async checkToken(token: string, tokenTypeParm = TokenEnums.Access) {
        const decodeToken = this.decodetoken(token) as JwtPayload;

        if (!decodeToken || !decodeToken.aud) {
            throw new BadRequestException("invalid token");
        }

        if (!Array.isArray(decodeToken.aud)) {
            throw new BadRequestException("invalid token audience");
        }

        const [userRole, tokenType] = decodeToken.aud;

        if (tokenType !== String(tokenTypeParm)) {
            throw new BadRequestException("invalid token Type");
        }

        const role = Number(userRole) ;

        const { accessSignature, refreshSignature } =
            this.getSignature(role);

        const verifytoken = this.verifyToken(
            token,
            tokenTypeParm === TokenEnums.Access ? accessSignature : refreshSignature,
        ) as JwtPayload;

        if (!verifytoken || !verifytoken.iat || !verifytoken.sub) {
            throw new UnauthorizedException("invalid token");
        }

        const isBlacklisted = await this.redisService.get(
            this.redisService.blockListTokenId(
                verifytoken.sub ,
                verifytoken.jti!,
            ),
        );

        if (isBlacklisted) {
            throw new UnauthorizedException(
                "token is blacklisted, you need to login again",
            );
        }

        const user = await this.userRepo.findById({
            id: verifytoken.sub ,
        });

        if (!user) {
            throw new UnauthorizedException("account not found");
        }

        if (
            user.changeCreditTime &&
            verifytoken.iat * 1000 < user.changeCreditTime.getTime()
        ) {
            throw new UnauthorizedException("you need to login again");
        }
        return {
            user, verifytoken
        }
    }
}

