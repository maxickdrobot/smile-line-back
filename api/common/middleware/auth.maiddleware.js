import { createError } from "../helpers/errorHelper.js";
import { errorCodes } from "../../../constants/errorCodes.js";

export const checkAuth = (req, res, next) => {
  if (!req.isAuthenticated()) {
    return createError(res, 401, errorCodes.UNAUTHORIZED, "Please login or register");
  }
  next();
};
