# WMM Rescate — Insumos Médicos Venezuela

Logística directa de emergencia para Venezuela. App móvil-first que conecta tres roles
para entregar insumos médicos y de rescate en tiempo real:

- **Receptor** — crea un SOS (insumos, centro, contacto) y le hace seguimiento.
- **Ángel** — toma misiones abiertas, cotiza, recibe fondos (Zelle), compra y entrega con GPS + auditoría de fotos.
- **Administrador** — verifica los SOS, despacha fondos por Zelle y audita el cierre.

## Stack

- **Next.js 15** (App Router) + **React 19** + **TypeScript** (strict)
- **Tailwind CSS v3** + `tailwindcss-animate` + **lucide-react**
- **Supabase** (Postgres + RLS + Realtime) como capa de datos
- **Vercel** para hosting

> El proyecto corre en **modo demo en memoria** cuando las variables de entorno de
> Supabase no están presentes, y cambia automáticamente a persistencia real cuando sí lo están.

## Variables de entorno

Copia `.env.example` a `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=        # opcional, solo para rutas de servidor
```

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # build de producción
```

## Base de datos

El esquema vive en `supabase/migrations/`. Para aplicarlo a un proyecto Supabase:

```bash
supabase login
supabase link --project-ref <REF>
supabase db push
```

## Estructura

```
app/                 # App Router (layout, page, globals)
components/
  ui/                # Toast, Tooltip, WaButton
  views/             # RoleSelector, ReceptorView, AngelView, AdminView
hooks/useMissions.ts # capa de datos: Supabase realtime + fallback en memoria
lib/                 # tipos, constantes/seed, utils, clientes Supabase
supabase/migrations/ # esquema (tabla missions + RLS + realtime + seed)
```

## Seguridad

La app aún no tiene capa de autenticación (los roles se eligen en el cliente para
la respuesta de emergencia), por lo que las políticas RLS actuales permiten lectura/
inserción/actualización con la clave anónima. **Antes de producción real**: añadir
Supabase Auth y políticas por rol. Ver `wmm-agents/standards/SECURITY.md`.
