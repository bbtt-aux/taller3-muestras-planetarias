import { ExecutionContext } from '@nestjs/common';
import { GqlContextType, GqlExecutionContext } from '@nestjs/graphql';
import { Request } from 'express';
import { GraphQLResolveInfo } from 'graphql';

/** Resumen legible de la operación que se está ejecutando. */
export interface ExecutionDescription {
  /** API por la que entró la petición. */
  channel: 'REST' | 'GraphQL';
  /** Operación concreta, por ejemplo `GET /api/samples` o `Mutation.createSample`. */
  operation: string;
}

/**
 * Describe la petición actual, sin importar si llegó por REST o por GraphQL.
 *
 * Los aspectos (interceptores y filtros) la usan para que sus logs digan
 * siempre qué se estaba ejecutando.
 *
 * @param context Contexto de ejecución que entrega NestJS.
 * @returns Canal y operación de la petición.
 */
export function describeExecution(context: ExecutionContext): ExecutionDescription {
  if (context.getType<GqlContextType>() === 'graphql') {
    const info = GqlExecutionContext.create(context).getInfo<GraphQLResolveInfo>();
    return { channel: 'GraphQL', operation: `${info.parentType.name}.${info.fieldName}` };
  }

  const request = context.switchToHttp().getRequest<Request>();
  return { channel: 'REST', operation: `${request.method} ${request.originalUrl}` };
}
