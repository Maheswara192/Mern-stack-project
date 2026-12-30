import { app } from "./src/app.js";
import { connectDatabase } from "./src/config/database.js";
import { env } from "./src/config/env.js";

async function startServer() {
  await connectDatabase();
  app.listen(env.PORT, () => {
    console.log(`IncidentPulse API listening on port ${env.PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Failed to start server:", error.message);
  process.exitCode = 1;
});
