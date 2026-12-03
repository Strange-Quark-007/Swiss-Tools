import { act, render, screen } from '@testing-library/react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { describe, expect, it } from 'vitest';

import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '../form';

describe('Form', () => {
  it('should render FormLabel, FormDescription, and FormMessage states', () => {
    let formRef: UseFormReturn<{ name: string }> | undefined;

    const TestForm = () => {
      const form = useForm({ defaultValues: { name: '' } });
      formRef = form;

      return (
        <Form {...form}>
          <form>
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <input {...field} />
                  </FormControl>
                  <FormDescription>Enter your name</FormDescription>
                  <FormMessage>Fallback text</FormMessage>
                </FormItem>
              )}
            />
          </form>
        </Form>
      );
    };

    render(<TestForm />);

    expect(screen.getByText('Name')).toBeDefined();
    expect(screen.getByText('Enter your name')).toBeDefined();
    expect(screen.getByText('Fallback text')).toBeDefined();

    // Error without message -> body becomes '' and FormMessage returns null
    act(() => {
      formRef?.setError('name', { type: 'manual' });
    });
    expect(screen.queryByText('Fallback text')).toBeNull();

    // Error with message -> renders error message
    act(() => {
      formRef?.setError('name', { type: 'manual', message: 'Name is required' });
    });
    expect(screen.getByText('Name is required')).toBeDefined();
  });
});
