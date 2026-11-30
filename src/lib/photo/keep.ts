/**
 * Android: copy the camera's photo file to our cache, so the camera screen can
 * close at once and the photo is shrunk in the background. (Shrinking after the
 * camera closed used to fail: the camera's own file can be gone by then.)
 */
import * as FileSystem from 'expo-file-system/legacy';

let n = 0;

export async function keepPhoto(uri: string): Promise<string> {
  const to = `${FileSystem.cacheDirectory}shot-${Date.now()}-${++n}.jpg`;
  await FileSystem.copyAsync({ from: uri, to });
  return to;
}

export function dropPhoto(uri: string): void {
  void FileSystem.deleteAsync(uri, { idempotent: true }).catch(() => undefined);
}
