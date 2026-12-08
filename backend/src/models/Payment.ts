import mongoose, { Document, Schema, Types } from "mongoose";
import { PlanId } from "./User";

export interface IPayment extends Document {
  user: Types.ObjectId;
  orderId: string;
  paymentId?: string;
  plan: Exclude<PlanId, "free">;
  cycle: "monthly" | "yearly";
  amount: number; // paise
  currency: string;
  status: "created" | "paid" | "failed";
}

const paymentSchema = new Schema<IPayment>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    orderId: { type: String, required: true, unique: true },
    paymentId: { type: String },
    plan: { type: String, enum: ["starter", "pro", "business"], required: true },
    cycle: { type: String, enum: ["monthly", "yearly"], required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    status: { type: String, enum: ["created", "paid", "failed"], default: "created" },
  },
  { timestamps: true },
);

const Payment = mongoose.model<IPayment>("Payment", paymentSchema);
export default Payment;
