import { Checkbox } from '@repo/ui/components/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog';
import { Label } from '@repo/ui/components/label';
import { products } from './ConnectPlaid';
import React from 'react';
import { Button } from '@repo/ui/components/button';
import { Separator } from '@repo/ui/components/separator';

interface ProductsSelectionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  selectedProducts: { label: string; value: string }[];
  setSelectedProducts: (products: { label: string; value: string }[]) => void;
  onDone: () => void;
}

const ProductsSelectionDialog = ({
  isOpen,
  onClose,
  selectedProducts,
  setSelectedProducts,
  onDone,
}: ProductsSelectionDialogProps) => {
  const toggleProduct = (product: { label: string; value: string }) => {
    if (selectedProducts.some((p) => p.value === product.value)) {
      setSelectedProducts(selectedProducts.filter((p) => p.value !== product.value));
    } else {
      setSelectedProducts([...selectedProducts, product]);
    }
  };
  const handleDone = () => {
    onDone();
    onClose();
  };

  const isDisabled = selectedProducts.length === 0;
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='max-w-2xl'>
        <DialogHeader>
          <DialogTitle>Select Account Types</DialogTitle>
          <DialogDescription>Choose which account type/s you want to connect from Plaid</DialogDescription>
          <Separator />
        </DialogHeader>
        <div className='flex flex-col gap-4'>
          {products.map((product, index) => (
            <div key={index} className='flex items-center gap-2 p-4 bg-secondary/5 rounded-md'>
              <Checkbox
                id={product.id}
                checked={selectedProducts.some((p) => p.value === product.value)}
                onCheckedChange={() => toggleProduct(product)}
              />
              <Label htmlFor={product.id} className='text-primary w-full cursor-pointer'>
                {product.label}
              </Label>
            </div>
          ))}
        </div>
        <DialogFooter>
          <div className='flex items-center justify-between gap-2 w-full'>
            <Button className='min-w-52' variant='outline' onClick={onClose}>
              Cancel
            </Button>
            <Button className='min-w-52' onClick={handleDone} disabled={isDisabled}>
              Continue
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ProductsSelectionDialog;
