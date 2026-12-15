import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const connectDB = require('../backend/config/db');
const app = require('../backend/server');

let dbConnected = false;

export default async function handler(req, res) {
  if (!dbConnected) {
    dbConnected = await connectDB();
  }
  return app(req, res);
}
