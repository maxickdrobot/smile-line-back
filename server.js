import express from "express";
import morgan from "morgan";
import setConfig from "./config/config.js";

const PORT = process.env.PORT || 3000;
const app = express();

app.use(morgan("dev"));

app.use(express.json());

await setConfig();

app.get("/", (req, res) => {
  res.status(200).json({ message: "It's work!!!" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
