# WMM Rescate — Insumos Médicos Venezuela

Logística directa de emergencia para Venezuela. App móvil-first que conecta tres
roles para entregar insumos médicos y de rescate en tiempo real.

🌐 **Producción:** https://wmm-venezuela-rescate.vercel.app
📦 **Repo:** https://github.com/FranCEO-1993/wmm-Venezuela-Insumos-Medicos

## Roles

| Rol | Hace |
|-----|------|
| **Receptor** (doctor) | Crea un SOS — elige insumos, centro, contacto y ubicación GPS — y le hace seguimiento. |
| **Ángel** | Toma misiones abiertas, ve la farmacia más cercana + cómo llegar, compra, cotiza el Zelle, entrega y sube fotos de factura + entrega. |
| **Administrador** | Verifica los SOS, despacha fondos por Zelle y audita el cierre. |

## Stack

- **Next.js 15** (App Router) · **React 19** · **TypeScript** (strict)
- **Tailwind CSS v3** · `tailwindcss-animate` · **lucide-react** — tema "clínico" claro
- **Supabase** (Postgres + RLS + Realtime + Storage) como capa de datos
- **Vercel** para hosting
- `browser-image-compression` para comprimir fotos antes de subirlas

## Funcionalidades clave

- **Tiempo real**: las misiones se sincronizan entre todos los dispositivos vía Supabase Realtime.
- **GPS + Mapas**: el receptor captura su ubicación real; el Ángel obtiene "Cómo llegar" (deep-link nativo a Google/Apple Maps/Waze) y la **farmacia más cercana** al destino.
- **Fotos de auditoría**: el Ángel sube foto de factura y de entrega (cámara del teléfono → Supabase Storage), más el costo real.
- **Selector de insumos**: catálogo de insumos por categoría (con búsqueda) para crear solicitudes en segundos.
- **Modo demo**: si faltan las variables de Supabase, la app corre en memoria con datos de ejemplo.

## Estructura

```
app/
  page.tsx            # entrada (router por rol / sesión)
  main.tsx            # shell de la app autenticada
  login/              # acceso (Phase 2 — auth, en progreso)
  admin/              # panel de verificación (Phase 2)
components/
  views/              # RoleSelector, ReceptorView, AngelView, AdminView
  ui/                 # Toast, Tooltip, WaButton, image-uploader
  dashboard/doctor/   # medicine-picker
  auth/               # new-user-form, awaiting-verification (Phase 2)
hooks/useMissions.ts  # capa de datos: Supabase realtime + fallback en memoria
lib/
  constants.ts        # CATEGORIES + seed
  categories.ts       # catálogo de insumos
  suppliers.ts        # farmacias geolocalizadas (Caracas)
  utils.ts            # distancia/ETA, deep-link de maps, farmacia más cercana
  services/           # claim de misión, subida de fotos
  actions/            # server actions (medicinas, admin)
  supabase.ts         # cliente browser (capa de datos principal)
supabase/migrations/  # esquema versionado
```

## Variables de entorno

Copia `.env.example` a `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=        # opcional, solo rutas de servidor/admin
```

Sin estas variables, la app corre en **modo demo en memoria**.

## Base de datos

Esquema versionado en `supabase/migrations/`. Para aplicarlo:

```bash
supabase login
supabase link --project-ref <REF>
supabase db push
```

Migraciones:
- `001_initial_schema.sql` — tabla `missions` + RLS + Realtime + seed. **(aplicada)**
- `0005_create_profiles_table.sql` — perfiles + auth (Phase 2). *(pendiente)*
- `0006_add_highlighted_angel.sql`, `0007_add_mission_priority.sql` — columnas extra de misión. *(pendiente)*
- `0008_proofs_and_storage.sql` — columnas `receipt_url`/`delivery_photo_url` + bucket `mission-proofs`. *(pendiente — requerida para subir fotos)*

## Desarrollo

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # build de producción
npm run typecheck  # tsc --noEmit
```

## Despliegue

```bash
npm run build
npx vercel --prod
```

## Seguridad / Estado

La fase actual de identidad (login por teléfono + verificación de admin) está **en
progreso** (ver `COORDINATION.md`). Hasta que esté completa y la migración de
`profiles` esté aplicada, **producción corre la versión de acceso abierto**.

## Trabajo multi-agente

Este repo lo construyen dos agentes en paralelo. Las reglas de coordinación
(arquitectura, esquema, propiedad de carpetas, numeración de migraciones) están
en **[`COORDINATION.md`](./COORDINATION.md)** — léelo antes de editar.
