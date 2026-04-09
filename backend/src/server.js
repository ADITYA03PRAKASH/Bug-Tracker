import { createApp } from "./app.js";
import { connectDb, initDb } from "./config/db.js";
import { env } from "./config/env.js";
import { initModels } from "./models/index.js";

async function main() {
  if (env.NODE_ENV !== "production") {
    // eslint-disable-next-line no-console
    console.log(`[db] mysql://${env.DB_USER}@${env.DB_HOST}:${env.DB_PORT}/${env.DB_NAME}`);
  }
  const sequelize = initDb({
    host: env.DB_HOST,
    port: env.DB_PORT,
    database: env.DB_NAME,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
  });
  initModels();
  await connectDb(sequelize);
  await sequelize.sync();

  const app = createApp();

  app.listen(env.PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`API listening on http://localhost:${env.PORT}`);
  });
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});

