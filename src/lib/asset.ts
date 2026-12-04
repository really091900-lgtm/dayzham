/** Путь к файлу из /public с учётом подпапки сайта (GitHub Pages) */
export const asset = (p: string) => `${process.env.NEXT_PUBLIC_BASE_PATH || ""}${p}`;
