import express from "express";
import morgan from "morgan";
import passport from "passport";
import setConfig from "./config/config.js";
import sessionConfig from "./config/session.js";
import configurePassport from "./config/passport.js";
import indexRouter from "./api/index.js";
import { errorMiddleware } from "./api/common/middleware/errorMiddleware.js";

const PORT = process.env.PORT || 3000;
const app = express();

app.use(morgan("dev"));

app.use(express.json());

await setConfig();

app.use(sessionConfig);

configurePassport(passport);
app.use(passport.initialize());
app.use(passport.session());

app.use("/api", indexRouter);

app.use(errorMiddleware);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
