import { config } from 'dotenv';
import { DataSource } from 'typeorm';
import { join } from 'path';

// Load env file based on NODE_ENV
config({ path: `.env.local` }); // Load default env first
const env = process.env.TYPEORM_ENV || 'local';
if (env !== 'local') {
  config({ path: `.env.${env}` }); // Load specific env if different from local
}
export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.PROD_DB_HOST,
  port: Number(process.env.PROD_DB_PORT || 5432),
  username: process.env.PROD_DB_USER,
  password: process.env.PROD_DB_PASS,
  database: process.env.PROD_DB_NAME,
  synchronize: false,
  logging: true,
  ...(env !== 'local' ? { ssl: { rejectUnauthorized: false } } : {}),
  //
  entities: [join(__dirname, '/entities/*.entity.{ts,js}')],

  //
  migrations: [
    join(
      __dirname,
      env === 'production'
        ? '/migrations/Prod/*.{ts,js}'
        : '/migrations/Dev/*.{ts,js}',
    ),
  ],

  // Enable subscribers for entity events
  subscribers: [join(__dirname, '/audit/*.subscriber.{ts,js}')],
});
