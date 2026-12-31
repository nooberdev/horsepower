import { watch } from "node:fs"
import { buildBrowser } from "./build.ts"
import { serve } from "./serve.ts"

// Dev: genera el bundle con Bun.build (sin minificar) y sirve dist/;
// al cambiar cualquier fuente lo regenera. Sin Vite ni Node.
await buildBrowser(false)

serve()

let timer: ReturnType<typeof setTimeout> | undefined
const rebuild = () => {
  clearTimeout(timer)
  timer = setTimeout(() => {
    buildBrowser(false)
      .then(() => console.log("Recompilado (Bun.build)"))
      .catch((error) => console.error("Error de compilacion", error))
  }, 100)
}
watch("src", { recursive: true }, rebuild)
watch("index.html", rebuild)
watch("studio.html", rebuild)
