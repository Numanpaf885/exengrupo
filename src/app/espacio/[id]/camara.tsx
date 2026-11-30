import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { useAuth } from '@/features/auth/AuthContext';
import { type CapturedPhoto, PhotoCapture } from '@/features/camera/PhotoCapture';
import { startUpload } from '@/features/spaces/uploads';
import { compressPhoto } from '@/lib/photo/compress';
import { dropPhoto, keepPhoto } from '@/lib/photo/keep';

/**
 * Full-screen camera inside a space. After the shutter, the photo file is
 * copied (milliseconds) and the camera closes at once; shrinking it (long edge
 * ≤ 2000 px, JPEG, < 3 MB) and the upload continue in the background, and the
 * feed shows "Preparando…" then "Enviando y analizando…".
 */
export default function Camara() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const spaceId = String(id);
  const { token } = useAuth();
  const router = useRouter();
  const working = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const back = () => (router.canGoBack() ? router.back() : router.replace(`/espacio/${spaceId}`));

  const onPhoto = async (photo: CapturedPhoto) => {
    if (!token || working.current) return;
    working.current = true;
    setBusy(true);
    setError(null);
    let kept: string;
    try {
      kept = await keepPhoto(photo.uri);
    } catch (e) {
      // The detail helps tell what failed on a given phone.
      const detail = e instanceof Error && e.message ? ` (${e.message.slice(0, 120)})` : '';
      setError(`No se pudo preparar la foto. Prueba de nuevo.${detail}`);
      working.current = false;
      setBusy(false);
      return;
    }
    startUpload(
      spaceId,
      async () => {
        try {
          return await compressPhoto(kept, photo.width, photo.height);
        } finally {
          dropPhoto(kept);
        }
      },
      token,
    );
    back();
  };

  return (
    <PhotoCapture
      spaceId={spaceId}
      onPhoto={(p) => void onPhoto(p)}
      onBack={back}
      busy={busy}
      notice={busy ? 'Preparando la foto…' : error}
    />
  );
}
