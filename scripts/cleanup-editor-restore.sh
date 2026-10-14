#!/bin/bash
# Limpieza anti-restauración: elimina archivos del editor/panel que el snapshot
# base del sandbox puede restaurar al reiniciarse. Re-ejecutar si reaparecen.
set -e
cd /home/z/my-project

echo "→ Eliminando editor y panel de administración (restaurados por snapshot)…"
rm -rf src/app/editor src/components/editor src/components/admin
rm -f  src/components/content-provider.tsx src/components/animation-applier.tsx
rm -f  src/components/site/editable.tsx src/components/site/admin-dialog.tsx
# Componentes muertos de la era single-page (el sitio usa home/ y quoter-pro):
rm -f  src/components/site/contact.tsx src/components/site/gallery.tsx \
       src/components/site/hero.tsx src/components/site/quoter.tsx \
       src/components/site/services.tsx
rm -rf src/app/api/admin src/app/api/ai src/app/api/animations src/app/api/content \
       src/app/api/services src/app/api/gallery/\[id\] src/app/api/leads/\[id\] public/uploads
rm -f  src/lib/anim-presets.ts src/lib/anim-targets.ts src/lib/anim-ai.ts \
       src/lib/content-utils.ts src/lib/design-options.ts src/lib/admin-auth.ts

echo "→ Verificación:"
echo "  - Rastros de editor: $(rg -l 'content-provider|useSite|site/editable|animation-applier|anim-presets|anim-targets' src/ 2>/dev/null | wc -l) archivos (debe ser 0)"
echo "  - Rastros de admin:  $(rg -l 'admin-dialog|/api/admin|ADMIN_PASSWORD|components/admin' src/ 2>/dev/null | wc -l) archivos (debe ser 0)"
echo "  - APIs restantes: $(ls src/app/api/ | tr '\n' ' ')"
echo "✓ Limpieza completada"
