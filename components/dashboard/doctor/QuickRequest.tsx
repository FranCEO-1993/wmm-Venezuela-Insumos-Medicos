"use client";
import React from 'react';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

const QuickRequest = () => {
  const router = useRouter();

  const handleQuickRequest = () => {
    router.push('/request-medicine');
  };

  return (
    <div className="p-4 bg-gray-800 rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-2">¿Necesitas medicamentos con urgencia?</h2>
      <p className="mb-4">
        Haz una solicitud rápida y nos encargaremos de encontrar un proveedor cercano para ti.
      </p>
      <Button 
        onClick={handleQuickRequest} 
        className="w-full bg-blue-500 hover:bg-blue-600 text-white"
      >
        Solicitud Rápida de Medicamentos
      </Button>
    </div>
  );
};

export default QuickRequest;
