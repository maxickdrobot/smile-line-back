import express from "express";
import usersRouter from "./users/users.router.js";
import friendsRouter from "./friends/friends.router.js";
import * as authMiddleware from "./common/middleware/auth.middleware.js";

const router = express.Router();

router.use("/users", usersRouter);
router.use("/friends", [authMiddleware.checkAuth], friendsRouter);

export default router;
