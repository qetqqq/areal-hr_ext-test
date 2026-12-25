import { Module } from '@nestjs/common';
import { Pool } from 'pg';
import { DirectoryController } from './directory.controller';

@Module({
  controllers: [DirectoryController],
  providers: [{
    provide: 'PG_POOL',
    useFactory: () => process.env.DATABASE_URL
      ? new Pool({
        connectionString: process.env.DATABASE_URL,
        max: 1,
        ssl: { rejectUnauthorized: false },
      })
      : new Pool({
        host: process.env.DB_HOST ?? 'db',
        port: Number(process.env.DB_PORT ?? 5432),
        database: process.env.DB_NAME ?? 'hr_ext',
        user: process.env.DB_USER ?? 'hr_ext',
        password: process.env.DB_PASSWORD ?? 'hr_ext_dev',
      }),
  }],
})
export class AppModule {}
