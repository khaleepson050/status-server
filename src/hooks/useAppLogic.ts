"use client"

import { Share } from '@capacitor/share';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Capacitor } from '@capacitor/core';
import { useAppContext } from '@/context/AppContext';
import { useToast } from '@/hooks/use-toast';
import { FirebaseAnalytics } from '@capacitor-firebase/analytics';

export function useAppLogic() {
  const { saveToVault, removeFromVault } = useAppContext();
  const { toast } = useToast();

  const VAULT_DIR = 'StatusServer_Vault';

  const handleSave = async (item: any) => {
    if (!Capacitor.isNativePlatform()) {
      toast({ title: "Simulation", description: "Save protocol triggered in browser mode." });
      return;
    }

    try {
      await Filesystem.mkdir({ path: VAULT_DIR, directory: Directory.Documents, recursive: true }).catch(() => {});
      
      await Filesystem.copy({
        from: item.nativePath,
        to: `${VAULT_DIR}/${item.id}`,
        directory: Directory.External,
        toDirectory: Directory.Documents
      });

      const result = await Filesystem.getUri({ path: `${VAULT_DIR}/${item.id}`, directory: Directory.Documents });
      const savedUrl = Capacitor.convertFileSrc(result.uri);

      saveToVault({ ...item, imageUrl: savedUrl });
      
      await FirebaseAnalytics.logEvent({ name: 'status_saved', params: { type: item.type } });
      
      toast({ title: "Preserved", description: "Successfully added to your neural archive." });
    } catch (e) {
      toast({ variant: "destructive", title: "Protocol Error", description: "Failed to archive media." });
    }
  };

  const handleShare = async (url: string) => {
    try {
      await Share.share({ url });
      await FirebaseAnalytics.logEvent({ name: 'status_shared' });
    } catch (e) {
      toast({ title: "Share Error", description: "Sharing service is currently offline." });
    }
  };

  const handleDelete = (id: string) => {
    removeFromVault(id);
    toast({ title: "Purged", description: "Item removed from the local vault." });
  };

  return { handleSave, handleShare, handleDelete };
}
