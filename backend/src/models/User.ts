import mongoose, { Document, Schema } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  profession?: string;
  googleId?: string;
  githubId?: string;
  avatar?: string;
  authProviders: string[];
  plan: PlanId;
  planCycle?: "monthly" | "yearly";
  planRenewsAt?: Date;
  githubToken?: string;
  githubLogin?: string;
}

export type PlanId = "free" | "starter" | "pro" | "business";

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    profession: { type: String, trim: true },
    googleId: { type: String, sparse: true },
    githubId: { type: String, sparse: true },
    avatar: { type: String },
    authProviders: { type: [String], default: [] },
    plan: { type: String, enum: ["free", "starter", "pro", "business"], default: "free" },
    planCycle: { type: String, enum: ["monthly", "yearly"] },
    planRenewsAt: { type: Date },
    // Repo-scoped token for "Push to GitHub", encrypted at rest. Never returned by /me.
    githubToken: { type: String, select: false },
    githubLogin: { type: String },
  },
  { timestamps: true },
);

const User = mongoose.model<IUser>("User", userSchema);
export default User;
