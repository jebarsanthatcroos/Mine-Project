/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import PatientBasicInfoForm from './PatientBasicInfoForm';
import PatientAddressForm from './PatientAddressForm';
import PatientEmergencyContactForm from './PatientEmergencyContactForm';
import PatientMedicalInfoForm from './PatientMedicalInfoForm';
import PatientInsuranceForm from './PatientInsuranceForm';
import { PatientFormData } from '@/types/patients';

interface FormSectionProps {
  activeSection: string;
  formData: PatientFormData;
  formErrors: Record<string, string>;
  onChange: (field: keyof PatientFormData, value: any) => void;
  onNestedChange: (parent: string, field: string, value: any) => void;
  onArrayChange: (
    field: 'allergies' | 'medications',
    action: 'add' | 'remove' | 'update',
    index?: number,
    value?: string
  ) => void;
  onInsuranceDateChange: (value: Date) => void;
  onBlur?: (field: string) => void;
}

const FormSection: React.FC<FormSectionProps> = ({
  activeSection,
  formData,
  formErrors,
  onChange,
  onNestedChange,
  onArrayChange,
  onInsuranceDateChange,
  onBlur,
}) => {
  const handleBlur = (field: string) => {
    if (onBlur) {
      onBlur(field);
    }
  };

  return (
    <div className='p-6'>
      {activeSection === 'basic' && (
        <PatientBasicInfoForm
          formData={formData}
          formErrors={formErrors}
          onChange={onChange}
          onBlur={handleBlur}
        />
      )}

      {activeSection === 'address' && (
        <PatientAddressForm
          formData={formData}
          formErrors={formErrors}
          onChange={(field, value) => onNestedChange('address', field, value)}
          onBlur={handleBlur}
        />
      )}

      {activeSection === 'emergency' && (
        <PatientEmergencyContactForm
          formData={formData}
          formErrors={formErrors}
          onChange={(field, value) =>
            onNestedChange('emergencyContact', field, value)
          }
          onBlur={handleBlur}
        />
      )}

      {activeSection === 'medical' && (
        <PatientMedicalInfoForm
          formData={formData}
          formErrors={formErrors}
          onChange={onChange}
          onArrayChange={onArrayChange}
          onBlur={handleBlur}
        />
      )}

      {activeSection === 'insurance' && (
        <PatientInsuranceForm
          formData={formData}
          formErrors={formErrors}
          onChange={(field, value) => onNestedChange('insurance', field, value)}
          onDateChange={onInsuranceDateChange}
          onBlur={handleBlur}
        />
      )}
    </div>
  );
};

export default FormSection;
