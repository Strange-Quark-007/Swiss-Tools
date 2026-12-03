import { cn } from 'cn';

interface Props extends React.ComponentProps<'div'> {
  children: React.ReactNode;
  direction: 'row' | 'col';
  className?: string;
  id?: string;
}

export const FlexContainer = ({ id = 'flex-container', children, direction, className, ...props }: Props) => {
  return (
    <div id={id} className={cn(`flex flex-${direction} gap-4 min-h-0`, className)} {...props}>
      {children}
    </div>
  );
};
