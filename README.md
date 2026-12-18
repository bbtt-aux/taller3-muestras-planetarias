# Catálogo de Muestras Planetarias · Taller 3

Servidor en **NestJS** que expone una **API REST** y una **API GraphQL** para catalogar las muestras geológicas y las anomalías biológicas que encuentra una base científica de exploración planetaria. También sirve una **interfaz web** para usar las dos APIs desde el navegador.

**Materia:** Tópicos Especiales de Programación (UCAB)
**Temas:** Programación Orientada a Aspectos (AOP), GitFlow y Clean Code

**Integrantes:**
- Andrés Viera
- Naim Chelhot
- Carlos Belfort

---

## Contenido

1. [Requisitos](#requisitos)
2. [Instalación y ejecución](#instalación-y-ejecución)
3. [Modelo de datos](#modelo-de-datos)
4. [API REST](#api-rest)
5. [API GraphQL](#api-graphql)
6. [Interfaz web](#interfaz-web)
7. [Programación Orientada a Aspectos](#programación-orientada-a-aspectos-aop)
8. [Logs](#logs)
9. [Estructura del proyecto](#estructura-del-proyecto)
10. [GitFlow](#gitflow)

---

## Requisitos

- Node.js 18 o superior
- npm

## Instalación y ejecución

```bash
# 1. Instalar dependencias
npm install

# 2. Levantar el servidor en modo desarrollo (se reinicia al guardar cambios)
npm run start:dev

# Otra opción: compilar y ejecutar la versión compilada
npm run build
npm run start:prod
```

Al arrancar, la consola muestra las tres direcciones:

| Qué | URL |
|---|---|
| Interfaz web | http://localhost:3000 |
| API REST | http://localhost:3000/api/samples |
| API GraphQL (y su Playground) | http://localhost:3000/graphql |

El puerto se puede cambiar con la variable de entorno `PORT`.

> Los datos se guardan **en memoria**: el servidor arranca con 4 muestras de ejemplo y todo lo que se cree, edite o elimine se pierde al reiniciarlo.

---

## Modelo de datos

Cada muestra (`Sample`) tiene:

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | UUID | Identificador único (lo genera el servidor) |
| `title` | texto | Título (obligatorio, máx. 120 caracteres) |
| `description` | texto | Descripción (obligatoria, máx. 1000 caracteres) |
| `status` | enum | Estado actual: `QUARANTINED`, `SCANNING`, `CATALOGED`, `DECOMMISSIONED`. Si no se envía al crear, queda en `QUARANTINED` |
| `properties` | lista de enum | Propiedades detectadas: `RADIOACTIVE`, `ORGANIC`, `CRYSTALLINE`, `VOLATILE` (sin repetir; puede ir vacía) |
| `collectedAt` | fecha | Fecha de recolección, formato `AAAA-MM-DD` |
| `sector` | enum | Sector o bioma: `CRATER_NORTE` (Cráter Norte), `SUBSUELO_ALPHA` (Subsuelo Alpha), `ZONA_ABISAL` (Zona Abisal) |
| `createdAt` | fecha y hora | Cuándo se registró (lo pone el servidor) |
| `updatedAt` | fecha y hora | Última edición (lo pone el servidor) |

Las dos APIs validan los datos de entrada con `class-validator`. Si algo no es válido, la respuesta explica qué campo falló.

---

## API REST

Base: `http://localhost:3000/api`

| Método | Ruta | Qué hace | Respuesta |
|---|---|---|---|
| `GET` | `/samples` | Lista las muestras. Filtros opcionales: `?status=` y `?sector=` | `200` |
| `GET` | `/samples/:id` | Consulta una muestra | `200` o `404` |
| `POST` | `/samples` | Registra una muestra | `201` o `400` |
| `PATCH` | `/samples/:id` | Edita una muestra (solo los campos enviados) | `200`, `400` o `404` |
| `DELETE` | `/samples/:id` | Elimina una muestra y la devuelve | `200` o `404` |

### Ejemplos con curl

```bash
# Listar todas
curl http://localhost:3000/api/samples

# Listar solo las que están en escaneo en la Zona Abisal
curl "http://localhost:3000/api/samples?status=SCANNING&sector=ZONA_ABISAL"

# Consultar una muestra de ejemplo
curl http://localhost:3000/api/samples/3f6c1d2e-8a4b-4c1d-9e2f-1a2b3c4d5e01

# Crear
curl -X POST http://localhost:3000/api/samples \
  -H "Content-Type: application/json" \
  -d '{"title":"Esporas flotantes","description":"Nube de esporas en una grieta","properties":["ORGANIC","VOLATILE"],"collectedAt":"2026-12-10","sector":"SUBSUELO_ALPHA"}'

# Editar (cambiar solo el estado)
curl -X PATCH http://localhost:3000/api/samples/3f6c1d2e-8a4b-4c1d-9e2f-1a2b3c4d5e02 \
  -H "Content-Type: application/json" \
  -d '{"status":"SCANNING"}'

# Eliminar
curl -X DELETE http://localhost:3000/api/samples/3f6c1d2e-8a4b-4c1d-9e2f-1a2b3c4d5e04
```

### Formato de los errores

```json
{
  "statusCode": 400,
  "message": ["El título es obligatorio", "El sector no es válido"],
  "path": "/api/samples",
  "timestamp": "2026-12-17T23:10:00.000Z"
}
```

---

## API GraphQL

Endpoint: `http://localhost:3000/graphql`. Al abrir esa dirección en el navegador aparece el **Playground**, donde se pueden escribir y probar las operaciones.

El esquema se genera automáticamente a partir de las clases (enfoque *code-first*).

| Operación | Tipo | Qué hace |
|---|---|---|
| `samples(status, sector)` | Query | Lista las muestras (filtros opcionales) |
| `sample(id)` | Query | Consulta una muestra |
| `createSample(input)` | Mutation | Registra una muestra |
| `updateSample(id, input)` | Mutation | Edita una muestra |
| `removeSample(id)` | Mutation | Elimina una muestra y la devuelve |

### Ejemplos

```graphql
# Listar las muestras en cuarentena
query {
  samples(status: QUARANTINED) {
    id
    title
    status
    properties
    sector
    collectedAt
  }
}
```

```graphql
# Consultar una muestra
query {
  sample(id: "3f6c1d2e-8a4b-4c1d-9e2f-1a2b3c4d5e01") {
    title
    description
    status
  }
}
```

```graphql
# Crear
mutation {
  createSample(input: {
    title: "Cristal cantante"
    description: "Cristal que vibra con el viento"
    properties: [CRYSTALLINE]
    collectedAt: "2026-12-12"
    sector: CRATER_NORTE
  }) {
    id
    title
    status
  }
}
```

```graphql
# Editar
mutation {
  updateSample(
    id: "3f6c1d2e-8a4b-4c1d-9e2f-1a2b3c4d5e03"
    input: { status: CATALOGED }
  ) {
    id
    status
    updatedAt
  }
}
```

```graphql
# Eliminar
mutation {
  removeSample(id: "3f6c1d2e-8a4b-4c1d-9e2f-1a2b3c4d5e04") {
    id
    title
  }
}
```

---

## Interfaz web

En `http://localhost:3000` hay una página que permite:

- Elegir si se trabaja con la **API REST** o con la **API GraphQL** (selector arriba a la derecha).
- Ver las muestras como tarjetas y filtrarlas por estado y por sector.
- Registrar, editar y eliminar muestras.
- Ver en el panel **"Última petición enviada"** exactamente qué se mandó al servidor y qué respondió. Así se puede comparar una petición REST con una GraphQL.

Los archivos están en la carpeta `public/` y NestJS los sirve como archivos estáticos.

---

## Programación Orientada a Aspectos (AOP)

La AOP separa las tareas que se repiten en todos lados (*preocupaciones transversales*) de la lógica de negocio. Por eso `SamplesService` solo tiene las reglas del CRUD: no tiene ni una línea de logs, auditoría o manejo de errores.

En NestJS los aspectos se implementan con **interceptores**, **filtros de excepciones**, **pipes** y **decoradores**:

| Aspecto | Archivo | Dónde se aplica (*pointcut*) | Qué hace (*advice*) |
|---|---|---|---|
| Registro de peticiones | `src/common/interceptors/logging.interceptor.ts` | Global: todos los endpoints REST y todas las operaciones GraphQL | Registra cuándo empieza y termina cada operación, si falló y cuánto tardó (*around*) |
| Auditoría | `src/common/interceptors/audit.interceptor.ts` + decorador `@Audit()` | Solo los métodos marcados con `@Audit('ACCION')`: crear, editar y eliminar | Registra qué cambio se hizo, por cuál API y sobre qué muestra (*after returning*) |
| Manejo de errores | `src/common/filters/all-exceptions.filter.ts` | Global | Atrapa cualquier excepción, la registra y responde con un formato uniforme (*after throwing*) |
| Validación | `ValidationPipe` en `src/app.module.ts` | Global | Revisa los datos de entrada antes de que lleguen al método (*before*) |

Términos de AOP en este proyecto:

- **Aspecto:** la tarea transversal (logs, auditoría, errores, validación).
- **Join point:** cada ejecución de un método del controlador o del resolver.
- **Pointcut:** el lugar donde se aplica el aspecto. Puede ser global (registrado con `APP_INTERCEPTOR`, `APP_FILTER` y `APP_PIPE`) o un decorador (`@Audit`).
- **Advice:** el código que corre antes, después o alrededor del método (el método `intercept` o `catch`).

Ejemplo de cómo se aplica la auditoría a un método sin tocar su lógica:

```ts
@Post()
@Audit('CREAR_MUESTRA')
create(@Body() input: CreateSampleInput): Sample {
  return this.samplesService.create(input);
}
```

Como los aspectos detectan si la petición vino por REST o por GraphQL (`src/common/utils/execution-context.util.ts`), el mismo código sirve para las dos APIs.

---

## Logs

El servidor usa un logger propio (`src/common/logger/app-logger.ts`) que extiende el `ConsoleLogger` de NestJS:

- Muestra cada mensaje en la consola con fecha, nivel y contexto.
- Guarda una copia en el archivo `logs/app.log` (la carpeta `logs/` está en `.gitignore`).

| Nivel | Cuándo se usa |
|---|---|
| `LOG` | Arranque del servidor, inicio y fin de cada operación, auditoría |
| `WARN` | Errores del cliente (4xx): datos inválidos, muestra no encontrada |
| `ERROR` | Errores del servidor (5xx), con la traza |

Cada contexto indica qué parte del sistema escribió el mensaje: `Peticiones`, `Auditoria`, `Errores` o `Bootstrap`.

Ejemplo de lo que aparece al crear una muestra por GraphQL:

```text
2026-12-17T23:05:12.401Z [LOG] [Peticiones] [GraphQL] Inicia Mutation.createSample
2026-12-17T23:05:12.405Z [LOG] [Auditoria] CREAR_MUESTRA por GraphQL -> muestra 8b1f...
2026-12-17T23:05:12.406Z [LOG] [Peticiones] [GraphQL] Termina Mutation.createSample en 5 ms
```

---

## Estructura del proyecto

```text
public/                      Interfaz web (HTML, CSS y JS)
src/
├── main.ts                  Arranque: prefijo /api, archivos estáticos, logger
├── app.module.ts            Módulo raíz: GraphQL y aspectos globales
├── common/                  Aspectos (AOP) y utilidades compartidas
│   ├── decorators/          @Audit()
│   ├── filters/             Manejo global de errores
│   ├── interceptors/        Logs de peticiones y auditoría
│   ├── logger/              Logger a consola y archivo
│   └── utils/               Descripción de la petición (REST o GraphQL)
└── samples/                 Módulo de muestras
    ├── data/                Muestras de ejemplo
    ├── dto/                 Datos de entrada con validaciones
    ├── enums/               Estado, propiedades y sector
    ├── models/              Modelo Sample
    ├── samples.controller.ts  API REST
    ├── samples.resolver.ts    API GraphQL
    ├── samples.service.ts     Lógica de negocio (CRUD)
    └── samples.repository.ts  Almacenamiento en memoria
```

Decisiones de Clean Code:

- **Una responsabilidad por clase:** el controlador y el resolver solo traducen la petición, el servicio tiene las reglas y el repositorio guarda los datos.
- **Sin código repetido:** REST y GraphQL comparten el servicio, los DTO y el modelo.
- **Nombres descriptivos** y funciones cortas.
- **Documentación JSDoc** en clases, métodos y funciones.

---

## GitFlow

El repositorio sigue GitFlow:

| Rama | Para qué |
|---|---|
| `main` | Código entregado (versiones estables, con etiqueta `v1.0.0`) |
| `develop` | Integración de las funcionalidades terminadas |
| `feature/*` | Una rama por funcionalidad, que sale de `develop` y vuelve a `develop` |
| `release/*` | Preparación de una versión, que se une a `main` y a `develop` |

Ramas de funcionalidad usadas:

- `feature/configuracion-inicial`: proyecto NestJS base.
- `feature/modelo-muestras`: enums, modelo, DTO, repositorio y servicio.
- `feature/aop-logs`: logger, interceptores, decorador `@Audit` y filtro de errores.
- `feature/api-rest-graphql`: controlador REST, resolver GraphQL y arranque del servidor.
- `feature/interfaz-web`: página web en `public/`.
- `release/1.0.0`: versión entregada, con este README y el CHANGELOG.
