import 'reflect-metadata';
import express, { type Request, type Response } from 'express';
import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import { AppModule } from './module';

let serverPromise: Promise<express.Express> | undefined;

async function createServer(): Promise<express.Express> {
  const server = express();
  const app = await NestFactory.create(AppModule, new ExpressAdapter(server));
  app.enableCors({ origin: process.env.APP_ORIGIN ?? true });
  app.setGlobalPrefix('api');
  await app.init();
  return server;
}

export async function handleRequest(request: Request, response: Response): Promise<void> {
  serverPromise ??= createServer();
  const server = await serverPromise;
  const incomingUrl = new URL(request.url ?? '/', 'http://localhost');
  const route = incomingUrl.searchParams.get('__path');
  if (route?.startsWith('/api/')) {
    incomingUrl.searchParams.delete('__path');
    request.url = `${route}${incomingUrl.search ? `?${incomingUrl.searchParams}` : ''}`;
  }
  server(request, response);
}
