# Cambios

## [1.0.0]

- API REST con CRUD de muestras en `/api/samples` (filtros por estado y sector).
- API GraphQL con queries `samples`, `sample` y mutaciones `createSample`, `updateSample`, `removeSample`.
- Validación de datos de entrada en ambas APIs.
- Aspectos (AOP): registro de peticiones, auditoría con `@Audit` y manejo global de errores.
- Logs en consola y en `logs/app.log`.
- Interfaz web para usar las dos APIs.
- Documentación en el README.
