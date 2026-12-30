import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    tags: { type: [String], default: [] },
  },
  /**
   * toJSON: { virtuals: true } => _id 속성도 id 속성으로 포함시켜서 응답에 내보냄
   */
  { timestamps: true, toJSON: { virtuals: true } },
);

const Product = mongoose.model("Product", productSchema);

export default Product;
