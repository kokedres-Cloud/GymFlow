# GymFlow

Aplicación de entrenamiento con backend Express/MongoDB y frontend React/Vite. El backend debe ejecutarse con Node.js 20.19+ (Vite 8).

## Desarrollo local (Windows PowerShell)

1. Configura secretos y conexión de MongoDB:

   ```powershell
   Copy-Item backend\.env.example backend\.env
   ```

   Edita `backend\.env` y define `MONGO_URI` y un `JWT_SECRET` aleatorio (32 caracteres o más). Las claves `DEEPSEEK_API_KEY`, `OPENAI_API_KEY` y `GEMINI_API_KEY` son opcionales; GymBro intenta esos proveedores en ese orden y usa una respuesta local si todos fallan.

2. Instala y ejecuta el backend:

   ```powershell
   cd backend
   npm install
   npm run dev
   ```

3. En una segunda terminal, configura e inicia Vite:

   ```powershell
   cd frontend
   Copy-Item .env.example .env
   npm install
   npm run dev
   ```

   Abre `http://localhost:5173`. La API queda en `http://localhost:5000`; `GET /api/health` informa el estado de MongoDB. Al conectar, se sincronizan 30 ejercicios base mediante upsert por nombre: los coincidentes reciben sus imágenes sin sobrescribir su contenido y los que faltan se insertan. No se eliminan registros previos ajenos al catálogo base.

Para validar el bundle de producción: `npm run build --prefix frontend`.

## API

Las rutas de datos requieren MongoDB. Los tokens se envían como `Authorization: Bearer <JWT>`.

| Método | Endpoint | Acceso | Función |
|---|---|---|---|
| GET | `/api/health` | Público | Estado del servidor, MongoDB y uptime |
| POST | `/api/auth/register` | Público, rate-limited | Registro y aceptación de privacidad |
| POST | `/api/auth/login` | Público, rate-limited | Inicio de sesión y JWT de 7 días |
| GET | `/api/auth/me` | JWT | Validación de sesión |
| GET | `/api/exercises` | Público | Catálogo; filtros `grupoMuscular`, `dificultad`, `q` |
| GET | `/api/exercises/:id` | Público | Detalle de ejercicio |
| POST, PUT, DELETE | `/api/exercises[/:id]` | Entrenador/GymEspacio verificado | Gestión de catálogo |
| GET, POST, PUT, DELETE | `/api/routines[/:id]` | JWT, propietario | CRUD de rutinas personales |
| GET, POST, DELETE | `/api/progress[/:id]` | JWT, propietario | Registro e historial de progreso |
| POST | `/api/gymbro` | Público, máximo 20 consultas/IP cada 10 minutos | Asistente IA con fallback |

El selector de registro permite solicitar perfil de entrenador o GymEspacio. Para evitar la elevación de privilegios, esas cuentas se crean inicialmente con rol `gymUser`; el perfil solicitado queda registrado en `rolSolicitado` y debe verificarse/asignarse por operación antes de habilitar edición del catálogo.

## Despliegue

- **Render (backend):** Root Directory `backend`; Build Command `npm install`; Start Command `npm start`. Define `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `FRONTEND_URL` (origen exacto de Vercel), las claves IA que vayas a utilizar (opcionales) y `PORT` si Render no lo asigna. Usa TLS y restringe el acceso de red de Atlas a los orígenes/IPs de despliegue apropiados.
- **Vercel (frontend):** Root Directory `frontend`; Build Command `npm run build`; Output Directory `dist`; define `VITE_API_URL` con la URL HTTPS pública del servicio Render, sin barra final.
- **MongoDB Atlas:** crea una base de datos y usuario de mínimo privilegio; configura su URI en `MONGO_URI`. No publiques archivos `.env`.

GymBro usa DeepSeek, OpenAI y Gemini en ese orden, y una respuesta local si no hay proveedores disponibles. El backend elimina patrones reconocibles de datos personales antes de enviar el texto y el historial al proveedor; aun así, no incluyas información personal sensible. Las consultas procesadas por proveedores externos quedan sujetas a sus políticas. Su orientación es general y no sustituye evaluación de un médico o kinesiólogo certificado.

## Medidas de seguridad incluidas

- Helmet, CORS por origen permitido, límites de tasa de 15 solicitudes de autenticación y 20 consultas GymBro por IP/10 minutos, límite de cuerpo JSON y sanitización recursiva de operadores y claves con puntos.
- Contraseñas con bcryptjs (10 salt rounds), campo excluido de consultas y JWT firmado con secreto obligatorio (sin clave de respaldo en el código).
- Autorización por propietario en rutinas/progreso; roles profesionales verificados antes de gestionar ejercicios.
- Respuestas de error sin stack en producción, secretos excluidos de Git y comprobación de salud de MongoDB.

Estas medidas técnicas no constituyen por sí solas una certificación de cumplimiento legal. Revisa y publica una política de privacidad completa antes de operar con usuarios reales.
