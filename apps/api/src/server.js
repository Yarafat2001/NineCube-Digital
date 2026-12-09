import { buildApp } from "./app.js";

const PORT = Number(process.env.APP_PORT || (process.env.PORT && process.env.PORT !== "8080" ? process.env.PORT : 3000));
const HOST = process.env.HOST || "0.0.0.0";

async function start() {
  const { app } = await buildApp({ logger: true });
  await app.listen({ port: PORT, host: HOST });
  console.log(`NineCube.Hub running at http://localhost:${PORT}`);
}

start().catch((error) => {
  console.error("NineCube.Hub failed to start:", error);
  process.exit(1);
});
