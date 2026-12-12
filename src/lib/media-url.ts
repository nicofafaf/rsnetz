export function mediaSrc(filename: string): string {
  return "/media/" + filename.split("/").map(encodeURIComponent).join("/");
}
