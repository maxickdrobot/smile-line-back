import Joi from "joi";
import { ERROR_CODES } from "../constants/errorCodes.js";

const createRegisterUserSchema = Joi.object({
  username: Joi.string().min(2).max(30).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

export const createRegisterUserValidation = (data) => {
  return createRegisterUserSchema.validateAsync(data);
};

const createLoginUserSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

export const createLoginUserValidation = (data) => {
  return createLoginUserSchema.validateAsync(data);
};

export const createValidationMiddleware = (validateFn) => {
  return (req, res, next) => {
    validateFn(req.body)
      .then((data) => {
        req.body = data;
        next();
      })
      .catch((error) => {
        res.status(400).json({
          error: {
            code: ERROR_CODES.VALIDATION_ERROR,
            message: "Validation failed",
            details: error.details,
          },
        });
      });
  };
};
