import { JwtPayload } from "jsonwebtoken";
import { IHUser} from "src/models/user.model";
import type{ Request } from "express";

export interface IRequestAuth extends Request{
    user:IHUser,
    Payload:JwtPayload
    
}