import React, { useState } from 'react';
import { Image, Plus, Trash2, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger
} from '@/components/ui/alert-dialog';
import { useGetBanners, useManageBanners, useDeleteBanner } from '../../hooks/useQueries';
import { ExternalBlob } from '../../backend';
import { generateId } from '../../lib/utils';
import { toast } from 'sonner';

export default function BannerManagement() {
  const { data: banners, isLoading } = useGetBanners();
  const manageBanners = useManageBanners();
  const deleteBanner = useDeleteBanner();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setImageFile(file);
  };

  const handleAddBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageFile) {
      toast.error('Please select an image');
      return;
    }

    setIsUploading(true);
    try {
      const bytes = new Uint8Array(await imageFile.arrayBuffer());
      const blob = ExternalBlob.fromBytes(bytes).withUploadProgress((pct) => {
        setUploadProgress(pct);
      });

      await manageBanners.mutateAsync({
        id: generateId(),
        link: linkUrl,
        image: blob,
      });

      setDialogOpen(false);
      setImageFile(null);
      setLinkUrl('');
      setUploadProgress(0);
    } catch (err) {
      toast.error('Failed to upload banner');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl text-foreground">Banner Management</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage promotional banners shown on the home page</p>
        </div>
        <Button onClick={() => setDialogOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Banner
        </Button>
      </div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 gap-4">
          {Array.from({ length: 2 }).map((_, i) => (
            <Skeleton key={i} className="h-48 w-full rounded-xl" />
          ))}
        </div>
      ) : !banners || banners.length === 0 ? (
        <div className="text-center py-20 bg-card rounded-xl">
          <Image className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-semibold text-foreground mb-2">No banners yet</h3>
          <p className="text-muted-foreground text-sm mb-4">Add banners to display on the home page</p>
          <Button onClick={() => setDialogOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Banner
          </Button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {banners.map((banner) => (
            <div key={banner.id} className="bg-card rounded-xl shadow-card overflow-hidden">
              <div className="relative aspect-[16/5]">
                <img
                  src={banner.image.getDirectURL()}
                  alt="Banner"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/assets/generated/hero-banner.dim_1400x500.png';
                  }}
                />
              </div>
              <div className="p-4 flex items-center justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-muted-foreground">Link URL</p>
                  <p className="text-sm font-medium truncate">{banner.link || '(no link)'}</p>
                </div>
                <div className="flex items-center gap-2">
                  {banner.link && (
                    <a href={banner.link} target="_blank" rel="noopener noreferrer">
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </a>
                  )}
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-destructive hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Banner</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete this banner? It will be removed from the home page.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => deleteBanner.mutate(banner.id)}
                          className="bg-destructive text-destructive-foreground"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Banner Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Banner</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddBanner} className="space-y-4">
            <div className="space-y-2">
              <Label>Banner Image *</Label>
              <Input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                required
              />
              {imageFile && (
                <p className="text-xs text-muted-foreground">Selected: {imageFile.name}</p>
              )}
              {isUploading && uploadProgress > 0 && (
                <div className="w-full bg-secondary rounded-full h-1.5">
                  <div
                    className="bg-primary h-1.5 rounded-full transition-all"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              )}
            </div>
            <div className="space-y-2">
              <Label>Link URL (optional)</Label>
              <Input
                type="url"
                placeholder="https://example.com"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isUploading || manageBanners.isPending || !imageFile}>
                {isUploading ? `Uploading ${uploadProgress}%...` : 'Add Banner'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
