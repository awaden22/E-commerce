
import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";
import {
  GenderEnum,
  ProivderEnum,
  RoleEnum,
} from "src/common/enum/user.enums";
import { SecurityModule } from "src/common/security/security.module";
import { SecurityService } from "src/common/security/security.service";

export type IHUser = HydratedDocument<User>;

@Schema({
  timestamps: true,
  strictQuery: true,
})
export class User {
  @Prop({
    type: String,
    required: true,
  })
  userName!: string;

  @Prop({
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  })
  email!: string;

  @Prop({
    type: String,
    required: function (this: User) {
      return this.Provider === ProivderEnum.System;
    },
  })
  password!: string;

  @Prop({
    type: Boolean,
    default: false,
  })
  confirmEmail!: boolean;

  @Prop({
    type: Number,
  })
  age!: number;

  @Prop({
    type: Number,
    enum: GenderEnum,
    default: GenderEnum.Male,
  })
  gender!: GenderEnum;

  @Prop({
    type: String,
  })
  profilePics!: string;

  @Prop({
    type: [String],
    default: [],
  })
  coverPics!: string[];

  @Prop({
    type: Number,
    enum: ProivderEnum,
    default: ProivderEnum.System,
  })
  Provider!: ProivderEnum;

  @Prop({
    type: String,
  })
  phone!: string;

  // @Prop({
  //   type: [
  //     {
  //       type: Types.ObjectId,
  //       ref: "User",
  //     },
  //   ],
  //   default: [],
  // })
  // friends!: Types.ObjectId[];

  @Prop({
    type: Number,
    enum: RoleEnum,
    default: RoleEnum.User,
  })
  role!: RoleEnum;

  @Prop({
    type: Date,
  })
  changeCreditTime!: Date;

  @Prop({
    type: Date,
  })
  deletedAt?: Date;
}

export const userSchema = SchemaFactory.createForClass(User);


const userModel = MongooseModule.forFeatureAsync([
  {
    name: User.name,
     imports: [SecurityModule],
    inject: [SecurityService],
   useFactory(securityService:SecurityService){


userSchema.pre("save",  async function (
  this: IHUser & { wasNew: boolean }
) {
  console.log("pre save one");
  console.log(this.isNew);

  this.wasNew = this.isNew;

  if (this.isModified("password")) {
    this.password = await securityService.hashOperation({
      plainText: this.password,
    });
  }

  if (this.phone && this.isModified("phone")) {
    const phoneEncrypted = securityService.encrptionData({
      data: this.phone,
    });

    this.phone = phoneEncrypted;
  }
});

userSchema.post("save",  function (
  this:IHUser & { wasNew: boolean }
) {
  console.log(this);
  console.log(this.wasNew);

  try {
    // send email
  } catch (error) {
    console.log(error);
  }
});

userSchema.pre(["find", "findOne"], function () {
  const query = this.getQuery();

  this.setQuery({
    ...query,
    deletedAt: {
      $exists: false,
    },
  });
});

    return userSchema
   },
   
   
  },

]);

export default userModel;