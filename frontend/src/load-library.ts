// Fork: the built-in furniture library (fork-library.ts) is a bundle of its own, fetched once in the background –
// the main bundle and the editor share it instead of carrying it each.

import type { FurniturePack } from "./packs.ts";

/** Content hash of the library bundle, set by the build (see build.mjs). */
declare const __FP3D_LIBRARY_HASH__: string;

let loading: Promise<FurniturePack> | undefined;

export function loadLibrary(): Promise<FurniturePack> {
  const url = new URL(`./neonplan3d-library.js?v=${__FP3D_LIBRARY_HASH__}`, new URL(import.meta.url)).href;
  loading ??= (import(/* @vite-ignore */ url) as Promise<{ FORK_LIBRARY: FurniturePack }>).then(
    (m) => m.FORK_LIBRARY,
    (err) => {
      loading = undefined;
      throw err;
    },
  );
  return loading;
}
