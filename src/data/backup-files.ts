import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export async function pickWorkoutBackup(): Promise<{ name: string; contents: string } | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: 'application/json',
    copyToCacheDirectory: true,
  });
  if (result.canceled) return null;

  const asset = result.assets[0];
  return {
    name: asset.name,
    contents: await new File(asset.uri).text(),
  };
}

export async function exportWorkoutBackup(contents: string) {
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error('File sharing is not available on this device.');
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const file = new File(Paths.cache, `gym-track-backup-${timestamp}.json`);
  file.create({ overwrite: true });
  file.write(contents);
  await Sharing.shareAsync(file.uri, {
    dialogTitle: 'Share Gym Track backup',
    mimeType: 'application/json',
    UTI: 'public.json',
  });
}
