
import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';


import { TokenService } from '../service/token.service';
import { IRequestAuth } from '../interface/request.interface';
import { Reflector } from '@nestjs/core';
import { IHUser } from 'src/models/user.model';
import { RoleEnum } from '../enum/user.enums';
@Injectable()
export class  authorizationGuard implements CanActivate {
    constructor(
        private _tokenService: TokenService,
        private _reflector: Reflector
    ) { }
    async canActivate(
        context: ExecutionContext,
    ): Promise<boolean> {

        let req!: IRequestAuth;
        let user!: IHUser;

        const contextType = context.getType()
        switch (contextType) {
            case 'http':
                req = context.switchToHttp().getRequest();
                user = req.user;
                break;

            default:
                break;
        }



const roles :RoleEnum[]= this._reflector.getAllAndOverride("Roles",[
    context.getHandler(),
    context.getClass()
])


        return roles.includes(user.role)
    }
}
