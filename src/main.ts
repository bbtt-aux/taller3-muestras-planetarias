import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { AppModule } from './app.module';
import { AppLogger } from './common/logger/app-logger';

/** Puerto por defecto si no se define la variable de entorno `PORT`. */
const DEFAULT_PORT = 3000;

/**
 * Arranca el servidor:
 * - API REST en `/api/samples`
 * - API GraphQL en `/graphql`
 * - Interfaz web en `/`
 */
async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: new AppLogger(),
  });

  app.setGlobalPrefix('api');
  app.useStaticAssets(join(__dirname, '..', 'public'));
  app.enableCors();

  const port = Number(process.env.PORT) || DEFAULT_PORT;
  await app.listen(port);

  const logger = new Logger('Bootstrap');
  logger.log(`Interfaz web:  http://localhost:${port}`);
  logger.log(`API REST:      http://localhost:${port}/api/samples`);
  logger.log(`API GraphQL:   http://localhost:${port}/graphql`);
}

bootstrap();
