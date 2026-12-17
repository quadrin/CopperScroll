export const siloamReadings = ["outlet-siloam", "displayed-baths", "water-closet-jehu"];
export const siloamSubjects = ["tunnel-mouth", "stepped-basin", "receiver", "conduit"];
export function isSiloamReading(value) {
  return siloamReadings.some(id => id === value);
}
export function isSiloamSubject(value) {
  return siloamSubjects.some(id => id === value);
}
export const defaultSubject = {
  "outlet-siloam": "tunnel-mouth",
  "displayed-baths": "stepped-basin",
  "water-closet-jehu": "receiver"
};
export const subjectFeature = {
  "tunnel-mouth": null,
  "stepped-basin": null,
  receiver: "L102",
  conduit: "L103"
};
