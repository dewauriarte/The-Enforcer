# Backup temporal de Firestore

Esta carpeta contiene un respaldo JSON de Firestore para desarrollo/demo.

Archivo:

- `firestore-root-demo-backup.json`: documentos de colecciones raíz exportados desde el proyecto Firebase.

Contenido incluido:

- `adminActivityLog`
- `ai_metrics_monthly`
- `ai_request_logs`
- `chapters`
- `content_assignments`
- `courses`
- `drills`
- `lessons`
- `minigame_items`
- `notifications`
- `perform_tasks`
- `quizzes`
- `resources`
- `sessions`
- `settings`
- `srs_cards_global`
- `user_stats`
- `users`
- `volumes`

Este archivo no incluye subcolecciones recursivas. Los campos sensibles de configuración, como `apiKey`, fueron reemplazados por `[REDACTED_FOR_REPOSITORY]` antes de versionar el respaldo. La configuración de BD también está versionada en:

- `app/firestore.rules`
- `app/firestore.indexes.json`
- `app/storage.rules`
- `app/src/app/admin/seed/`

Antes de restaurarlo en otro proyecto Firebase, revisa si contiene usuarios o datos que deban anonimizarse.
