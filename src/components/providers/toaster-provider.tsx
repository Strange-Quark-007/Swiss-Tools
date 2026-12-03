'use client';

import dynamic from 'next/dynamic';

const Toaster = dynamic(() => import('@/components/ui/sonner').then((module) => module.Toaster), { ssr: false });

export const ToasterProvider = () => {
  return <Toaster richColors position="top-center" swipeDirections={['top']} />;
};
