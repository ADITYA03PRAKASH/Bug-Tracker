import { Sequelize } from "sequelize";

let sequelize;

export function getSequelize() {
  if (!sequelize) throw new Error("Sequelize not initialized");
  return sequelize;
}

export function initDb({ host, port, database, user, password }) {
  sequelize = new Sequelize(database, user, password, {
    host,
    port,
    dialect: "mysql",
    logging: false,
    define: {
      underscored: true,
      timestamps: true,
    },
  });
  return sequelize;
}

export async function connectDb(sequelizeInstance) {
  await sequelizeInstance.authenticate();
}

