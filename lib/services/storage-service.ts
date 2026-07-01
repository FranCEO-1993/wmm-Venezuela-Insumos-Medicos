import imageCompression from 'browser-image-compression';

const MISSION_PROOFS_BUCKET = 'mission-proofs';

/**
 * Compresses and uploads a mission proof image to Supabase Storage.
 * @param file The image file to upload.
 * @param missionId The ID of the mission to associate the file with.
 * @param proofType 'receipt' or 'delivery'.
 * @returns The public URL of the uploaded file.
 */
export async function uploadMissionProof(
  file: File,
  missionId: string,
  proofType: 'receipt' | 'delivery'
): Promise<string> {
  const compressionOptions = {
    maxSizeMB: 1,
    maxWidthOrHeight: 1024,
    useWebWorker: true,
  };

  try {
    // Lazy import: keep the eager `supabase` client (which throws at module load
    // when env is unset) out of the import graph so the Ángel feed renders in the
    // no-env demo. The client is only needed at actual upload time.
    const { supabase } = await import('../supabase/client');
    const compressedFile = await imageCompression(file, compressionOptions);
    const fileName = `${missionId}-${proofType}-${Date.now()}.${compressedFile.name.split('.').pop()}`;
    const filePath = `${missionId}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from(MISSION_PROOFS_BUCKET)
      .upload(filePath, compressedFile);

    if (uploadError) {
      throw uploadError;
    }

    const { data } = supabase.storage
      .from(MISSION_PROOFS_BUCKET)
      .getPublicUrl(filePath);

    if (!data.publicUrl) {
      throw new Error('Could not get public URL for uploaded file.');
    }

    return data.publicUrl;

  } catch (error) {
    console.error('Error compressing or uploading image:', error);
    throw error;
  }
}
