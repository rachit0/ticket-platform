import dotenv from "dotenv";
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || "3001", 10),
  databaseUrl: process.env.DATABASE_URL!,
  redisUrl: process.env.REDIS_URL || "redis://localhost:6379",
  apiKey: process.env.API_KEY || "default-api-key",
  nodeEnv: process.env.NODE_ENV || "development",
  pricing: {
    weightTime: parseFloat(process.env.PRICING_WEIGHT_TIME || "0.4"),
    weightDemand: parseFloat(process.env.PRICING_WEIGHT_DEMAND || "0.3"),
    weightInventory: parseFloat(process.env.PRICING_WEIGHT_INVENTORY || "0.3"),
  },
};
