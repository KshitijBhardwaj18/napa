import React from 'react';
import { Input } from '@repo/ui/components/input';
import { Search } from 'lucide-react';

interface SearchBoxProps {
  value: string;
  onChange: (value: string) => void;
}

const SearchBox = ({ value, onChange }: SearchBoxProps) => {
  return (
    <div className='relative'>
      <Input
        type='text'
        placeholder='Search for guides, tips and articles...'
        className='w-full pl-9 h-12'
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <Search className='size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground' />
    </div>
  );
};

export default SearchBox;
