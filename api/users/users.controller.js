import bcrypt from "bcrypt";
import * as usersService from "./users.service.js";
import { generateEmailToken } from "../../utils/jwt.util.js";
import { sendVerificationEmail } from "../../utils/resend.util.js";
import jwt from "jsonwebtoken";
import { createError } from "../common/helpers/errorHelper.js";
import { errorCodes } from "../../constants/errorCodes.js";

export const register = async (req, res) => {
  const { email, password, username } = req.body;

  try {
    const hash = await bcrypt.hash(password, 10);

    const newUser = await usersService.createUser({
      username,
      email,
      password: hash,
      isVerified: false,
    });

    const token = generateEmailToken(newUser._id);

    await sendVerificationEmail(newUser.email, token);

    return res.status(201).json({
      message: "Registration successful. Check your email to verify account.",
    });
  } catch (error) {
    return createError(res, 500, errorCodes.INTERNAL_SERVER_ERROR, "Failed to register");
  }
};

export const verifyEmail = async (req, res) => {
  const token = req.token;

  try {
    const payload = jwt.verify(token, process.env.EMAIL_VERIFY_SECRET);

    const user = await usersService.getUserById(payload.userId);

    if (user.isVerified) {
      return createError(res, 400, errorCodes.ALREADY_VERIFIED, "Email already verified");
    }

    user.isVerified = true;
    await user.save();

    return res.status(200).json({
      message: "Email verified successfully",
    });
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return createError(res, 401, errorCodes.TOKEN_EXPIRED, "Verification link expired");
    }

    if (error.name === "JsonWebTokenError") {
      return createError(res, 400, errorCodes.INVALID_TOKEN, "Invalid verification link");
    }
    return createError(res, 500, errorCodes.INTERNAL_SERVER_ERROR, "Failed to verify email");
  }
};

export const login = (req, res) => {
  const { user } = req;

  res.status(200).json({
    message: "Login successful",
    user: { id: user._id, role: user.role, username: user.username },
  });
};

export const logout = (req, res) => {
  try {
    return req.logout((error) => {
      if (error) {
        return createError(res, 500, errorCodes.INTERNAL_SERVER_ERROR, "Logout failed");
      }

      return res.status(200).json({
        message: "Logout successful",
      });
    });
  } catch (error) {
    return createError(
      res,
      500,
      errorCodes.INTERNAL_SERVER_ERROR,
      "Unexpected error during logout",
    );
  }
};

export const getCurrentUser = (req, res) => {
  try {
    const user = req.user;
    return res.status(200).json({ id: user._id, role: user.role, username: user.username });
  } catch (error) {
    return res.status(500).json({
      error: {
        code: ErrorCodes.INTERNAL_SERVER_ERROR,
        message: "Failed to fetch current user",
      },
    });
  }
};
