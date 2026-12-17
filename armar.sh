#!/bin/sh
# Une los tres archivos de src/ en app.js, que es el que cargan index.html y equipo.html.
# Úsenlo después de cambiar algo en src/.
cd "$(dirname "$0")" && cat src/a_base.js src/b_grupos.js src/c_panel.js > app.js && echo "app.js listo"
