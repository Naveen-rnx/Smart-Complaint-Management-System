import app from "./app.js";
import { connectDb } from "./config/db.js";

const PORT = process.env.PORT || 5000;

connectDb().finally(() => {
  app.listen(PORT, () => {
    console.log(`API running on port ${PORT}`);
  });
});
