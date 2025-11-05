// server/dev.ts
import { createServer } from ".";

const PORT = process.env.VITE_DEV_SERVER_PORT || 8080;

createServer().listen(PORT, () => {
  console.log(`[SERVER] API Server listening on port ${PORT}`);
});
