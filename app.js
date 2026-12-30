import express from "express";
import mongoose from "mongoose";

const app = express();
app.use(express.json()); // req.body

app.get("/", (req, res) => {
  res.send("판다마켓 서버 동작 중");
});

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("DB 연결성공"))
  .catch((e) => console.error("DB 연결실패", e.message));

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server 시작, port: ${port}`));
