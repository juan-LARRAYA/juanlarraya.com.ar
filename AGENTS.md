# AGENTS.md

Instrucciones operativas para agentes que trabajen en este repositorio (`juan-LARRAYA/juanlarraya.com.ar`).

## Estructura del repo

- App Next.js (App Router, React 19, TypeScript): `portfolio/`
- Dominio productivo (Vercel): `https://juanlarraya.com.ar`
- Prioridades de posicionamiento: respetar `claude.md` (soporte MCP, SEO + AGEO, posicionar el sitio antes que LinkedIn en Google).

## Regla obligatoria: link live de preview en Vercel (no `localhost`)

Siempre que hagas cambios en la web o en alguna herramienta (`/tools/pid`, etc.), tenés que dejar un **link live en Vercel** para que Juan pueda probarlo directo desde el navegador:

1. **Nunca entregues `localhost` como link de prueba.**
2. **Apuntá a la ruta exacta que cambiaste** (por ejemplo, `https://<preview-url>/tools/pid`), no solo a la home.
3. **Usá una URL de Preview Deployment con hash largo (no producción):**
   - Desplegá como preview (nunca `--prod` sin pedido explícito) para obtener una URL única con hash largo en Vercel, o pusheá una rama `preview/<slug>-<hash-largo>` (con 16–32 caracteres hex aleatorios, p. ej. `openssl rand -hex 12`) conectada a Vercel.
   - Los Preview Deployments en `*.vercel.app` llevan `X-Robots-Tag: noindex` por defecto para no ensuciar el SEO de `juanlarraya.com.ar`.
4. **Sin bloqueo de login de Vercel (problema conocido con `juanlarraya00@gmail.com`):**
   - Si Vercel Deployment Protection (Vercel Authentication) está activo para previews, la cuenta `juanlarraya00@gmail.com` puede quedar bloqueada al intentar abrir el deploy.
   - Antes de entregar el link, asegurate de que abra **sin pedir login de Vercel**:
     - Opciones recomendadas: generar un **Shareable Link** en Vercel (acotado a ese deploy y revocable), darle acceso a `juanlarraya00@gmail.com` en el proyecto/team de Vercel, o tener **Vercel Authentication** desactivado (solo si el preview es 100% público).
     - **Nunca** incrustes `VERCEL_AUTOMATION_BYPASS_SECRET` en URLs entregadas ni en argumentos de CLI (es un secreto a nivel proyecto y queda expuesto en chats, PRs, historial o `ps`).
   - Verificá el acceso antes de responder (el estado final debe ser `200`, no `401` ni redirección a `vercel.com/login`):
     - Para un link público o **Shareable Link** (con cookie jar temporal `0600` y borrado automático):
       `cj=$(mktemp); trap 'rm -f "$cj"' EXIT; curl -sIL -c "$cj" -b "$cj" "<url>"`
     - Para verificación automatizada con `VERCEL_AUTOMATION_BYPASS_SECRET`, pasalo solo por header vía stdin (`curl -K -`), nunca en la URL ni como argumento:
       `printf 'header = "x-vercel-protection-bypass: %s"\n' "$VERCEL_AUTOMATION_BYPASS_SECRET" | curl -sI -K - "https://<preview-url>/<ruta>"`
5. **Si corrés en un entorno sin red, sin `vercel` CLI o sin credenciales/permiso para publicar:**
   - **Nunca inventes una URL.**
   - Informá explícitamente el bloqueo y dejá el comando exacto para desplegar el preview apenas haya red y sesión de Vercel:
     ```bash
     npx vercel deploy        # desde la raíz si el proyecto en Vercel usa Root Directory = portfolio
     # o: cd portfolio && npx vercel deploy  (si Root Directory está vacío)
     ```
     (o pushear una rama `preview/<slug>-$(openssl rand -hex 12)` para disparar el Preview Deployment automático de Vercel).

## Configuración recomendada en Vercel (una sola vez por Juan)

Para evitar que los previews bloqueen a `juanlarraya00@gmail.com`, en Vercel Dashboard → proyecto → **Settings → Deployment Protection**:

- **Con protección activa (recomendado si algún preview expone datos o endpoints privados):** mantener **Vercel Authentication** solo en previews (nunca en producción, para no bloquear visitantes ni Googlebot en `juanlarraya.com.ar`), dar acceso a `juanlarraya00@gmail.com` en el proyecto/team o generar un **Shareable Link** por deploy (revocable). Si se usa **Protection Bypass for Automation** en scripts/CI, pasar `VERCEL_AUTOMATION_BYPASS_SECRET` únicamente por header vía `curl -K -` desde variable de entorno, nunca en URLs compartidas.
- **Sin protección en previews (solo contenido público):** desactivar **Vercel Authentication**; cada preview lleva `noindex` y hash único, pero **no es privado** (las URLs pueden enumerarse por logs CT o checks de un repo público), así que no usar esta opción si el preview expone datos o endpoints privados.

## Verificación mínima antes de entregar

Desde `portfolio/`:

```bash
npx tsc --noEmit
npm run build      # requiere red por next/font/google (Geist y Geist Mono)
```

Y desde la raíz:

```bash
git diff --check
```

Nota: `portfolio/.eslintrc.json` usa formato legacy con ESLint 9 (`eslint-config-next` 16), por lo que `npx eslint` puede fallar hasta migrar a `eslint.config.*`.
