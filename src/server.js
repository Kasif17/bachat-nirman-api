// import { app } from "./app.js";
// import { connectDB } from "./config/db.js";
// import { env } from "./config/env.js";

// await connectDB();

// const server = app.listen(env.PORT, () => {
//   console.log(`Bachat Nirman API running on port ${env.PORT}`);
// });

// process.on("SIGTERM", () => {
//   server.close(() => process.exit(0));
// });

import { app } from "./app.js";
import { connectDB } from "./config/db.js";
import { env } from "./config/env.js";

await connectDB();

const server = app.listen(env.PORT, () => {
  console.log(`Bachat Nirman API running on port ${env.PORT}`);
});

process.on("SIGTERM", () => {
  server.close(() => process.exit(0));
});