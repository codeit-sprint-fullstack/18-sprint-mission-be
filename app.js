import express from "express";

const app = express();
app.use(express.json()); // req.body

app.get("/", (req, res) => {
  res.send("판다마켓 서버 동작 중");
});

app.listen(3000, () => console.log("Server started"));
