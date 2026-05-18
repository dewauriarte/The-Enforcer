# The Enforcer

Aplicación web Next.js para entrenamiento, currícula, drills, quizzes, gamificación y administración de contenido con Firebase/Firestore.

## Estructura

- `app/`: aplicación Next.js.
- `app/src/`: código fuente principal.
- `app/src/app/admin/seed/`: datos y pantallas de seed para Firestore.
- `app/firestore.rules`: reglas de Firestore.
- `app/firestore.indexes.json`: índices de Firestore.
- `app/storage.rules`: reglas de Firebase Storage.
- `database-backups/`: respaldo temporal de Firestore.
- `ui DISEÑO INTERFAZ OPTMIACION/`: notas de diseño e interfaz.

## Instalación rápida

```powershell
cd app
npm install
Copy-Item env-template.txt .env.local
npm run lint
npm run build
npm run dev
```

Completa `app/.env.local` con tus credenciales antes de ejecutar rutas de admin, seed o IA. Ese archivo no se versiona.

## Firebase y BD

La base de datos del proyecto es Firebase Firestore.

El repo incluye:

- Reglas: `app/firestore.rules`
- Índices: `app/firestore.indexes.json`
- Storage rules: `app/storage.rules`
- Seeds de currícula: `app/src/app/admin/seed/`
- Backup temporal JSON: `database-backups/firestore-root-demo-backup.json`

El backup contiene documentos de colecciones raíz exportados desde Firestore. Para datos anidados, usa los seeds versionados o una exportación Firestore administrada desde Google Cloud.

## Verificación

```powershell
cd app
npm run lint
npm run build
```
