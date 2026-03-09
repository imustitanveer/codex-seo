const { z } = require("zod");

const emailSchema = z.string().email().transform((value) => value.toLowerCase().trim());

const passwordSchema = z.string().min(8).max(128);

const signupSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: emailSchema,
  password: passwordSchema,
});

const signinSchema = z.object({
  email: emailSchema,
  password: z.string().min(1),
});

const resetPasswordRequestSchema = z.object({
  email: emailSchema,
});

const resetPasswordConfirmSchema = z.object({
  token: z.string().min(20),
  newPassword: passwordSchema,
});

const updateMeSchema = z
  .object({
    name: z.string().trim().min(2).max(120).optional(),
    bio: z.string().trim().max(600).nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });

module.exports = {
  signupSchema,
  signinSchema,
  resetPasswordRequestSchema,
  resetPasswordConfirmSchema,
  updateMeSchema,
};
