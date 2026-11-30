/** Web: the capture is a blob: URL we own; nothing to copy. Freed once the small JPEG exists. */
export async function keepPhoto(uri: string): Promise<string> {
  return uri;
}

export function dropPhoto(uri: string): void {
  if (uri.startsWith('blob:')) URL.revokeObjectURL(uri);
}
