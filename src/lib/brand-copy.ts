import { brand } from "../content/site.ts";

// Keep the supplied documents intact while applying the approved display name.
export function brandCopy(text = "") {
  return text.replaceAll("connectingdys@gmail.com", brand.email).replace(/\bDys\b/g, "DYS").replace(/\bConnecting DYS CIC\b/g, "Connecting DYS");
}
