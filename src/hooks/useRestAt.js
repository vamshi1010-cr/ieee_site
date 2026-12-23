import { useEffect } from "react";
import { world } from "../world/world";

/* Parks the 3D world on one object while a page is open. */
export function useRestAt(stop) {
  useEffect(() => world.restAt(stop), [stop]);
}
