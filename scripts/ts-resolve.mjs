// Lets plain Node run the site's own TypeScript catalogue files, which import each other without extensions.
import { registerHooks } from "node:module";
const SRC = new URL("../src/", import.meta.url);
registerHooks({
  resolve(spec, ctx, next) {
    // the site's "@/…" shortcut means src/…
    if (spec.startsWith("@/")) spec = new URL(spec.slice(2), SRC).href;
    try {
      return next(spec, ctx);
    } catch (err) {
      if ((spec.startsWith(".") || spec.startsWith("file:")) && !/\.[a-z]+$/i.test(spec)) return next(spec + ".ts", ctx);
      throw err;
    }
  },
});
