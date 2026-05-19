import mongoose from "mongoose";
import User from "../../models/users.js";
import { errorCodes } from "../../constants/errorCodes.js";
import { customError } from "../common/helpers/errorHelper.js";

export const createUser = async (userData) => {
  try {
    const newUser = new User(userData);
    await newUser.save();
    return newUser;
  } catch (error) {
    if (error.code === 11000) {
      throw customError(409, errorCodes.USER_ALREADY_EXISTS, "User already exists");
    }
    if (error.status) {
      throw error;
    }
    throw customError(500, errorCodes.INTERNAL_SERVER_ERROR, "Error adding user");
  }
};

export const getUserByEmail = async (email) => {
  try {
    return await User.findOne({ email });
  } catch (error) {
    if (error.status) {
      throw error;
    }
    throw customError(500, errorCodes.INTERNAL_SERVER_ERROR, "Error getting user");
  }
};

export const getUserById = async (id) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw customError(400, errorCodes.INVALID_ID, "Invalid user id");
    }
    const user = await User.findById(id);
    if (!user) {
      throw customError(404, errorCodes.USER_NOT_FOUND, "User not found");
    }
    return user;
  } catch (error) {
    if (error.status) {
      throw error;
    }
    throw customError(500, errorCodes.INTERNAL_SERVER_ERROR, "Error getting user");
  }
};
