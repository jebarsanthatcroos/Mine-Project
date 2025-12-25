/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState } from 'react';
import FormSection from '@/components/patients/Form/PatientFormSection';
import PatientFormActions from '@/components/Patient/forms/PatientFormActions';
import { PatientFormData } from '@/types/patients';

interface PatientFormWrapperProps {
  initialData?: PatientFormData;
  onSubmit: (formData: PatientFormData) => void;
  onCancel: () => void;
  saving: boolean;
}

const PatientFormWrapper: React.FC<PatientFormWrapperProps> = ({
  initialData,
  onSubmit,
  onCancel,
  saving,
}) => {
  const [activeSection, setActiveSection] = useState('basic');
  const [formData, setFormData] = useState<PatientFormData>(
    initialData || {
      firstName: '',
      lastName: '',
      nic: '',
      email: '',
      phone: '',
      dateOfBirth: '',
      gender: 'MALE',
      address: {
        street: '',
        city: '',
        state: '',
        zipCode: '',
        country: '',
      },
      emergencyContact: {
        name: '',
        phone: '',
        relationship: '',
        email: '',
      },
      medicalHistory: '',
      allergies: [],
      medications: [],
      insurance: {
        provider: '',
        policyNumber: '',
        groupNumber: '',
        validUntil: new Date(),
      },
      bloodType: '',
      height: undefined,
      weight: undefined,
      isActive: true,
    }
  );
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const sections = [
    { id: 'basic', label: 'Basic Information', icon: '👤' },
    { id: 'address', label: 'Address', icon: '📍' },
    { id: 'emergency', label: 'Emergency Contact', icon: '🚨' },
    { id: 'medical', label: 'Medical Information', icon: '🏥' },
    { id: 'insurance', label: 'Insurance', icon: '📋' },
  ];

  const handleChange = (field: keyof PatientFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error for this field
    if (formErrors[field]) {
      setFormErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleNestedChange = (parent: string, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [parent]: {
        ...(prev[parent as keyof PatientFormData] as any),
        [field]: value,
      },
    }));
    // Clear error for this field
    const errorKey = `${parent}.${field}`;
    if (formErrors[errorKey]) {
      setFormErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[errorKey];
        return newErrors;
      });
    }
  };

  const handleArrayChange = (
    field: 'allergies' | 'medications',
    action: 'add' | 'remove' | 'update',
    index?: number,
    value?: string
  ) => {
    setFormData(prev => {
      const array = [...(prev[field] || [])];

      switch (action) {
        case 'add':
          array.push('');
          break;
        case 'remove':
          if (index !== undefined) {
            array.splice(index, 1);
          }
          break;
        case 'update':
          if (index !== undefined && value !== undefined) {
            array[index] = value;
          }
          break;
      }

      return { ...prev, [field]: array };
    });
  };

  const handleInsuranceDateChange = (value: Date) => {
    setFormData(prev => ({
      ...prev,
      insurance: {
        ...prev.insurance!,
        validUntil: value,
      },
    }));
  };

  const handleBlur = (field: string) => {
    // Optional: Add validation on blur
    validateField(field);
  };

  const validateField = (field: string) => {
    const errors: Record<string, string> = {};

    // Add your validation logic here
    switch (field) {
      case 'firstName':
        if (!formData.firstName.trim()) {
          errors.firstName = 'First name is required';
        }
        break;
      case 'lastName':
        if (!formData.lastName.trim()) {
          errors.lastName = 'Last name is required';
        }
        break;
      case 'email':
        if (!formData.email.trim()) {
          errors.email = 'Email is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
          errors.email = 'Invalid email format';
        }
        break;
      case 'nic':
        if (!formData.nic.trim()) {
          errors.nic = 'NIC is required';
        }
        break;
      case 'phone':
        if (!formData.phone.trim()) {
          errors.phone = 'Phone is required';
        }
        break;
      case 'dateOfBirth':
        if (!formData.dateOfBirth) {
          errors.dateOfBirth = 'Date of birth is required';
        }
        break;
    }

    setFormErrors(prev => ({ ...prev, ...errors }));
    return Object.keys(errors).length === 0;
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    // Basic info validation
    if (!formData.firstName.trim()) {
      errors.firstName = 'First name is required';
    }
    if (!formData.lastName.trim()) {
      errors.lastName = 'Last name is required';
    }
    if (!formData.nic.trim()) {
      errors.nic = 'NIC is required';
    }
    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Invalid email format';
    }
    if (!formData.phone.trim()) {
      errors.phone = 'Phone is required';
    }
    if (!formData.dateOfBirth) {
      errors.dateOfBirth = 'Date of birth is required';
    } else if (new Date(formData.dateOfBirth) > new Date()) {
      errors.dateOfBirth = 'Date of birth cannot be in the future';
    }
    if (!formData.gender) {
      errors.gender = 'Gender is required';
    }

    // Emergency contact validation
    if (!formData.emergencyContact.relationship?.trim()) {
      errors['emergencyContact.relationship'] =
        'Emergency contact relationship is required';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  const handleCancel = () => {
    onCancel();
  };

  const hasErrors = Object.keys(formErrors).length > 0;

  return (
    <div className='min-h-screen bg-gray-50'>
      <div className='max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
        <form onSubmit={handleSubmit}>
          <div className='bg-white rounded-lg shadow-sm'>
            {/* Section Navigation */}
            <div className='border-b border-gray-200 px-6 pt-6'>
              <nav className='flex space-x-4 overflow-x-auto'>
                {sections.map(section => {
                  const isActive = activeSection === section.id;
                  return (
                    <button
                      key={section.id}
                      type='button'
                      onClick={() => setActiveSection(section.id)}
                      className={`
                        flex items-center gap-2 px-4 py-3 border-b-2 whitespace-nowrap transition-colors
                        ${
                          isActive
                            ? 'border-blue-500 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        }
                      `}
                    >
                      <span className='text-lg'>{section.icon}</span>
                      <span className='font-medium'>{section.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Form Content */}
            <FormSection
              activeSection={activeSection}
              formData={formData}
              formErrors={formErrors}
              onChange={handleChange}
              onNestedChange={handleNestedChange}
              onArrayChange={handleArrayChange}
              onInsuranceDateChange={handleInsuranceDateChange}
              onBlur={handleBlur}
            />

            {/* Form Actions */}
            <div className='px-6 py-4 bg-gray-50 border-t border-gray-200 rounded-b-lg'>
              <PatientFormActions
                onCancel={handleCancel}
                saving={saving}
                currentSection={activeSection}
                sections={sections}
                onSectionChange={setActiveSection}
                hasErrors={hasErrors}
              />
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PatientFormWrapper;
