import { Input } from '@repo/ui/components/input';
import { cn } from '@repo/ui/lib/utils';
import { LucideIcon } from 'lucide-react';

interface CustomInputProps extends React.ComponentProps<'input'> {
  icon?: LucideIcon;
  iconPosition?: 'left' | 'right';
}

const CustomInput = ({ icon: Icon, iconPosition = 'left', ...props }: CustomInputProps) => {
  const iconClassName = cn(
    'absolute top-1/2 -translate-y-1/2 text-muted-foreground',
    iconPosition === 'left' ? 'left-2' : 'right-4',
  );
  const inputClassName = cn(props.className, Icon && (iconPosition === 'left' ? 'pl-8' : 'pr-8'));

  return (
    <div className='relative'>
      <Input {...props} min={props.type === 'date' ? '1900-01-01' : props.min} className={inputClassName} />
      {Icon && <Icon size={16} className={iconClassName} />}
    </div>
  );
};

export default CustomInput;
