import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./config/db.js";
import User from "./models/User.js";

const port = Number(process.env.PORT) || 5000;

connectDB()
  .then(async () => {
    if (process.env.ADMIN_EMAIL) {
      const email = process.env.ADMIN_EMAIL.toLowerCase().trim();
      await User.updateOne({ email }, { $set: { role: "admin" } });
    }
    app.listen(port, () => console.log(`Folio API listening on port ${port}`));
  })
  .catch((error) => {
    console.error("Could not start Folio API:", error);
    process.exitCode = 1;
  });
