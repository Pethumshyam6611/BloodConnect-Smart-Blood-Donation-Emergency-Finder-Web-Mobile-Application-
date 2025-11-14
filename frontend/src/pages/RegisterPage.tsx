import React from 'react';
import { Card } from '@/components/ui/Card';

const RegisterPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-red-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-6">Register</h1>
        <p className="text-center text-neutral-600">Registration form will be here</p>
      </Card>
    </div>
  );
};

export default RegisterPage;
