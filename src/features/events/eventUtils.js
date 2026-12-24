import { SOCIETIES } from "../../data/societies";

/* Several photos are stored in one column, joined with "--". */
export const photosOf = (event) => (event.image || "").split("--").filter(Boolean);

export function formatDate(value, long = false) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value || "";
  return date.toLocaleDateString("en-IN", {
    weekday: long ? "long" : undefined,
    day: "numeric",
    month: long ? "long" : "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

/* Events name their hosts in free text ("Signal processing society", "CAS x SPS"),
   so match the full name in any case, or the short form as a separate word. */
export const isHostedBy = (event, society) => {
  const hosts = event.conductedBy || "";
  return (
    hosts.toLowerCase().includes(society.name.toLowerCase()) ||
    new RegExp(`\\b${society.abbr}\\b`).test(hosts)
  );
};

export const hostSociety = (event) => SOCIETIES.find((society) => isHostedBy(event, society));

export const shorten = (text = "", words = 24) => {
  const all = text.trim().split(/\s+/);
  return all.length > words
    ? `${all
        .slice(0, words)
        .join(" ")
        .replace(/[\s.,;:–—-]+$/, "")}...`
    : text;
};
