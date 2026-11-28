import * as DocumentPicker from 'expo-document-picker';

export async function pickWorkoutBackup(): Promise<{ name: string; contents: string } | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: 'application/json',
    copyToCacheDirectory: true,
  });
  if (result.canceled) return null;

  const asset = result.assets[0];
  const contents = asset.file
    ? await asset.file.text()
    : await readBackupUri(asset.uri);
  return { name: asset.name, contents };
}

export async function exportWorkoutBackup(contents: string) {
  const blob = new Blob([contents], { type: 'application/json' });
  const uri = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = uri;
  link.download = `gym-track-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(uri), 1000);
}

async function readBackupUri(uri: string) {
  const response = await fetch(uri);
  if (!response.ok) {
    throw new Error('Could not read the selected backup file.');
  }
  return response.text();
}
