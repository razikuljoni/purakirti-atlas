import statsJson from "../../data/stats.json";

/** Dataset statistics only — safe to import from client components
 *  (unlike data.ts, which pulls in the full 555-site registry). */
export const stats = statsJson;
