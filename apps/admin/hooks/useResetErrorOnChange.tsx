import { useEffect } from 'react';
import { UseFormReturn } from 'react-hook-form';

export const useResetErrorOnChange = (form: UseFormReturn<any>, reset?: () => void) => {
  useEffect(() => {
    if (!reset) return;

    const { unsubscribe } = form.watch((value, { name, type }) => {
      if (type === 'change') {
        reset();
      }
    });

    return unsubscribe;
  }, [form, reset]);
};
