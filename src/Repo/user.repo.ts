import type { Model, ObjectId } from "mongoose"

import { InjectModel } from "@nestjs/mongoose"
import { Injectable } from "@nestjs/common"
import { User } from "src/models/user.model.js"
import DBRepo from "./db.repo"

@Injectable()
export class UserRepo extends DBRepo<User>{
    constructor(@InjectModel(User.name)userModel:Model<User>){
        super(userModel)
    }
    public async checkUser(id:ObjectId):Promise<boolean>{
        return(await this.findOne({filter:{_id:id}}))!= null

    }
}

