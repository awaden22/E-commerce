






import z from "zod";




export const commonValidationFields = {
  userName: z.string().min(3).max(12),
  email: z.email(),
  id: z
    .string()
    // .refine((value) => Types.ObjectId.isValid(value))
  ,
  password: z
    .string()
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).{8,16}$/),

  age: z.number().positive(),
  // gender: z.enum(GenderEnum),
  phone: z.string().regex(/^(\+201|00201|01)(0|1|2|5)\d{8}$/),
  otp: z
    .string()
    .length(6)
    .regex(new RegExp(/^(\d{6})$/)),
};




export const loginSchema = {
  body: z.object({
    password: commonValidationFields.password,
    email: commonValidationFields.email,
    FCM:z.string().optional()
  }),
};

export const signupSchema = {
  body: loginSchema.body
    .extend({
      userName: commonValidationFields.userName,
      
      confirmPassword: z.string(),
      age: commonValidationFields.age.optional(),
      // gender: commonValidationFields.gender.optional(),
      phone: commonValidationFields.phone.optional(),
    })
    .refine(
      (val) => {
        return val.password === val.confirmPassword;
      },
      {
        message: "confirmPassword does not matched password",
        path: ["confirmPassword"],
      },
    ),
};
