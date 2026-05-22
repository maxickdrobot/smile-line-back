import mongoose from "mongoose";
import User from "../../models/users.model.js";
import { ERROR_CODES } from "../../constants/errorCodes.js";
import { customError } from "../common/helpers/error.helper.js";

export const createUser = async (userData) => {
  const newUser = new User(userData);
  await newUser.save();
  return newUser;
};

export const getUserByEmail = async (email) => {
  return await User.findOne({ email });
};

export const getUserById = async (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw customError(400, ERROR_CODES.INVALID_ID, "Invalid user id");
  }

  return User.findById(id);
};

export const findUsers = async (searchingString, userId, page, limit, skip) => {
  const filter = {
    _id: { $ne: userId },
    $or: [
      { username: { $regex: searchingString, $options: "i" } },
      { email: { $regex: searchingString, $options: "i" } },
    ],
  };

  const [users, total] = await Promise.all([
    User.find(filter).select("username email avatar").skip(skip).limit(limit).lean(),

    User.countDocuments(filter),
  ]);

  return {
    users,
    total,
    page,
    pages: Math.ceil(total / limit),
  };
};
