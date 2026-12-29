hay que optimizar el sitio para que funcione con mcp y no solo tenga SEO sino AGEO (agent engine optimization)

quiero que mi sitio apareza antes que mi linkedin en google

## Reglas del harness (ver `AGENTS.md`)

- Leer y seguir `AGENTS.md` antes de hacer cambios.
- Siempre que se modifique la web o una herramienta, dejar un **link live de Preview Deployment en Vercel** apuntando a la ruta exacta modificada (ej. `/tools/pid`) con un hash largo — nunca `localhost`.
- El link tiene que abrir **sin pedir login de Vercel** (la cuenta `juanlarraya00@gmail.com` no puede entrar si Deployment Protection bloquea previews): usar **Shareable Link** (acotado al deploy), permisos en Vercel o Vercel Authentication desactivado (solo si el preview no expone datos ni endpoints privados). Nunca incrustar `VERCEL_AUTOMATION_BYPASS_SECRET` en URLs ni argumentos de CLI.
- Si el entorno no tiene red o credenciales para desplegar, no inventar links: reportar el bloqueo y dejar el comando exacto para generar el preview.
