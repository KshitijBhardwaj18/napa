'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@repo/ui/components/form';
import { Input } from '@repo/ui/components/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@repo/ui/components/select';
import { Button } from '@repo/ui/components/button';
import { CreateResourceInput, ResourceType } from '@repo/shared-types/types';
import { CreateResourceSchema } from '@repo/shared-types/schemas';
import LoadingButton from '@/components/general/LoadingButton';
import { useCreateResource, useUpdateResource } from '@/queries';
import { RESOURCE_CATEGORIES } from '@repo/shared-types/constants';
import RequiredStar from '../general/RequiredStar';
import { toast } from 'sonner';
import Image from 'next/image';

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

interface CreateUpdateResourceDialogProps {
  isOpen: boolean;
  onClose: () => void;
  resource?: ResourceType | null;
}

const getDefaultValues = (resource?: ResourceType | null): CreateResourceInput => ({
  title: resource?.title ?? '',
  description: resource?.description ?? undefined,
  category: resource?.category ?? '',
  url: resource?.url ?? '',
  timeToRead: resource?.timeToRead ?? 0,
});

export default function CreateUpdateResourceDialog({ isOpen, onClose, resource }: CreateUpdateResourceDialogProps) {
  const { mutate: createResource, isPending: isCreating } = useCreateResource();
  const { mutate: updateResource, isPending: isUpdating } = useUpdateResource();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const form = useForm<CreateResourceInput>({
    resolver: zodResolver(CreateResourceSchema),
    defaultValues: getDefaultValues(resource),
  });

  const isLoading = isCreating || isUpdating;

  const handleFileChange = useCallback((file: File | null) => {
    if (!file) {
      setSelectedFile(null);
      return;
    }

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      toast.error(`Invalid file type. Allowed: ${ALLOWED_IMAGE_TYPES.join(', ')}`);
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      toast.error('Image is too large. Max size is 5MB.');
      return;
    }

    setSelectedFile(file);
  }, []);

  const handleSubmit = useCallback(
    (data: CreateResourceInput) => {
      const formData = new FormData();
      formData.append('title', data.title);
      formData.append('category', data.category);
      formData.append('url', data.url);
      formData.append('timeToRead', String(data.timeToRead));

      if (data.description) {
        formData.append('description', data.description);
      }

      if (selectedFile) {
        formData.append('image', selectedFile);
      }

      if (resource) {
        updateResource(
          { resourceId: resource.id, data: formData },
          {
            onSuccess: () => {
              setSelectedFile(null);
              onClose();
            },
          },
        );
      } else {
        createResource(formData, {
          onSuccess: () => {
            setSelectedFile(null);
            onClose();
          },
        });
      }
    },
    [resource, createResource, updateResource, selectedFile, onClose],
  );

  useEffect(() => {
    if (isOpen) {
      form.reset(getDefaultValues(resource));
      setSelectedFile(null);
    }
  }, [isOpen, resource, form]);

  const title = resource ? 'Update Resource' : 'Add Resource';
  const description = resource ? 'Update an existing resource' : 'Add a new resource by filling the details below';
  const imageUrl = selectedFile ? URL.createObjectURL(selectedFile) : resource?.imageUrl;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className='max-w-xl'>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className='space-y-4'>
            <FormField
              control={form.control}
              name='title'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Title <RequiredStar />
                  </FormLabel>
                  <FormControl>
                    <Input className='text-foreground' {...field} placeholder='Enter title' />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='description'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Input className='text-foreground' {...field} placeholder='Enter description' />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='category'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Category <RequiredStar />
                  </FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className='w-full'>
                        <SelectValue placeholder='Select category' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {RESOURCE_CATEGORIES.map((cat) => (
                        <SelectItem key={cat.value} value={cat.value}>
                          {cat.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='url'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    URL <RequiredStar />
                  </FormLabel>
                  <FormControl>
                    <Input {...field} placeholder='https://...' type='url' />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormItem>
              <FormLabel>Image</FormLabel>
              <FormControl>
                <Input
                  type='file'
                  accept={ALLOWED_IMAGE_TYPES.join(',')}
                  onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
                  disabled={isLoading}
                />
              </FormControl>
              <div className='text-muted-foreground text-xs'>
                JPEG, PNG, or WebP. Max {Math.floor(MAX_IMAGE_SIZE_BYTES / (1024 * 1024))}MB.
              </div>
              {imageUrl && (
                <div className='relative w-full h-40'>
                  <Image src={imageUrl} alt='Selected image' fill className='object-cover' />
                </div>
              )}
            </FormItem>
            <FormField
              control={form.control}
              name='timeToRead'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Time to read (minutes) <RequiredStar />
                  </FormLabel>
                  <FormControl>
                    <Input
                      type='number'
                      min={0}
                      {...field}
                      onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : 0)}
                      className='text-foreground'
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type='button' variant='outline' onClick={onClose}>
                Cancel
              </Button>
              <LoadingButton type='submit' isLoading={isLoading}>
                {resource ? 'Update' : 'Create'}
              </LoadingButton>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
