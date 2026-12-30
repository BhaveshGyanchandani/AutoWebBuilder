/** The same limit the server holds. Checked when a file is chosen, before any cropping shrinks it. */
export function allowPicture(file: File): boolean {
  if (file.size <= 5 * 1024 * 1024) return true;
  window.alert(`“${file.name}” is ${(file.size / 1048576).toFixed(1)} MB. Pictures must be 5 MB or smaller.`);
  return false;
}
