import passport from "passport";
import * as usersService from "./users.service.js";
import { errorCodes } from "../../constants/errorCodes.js";
import {
  createLoginUserValidation,
  createRegisterUserValidation,
  createValidationMiddleware,
} from "../../utils/validations.util.js";
import { createError } from "../common/helpers/errorHelper.js";

export const validateRegisterUser = createValidationMiddleware(createRegisterUserValidation);
export const validateLoginUser = createValidationMiddleware(createLoginUserValidation);

export const checkUserExist = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await usersService.getUserByEmail(email);
    console.log(user);
    if (user) {
      return createError(
        res,
        400,
        errorCodes.USER_ALREADY_EXISTS,
        "An account with this email already exists. Try another email or login.",
      );
    }

    next();
  } catch (error) {
    return createError(
      res,
      500,
      errorCodes.INTERNAL_SERVER_ERROR,
      "Server error while checking user email",
    );
  }
};

export const checkTokenExist = (req, res, next) => {
  const { token } = req.params;
  if (!token) {
    return createError(res, 400, errorCodes.INTERNAL_SERVER_ERROR, "Verification token is missing");
  }

  req.token = token;
  next();
};

export const checkUserRegistrationRequestExist = async (req, res, next) => {
  try {
    const { email } = req.body;
    const request = await usersService.getPendingRegistrationRequestByEmail(email);

    if (request) {
      return createError(
        res,
        400,
        errorCodes.REQUEST_ALREADY_EXISTS,
        "Request already exists for this email",
      );
    }

    next();
  } catch (error) {
    return createError(
      res,
      500,
      errorCodes.INTERNAL_SERVER_ERROR,
      "Server error while checking user email",
    );
  }
};

export const handleLoginErrors = (req, res, next) => {
  passport.authenticate("local", (error, user, info) => {
    if (error) {
      return createError(res, 500, errorCodes.INTERNAL_SERVER_ERROR, "Authentication error");
    }

    if (!user) {
      return createError(
        res,
        401,
        errorCodes.INVALID_CREDENTIALS,
        info?.message || "Invalid email or password",
      );
    }

    req.login(user, (error) => {
      if (error) {
        return createError(res, 500, errorCodes.INTERNAL_SERVER_ERROR, "Login session failed");
      }

      req.user = user;
      next();
    });
  })(req, res, next);
};

export const checkVarificationUser = async (req, res, next) => {
  const { email } = req.body;
  console.log(email);

  const user = await usersService.getUserByEmail(email);
  console.log(user);

  if (!user.isVerified) {
    return createError(res, 500, errorCodes.VARIFICATION_ERROR, "User is not varificated");
  }
  next();
};
