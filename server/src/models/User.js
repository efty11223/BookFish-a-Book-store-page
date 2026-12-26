import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    // select: false means queries do not return the password unless we ask
    // for it with .select("+password"), like we do in the login route.
    password: { type: String, required: true, minlength: 8, select: false },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    // The bag is saved on the user, so it is still there after logging in again.
    cart: [
      {
        book: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Book",
          required: true,
        },
        quantity: { type: Number, min: 1, max: 99, required: true },
      },
    ],
  },
  { timestamps: true },
);

export default mongoose.model("User", userSchema);
