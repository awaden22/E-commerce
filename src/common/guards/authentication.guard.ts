
import { Injectable, CanActivate, ExecutionContext, BadRequestException, UnauthorizedException } from '@nestjs/common';


import { TokenService } from '../service/token.service';
import { IRequestAuth } from '../interface/request.interface';
import { Reflector } from '@nestjs/core';
@Injectable()
export class AuthGuard implements CanActivate {
    constructor(
        private _tokenService:TokenService,
        private _reflector :Reflector
    ){}
    async canActivate(
        context: ExecutionContext,
    ): Promise<boolean>  {

         let req!: IRequestAuth 
        let authorization: string |undefined
        const contextType = context.getType()
        switch (contextType) {
            case 'http':
              req= context.switchToHttp().getRequest()
                authorization = req.headers.authorization
                break;
            
            default:
                break;
        }



        if (!authorization) {
            throw new BadRequestException("authorization header is required");
        }

        const [BearerKey, token] = authorization.split(" ");

        if (BearerKey !== "Bearer") {
            throw new BadRequestException("bearer invalid key");
        }

        if (!token) {
            throw new UnauthorizedException("you need to first login");
        }

        const tokenType= this._reflector.getAllAndOverride("tokenType",[
            context.getHandler(),
            context.getClass()
        ])
        const { user, verifytoken } = await this._tokenService.checkToken(token,tokenType)

        req.user = user;
        req.Payload = verifytoken;
        return true
    }
}
