import express from "express";
import mongoose from "mongoose";
import Product from "./models/Product.js";

const app = express();
app.use(express.json()); // req.body

app.get("/", (req, res) => {
  res.send("판다마켓 서버 동작 중");
});

// 상품 상세조회
app.get("/products/:id", async (req, res) => {
  /**
   * DB에서 name, description, price, tags, createdAt 필드만 받는다.
   * await Product.findById(id); => _id, name, description, price, tags, createdAt, updatedAt, __v
   */
  const product = await Product.findById(req.params.id).select(
    "name description price tags createdAt",
  );
  if (!product) {
    return res.status(404).json({ message: "상품을 찾을 수 없습니다." });
  }
  res.json(product);
});

// 상품등록
app.post("/products", async (req, res) => {
  //서버에서 createdAt 같은 필드도 보내도 무시하고 특정 필드만 받아서 저장하기 위해
  const { name, description, price, tags } = req.body ?? {};
  const product = await Product.create({ name, description, price, tags });
  res.status(201).json(product);
});

// 오류처리 미들웨어
app.use((err, req, res, next) => {
  if (err.name === "ValidationError") {
    return res.status(400).json({ message: err.message });
  }
  if (err.name === "CastError") {
    return res
      .status(400)
      .json({ message: "상품 id 형식이 올바르지 않습니다." });
  }

  /**
   * [NEW] 요청본문의 json문법이 틀렸을 때의 오류처리 SyntaxError
   */
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "JSON 형식이 올바르지 않습니다." });
  }
  console.error(err);
  res.status(500).json({ message: "시스템 오류입니다." });
});

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("DB 연결성공"))
  .catch((e) => console.error("DB 연결실패", e.message));

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server 시작, port: ${port}`));
