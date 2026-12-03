import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./config/db.js";

const port = Number(process.env.PORT) || 5000;

connectDB()
  .then(() =>
    app.listen(port, () => console.log(`Folio API listening on port ${port}`)),
  )
  .catch((error) => {
    console.error("Could not start Folio API:", error);
    process.exitCode = 1;
  });
