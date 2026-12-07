import mongoose, { Document, Schema } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  profession?: string;
  googleId?: string;
  githubId?: string;
  avatar?: string;
  authProviders: string[];
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    profession: { type: String, trim: true },
    googleId: { type: String, sparse: true },
    githubId: { type: String, sparse: true },
    avatar: { type: String },
    authProviders: { type: [String], default: [] },
  },
  { timestamps: true },
);

const User = mongoose.model<IUser>("User", userSchema);
export default User;
