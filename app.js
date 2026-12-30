import express from "express";
import mongoose from "mongoose";
import Product from "./models/Product.js";

const app = express();
app.use(express.json()); // req.body

app.get("/", (req, res) => {
  res.send("판다마켓 서버 동작 중");
});

// 상품등록
app.post("/products", async (req, res) => {
  try {
    //서버에서 createdAt 같은 필드도 보내도 무시하고 특정 필드만 받아서 저장하기 위해
    const { name, description, price, tags } = req.body ?? {};
    const product = await Product.create({ name, description, price, tags });
    res.status(201).json(product);
  } catch (e) {
    if (e.name === "ValidationError") {
      return res.status(400).json({ message: e.message });
    }
    console.error(e);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("DB 연결성공"))
  .catch((e) => console.error("DB 연결실패", e.message));

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server 시작, port: ${port}`));
