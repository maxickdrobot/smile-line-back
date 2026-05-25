import express from "express";
import * as postsController from "./posts.controller.js";
import * as postsMiddleware from "./posts.middleware.js";
import { upload } from "../common/middleware/upload.middleware.js";

const router = express.Router();

router.get("/", postsController.getPosts);

router.post(
  "/",
  [
    upload.array("images", 5),
    postsMiddleware.validatePostData,
    postsMiddleware.checkPostImages,
    postsMiddleware.checkEmptyPost,
  ],
  postsController.createPost,
);

router.delete(
  "/:postId",
  [postsMiddleware.checkPostExist, postsMiddleware.checkRootsForDelete],
  postsController.deletePost,
);
router.post("/:postId/comments", [postsMiddleware.validateComments], postsController.createComment);

router.post("/:postId/like", [postsMiddleware.checkPostExist], postsController.likePost);

router.delete("/:postId/like", [postsMiddleware.checkPostExist], postsController.unlikePost);
export default router;
