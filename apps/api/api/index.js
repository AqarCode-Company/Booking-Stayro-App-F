// Vercel serverless entry: the Express app is already a (req, res) handler, so
// the function just hands Vercel the app built by `pnpm --filter @stayro/api build`.
// vercel.json rewrites every path to this function, which is what keeps Express'
// own routing in charge of /api/*.
import { createApp } from "../dist/app.js";

export default createApp();
