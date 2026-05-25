import cloudinary from "../../config/cloudinary.js";
import { ERROR_CODES } from "../../constants/errorCodes.js";
import { asyncHandler } from "../common/helpers/asyncHandler.helper.js";
import { getPagination } from "../common/helpers/pagination.helper.js";
import * as postsService from "./posts.service.js";

export const createPost = asyncHandler(async (req, res) => {
  let uploadedImages = [];

  try {
    if (req.files?.length) {
      uploadedImages = await postsService.loadImages(req.files);
    }
    const post = await postsService.createPost({
      author: req.user._id,
      text: req.body.text,
      images: uploadedImages,
    });

    return res.status(201).json(post);
  } catch (err) {
    await postsService.deleteImages(uploadedImages);

    throw err;
  }
});

export const deletePost = asyncHandler(async (req, res) => {
  const post = req.post;

  const deletedPost = await postsService.deletePost(post);

  return res.status(200).json({
    deletedPost,
  });
});

export const likePost = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const postId = req.params.postId;

  const updatedPost = await postsService.likePost(postId, userId);
  if (!updatedPost) {
    throw customError(404, ERROR_CODES.POST_NOT_FOUND, "Post not found");
  }

  res.status(200).json({
    message: "Post liked",
    liked: true,
    likesCount: updatedPost.likes.length,
  });
});
export const unlikePost = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const postId = req.params.postId;

  const updatedPost = await postsService.unlikePost(postId, userId);

  res.status(200).json({
    message: "Post unliked",
    liked: false,
    likesCount: updatedPost.likes.length,
  });
});
export const getPosts = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const limit = Number(req.query.limit) || 10;
  const cursor = req.query.cursor;

  const posts = await postsService.getPosts(userId, {
    limit,
    cursor,
  });

  res.status(200).json(posts);
});

export const createComment = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { postId } = req.params;
  const { text } = req.body;

  const comment = await postsService.createComment(postId, userId, text);

  res.status(201).json(comment);
});
