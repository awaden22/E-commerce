import { applyDecorators, SetMetadata, UseGuards } from "@nestjs/common";
import { TokenEnums } from "../enum/token.enums";
import { RoleEnum } from "../enum/user.enums";
import { authorizationGuard } from "../guards/authorization.guard";
import { AuthGuard } from "../guards/authentication.guard";

export function auth({ tokenType = TokenEnums.Access,
    Roles = [RoleEnum.User, RoleEnum.Admin]
}: {
    tokenType?: TokenEnums,
    Roles?: RoleEnum[]
}) {
    return applyDecorators(
        SetMetadata('tokenType', tokenType),
        SetMetadata('Roles', Roles),
        UseGuards(AuthGuard, authorizationGuard),
    );
}