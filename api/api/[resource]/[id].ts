import type { Request, Response } from 'express';
import { handleRequest } from '../../src/serverless';

export default async function handler(request: Request, response: Response): Promise<void> {
  await handleRequest(request, response);
}
