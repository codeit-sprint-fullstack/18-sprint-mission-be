import express from "express";
import mongoose from "mongoose";
import cors from "cors";

import Product from "./models/Product.js";

const app = express();

/**
 * app.use(cors()) 가 없으면, 프론트 (localhost:5173)에서 요청보냈을 때 브라우저 콘솔에서 CORS ERROR를 확인했다.
 *
 * [오류1]
 * Access to fetch at 'http://localhost:3000/products' from origin 'http://localhost:5173' has been blocked by CORS policy:
 * => `http://localhost:5173` (sprint-mission-fe 프로젝트)에서 'http://localhost:3000/products' 으로 fetch 요청을 보낸 것이, CORS 규칙으로 막혔다.
 *
 * No 'Access-Control-Allow-Origin' header is present on the requested resource.
 * => 요청받은 백엔드의 응답에 'Access-Control-Allow-Origin' 헤더가 없다.
 *
 * [오류2]
 * GET http://localhost:3000/products net::ERR_FAILED 200
 * => 서버가 200으로 응답했다. 오류1에 의해 "브라우저가" 이 요청을 실패(ERR_FAILED)로 처리했다.
 * cors()는 모든 응답에 이 표시를 붙여 준다.
 *
 * [해결방법]
 * app.use(cors())를 추가한다.
 * => cors()가 모든 응답에 'Access-Control-Allow-Origin' 헤더를 붙여 준다.
 */
app.use(cors());
app.use(express.json()); // req.body

app.get("/", (req, res) => {
  res.send("판다마켓 서버 동작 중");
});

// 상품 목록조회
app.get("/products", async (req, res) => {
  /**
   * === 숫자로 변환 ===
   * Number("10개") = NaN
   * parseInt("10개") = 10
   */
  const offset = Math.max(parseInt(req.query.offset) || 0, 0); // 앞의 offset 개수만큼 건너뛰고 데이터를 가져온다 (=offset+1 상품부터 데이터를 가져온다.)
  const limit = Math.max(parseInt(req.query.limit) || 10, 1); // 응답 데이터 개수

  const keyword = req.query.keyword ?? ""; // 보내지 않는경우 빈 문자열

  /**
   * Product.find({ name: { $regex: '인형' }}) => name 필드에 '인형'이 포함된 상품을 찾는다.
   * $regex = "해당 필드의 글자가 내가 지정한 모양과 맞는 데이터만 찾는" mongoDB 명령어.
   *
   * RegExp.escape("인형") => "인형"
   * RegExp.escape(".") => "\."
   * ., ( 같은 기호를 명령으로 읽히지 않도록 \를 추가해준다.
   */
  const search = { $regex: RegExp.escape(keyword), $options: "i" };
  const filter = { $or: [{ name: search }, { description: search }] }; // 이름이나 상세설명에 검색어가 포함된경우

  /**
   * Product.find() 반환된 값은 Query
   */
  const list = await Product.find(filter)
    .select("name price createdAt")
    .sort({
      createdAt: "desc", // createdAt 필드를 desc(내림차순) 으로
      _id: "desc", // 등록 시간이 동일한 상품이 있을 때, 나중에 등록된걸 먼저 보여준다. 순서를 정해주지 않으면 같은 상품이 1페이지와 2페이지에 모두 다 나올 수 있다.
    })
    .skip(offset) // 건너뛰기
    .limit(limit); // 데이터개수 제한
  const totalCount = await Product.countDocuments(filter); // 검색된 상품개수
  res.json({ list, totalCount }); // 상품이 하나도 없으면 { list: [], totalCount: 0 } 로 응답이 내려간다.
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

// 상품수정
app.patch("/products/:id", async (req, res) => {
  const { name, description, price, tags } = req.body ?? {};
  const updatedData = { name, description, price, tags };
  const option = {
    returnDocument: "after", // 업데이트한 뒤의 상품데이터를 응답한다.
    runValidators: true, // 데이터를 수정할 때에도 스키마를 검사한다.
  };
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    updatedData,
    option,
  );
  if (!product) {
    return res.status(404).json({ message: "상품을 찾을 수 없습니다." });
  }
  res.json(product);
});

app.delete("/products/:id", async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    return res.status(404).json({ message: "상품을 찾을 수 없습니다." });
  }
  res.status(204).send(); // 보낼 json데이터가 없기 때문에 send 메서드를 사용한다.
});

// 오류처리 미들웨어
app.use((err, req, res, next) => {
  /**
   * CastError
   * : 클라이언트가 보낸 데이터를 스키마에 정의한 타입으로 변환하지 못할 때 발생하는 오류
   *
   * ValidationError
   * : 스키마에 정의한 요구사항에 알맞지 않을때 발생하는 오류
   *
   * 예를 들어, 아래처럼 스키마가 정의되어있을 때
   * const productSchema = new mongoose.Schema({price: { type: Number, required: true, min: 0 }});
   * type: Number => 타입
   * required: true, min: 0 => 검사 조건
   *
   * "abc" => Number로 바꿀 수 없다 => CastError
   * -1 => Number는 맞지만, min:0 조건에서 탈락 => ValidationError
   * "12000" => Number 변환가능, min:0 조건통과 => 오류없음
   *
   */
  if (err.name === "CastError") {
    return res
      .status(400)
      .json({ message: `${err.path} 값의 형식이 올바르지 않습니다.` });
  }
  if (err.name === "ValidationError") {
    return res.status(400).json({ message: err.message });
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
