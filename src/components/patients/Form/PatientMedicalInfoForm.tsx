/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { PatientFormData } from '@/types/patients';

interface PatientMedicalInfoFormProps {
  formData: PatientFormData;
  formErrors: Record<string, string>;
  onChange: (field: keyof PatientFormData, value: any) => void;
  onArrayChange: (
    field: 'allergies' | 'medications',
    action: 'add' | 'remove' | 'update',
    index?: number,
    value?: string
  ) => void;
  onBlur?: (field: string) => void;
}

const PatientMedicalInfoForm: React.FC<PatientMedicalInfoFormProps> = ({
  formData,
  formErrors,
  onChange,
  onArrayChange,
  onBlur,
}) => {
  return (
    <div className='space-y-6'>
      {/* Section Header */}
      <div>
        <h3 className='text-lg font-medium text-gray-900'>
          Medical Information
        </h3>
        <p className='mt-1 text-sm text-gray-500'>
          Provide the patient&#39;s medical history and current health
          information
        </p>
      </div>

      {/* Height and Weight */}
      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
        {/* Height */}
        <div>
          <label className='block text-sm font-medium text-gray-700 mb-2'>
            Height (cm)
          </label>
          <input
            type='number'
            step='0.1'
            min='0'
            max='300'
            value={formData.height || ''}
            onChange={e =>
              onChange(
                'height',
                e.target.value ? parseFloat(e.target.value) : undefined
              )
            }
            onBlur={() => onBlur?.('height')}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
              formErrors.height ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder='Enter height in centimeters'
          />
          {formErrors.height && (
            <p className='mt-1 text-sm text-red-600'>{formErrors.height}</p>
          )}
        </div>

        {/* Weight */}
        <div>
          <label className='block text-sm font-medium text-gray-700 mb-2'>
            Weight (kg)
          </label>
          <input
            type='number'
            step='0.1'
            min='0'
            max='500'
            value={formData.weight || ''}
            onChange={e =>
              onChange(
                'weight',
                e.target.value ? parseFloat(e.target.value) : undefined
              )
            }
            onBlur={() => onBlur?.('weight')}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
              formErrors.weight ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder='Enter weight in kilograms'
          />
          {formErrors.weight && (
            <p className='mt-1 text-sm text-red-600'>{formErrors.weight}</p>
          )}
        </div>
      </div>

      {/* BMI Display */}
      {formData.height && formData.weight && (
        <div className='bg-blue-50 border border-blue-200 rounded-lg p-4'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-sm font-medium text-blue-900'>
                Body Mass Index (BMI)
              </p>
              <p className='text-xs text-blue-700 mt-1'>
                Calculated automatically from height and weight
              </p>
            </div>
            <div className='text-2xl font-bold text-blue-900'>
              {(formData.weight / (formData.height / 100) ** 2).toFixed(1)}
            </div>
          </div>
        </div>
      )}

      {/* Medical History */}
      <div>
        <label className='block text-sm font-medium text-gray-700 mb-2'>
          Medical History
        </label>
        <textarea
          value={formData.medicalHistory || ''}
          onChange={e => onChange('medicalHistory', e.target.value)}
          onBlur={() => onBlur?.('medicalHistory')}
          rows={4}
          className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
            formErrors.medicalHistory ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder='Enter medical history including previous conditions, surgeries, chronic illnesses, etc.'
        />
        {formErrors.medicalHistory && (
          <p className='mt-1 text-sm text-red-600'>
            {formErrors.medicalHistory}
          </p>
        )}
        <p className='mt-1 text-xs text-gray-500'>
          Include relevant past diagnoses, surgeries, and ongoing conditions
        </p>
      </div>

      {/* Allergies */}
      <div>
        <label className='block text-sm font-medium text-gray-700 mb-2'>
          Allergies
        </label>
        <div className='space-y-2'>
          {(formData.allergies && formData.allergies.length > 0
            ? formData.allergies
            : ['']
          ).map((allergy, index) => (
            <div key={index} className='flex gap-2'>
              <input
                type='text'
                value={allergy}
                onChange={e =>
                  onArrayChange('allergies', 'update', index, e.target.value)
                }
                className='flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                placeholder='e.g., Penicillin, Peanuts, Latex'
              />
              {(formData.allergies?.length || 0) > 1 && (
                <button
                  type='button'
                  onClick={() => onArrayChange('allergies', 'remove', index)}
                  className='px-4 py-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors'
                >
                  Remove
                </button>
              )}
            </div>
          ))}
        </div>
        <button
          type='button'
          onClick={() => onArrayChange('allergies', 'add')}
          className='mt-2 text-sm text-blue-600 hover:text-blue-800 font-medium'
        >
          + Add Allergy
        </button>
        <p className='mt-1 text-xs text-gray-500'>
          List all known allergies including medications, foods, and
          environmental allergens
        </p>
      </div>

      {/* Current Medications */}
      <div>
        <label className='block text-sm font-medium text-gray-700 mb-2'>
          Current Medications
        </label>
        <div className='space-y-2'>
          {(formData.medications && formData.medications.length > 0
            ? formData.medications
            : ['']
          ).map((medication, index) => (
            <div key={index} className='flex gap-2'>
              <input
                type='text'
                value={medication}
                onChange={e =>
                  onArrayChange('medications', 'update', index, e.target.value)
                }
                className='flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                placeholder='e.g., Aspirin 100mg daily, Metformin 500mg twice daily'
              />
              {(formData.medications?.length || 0) > 1 && (
                <button
                  type='button'
                  onClick={() => onArrayChange('medications', 'remove', index)}
                  className='px-4 py-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors'
                >
                  Remove
                </button>
              )}
            </div>
          ))}
        </div>
        <button
          type='button'
          onClick={() => onArrayChange('medications', 'add')}
          className='mt-2 text-sm text-blue-600 hover:text-blue-800 font-medium'
        >
          + Add Medication
        </button>
        <p className='mt-1 text-xs text-gray-500'>
          Include medication name, dosage, and frequency
        </p>
      </div>

      {/* Info Box */}
      <div className='bg-yellow-50 border border-yellow-200 rounded-lg p-4'>
        <div className='flex'>
          <div className='shrink-0'>
            <svg
              className='h-5 w-5 text-yellow-400'
              fill='currentColor'
              viewBox='0 0 20 20'
            >
              <path
                fillRule='evenodd'
                d='M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z'
                clipRule='evenodd'
              />
            </svg>
          </div>
          <div className='ml-3'>
            <p className='text-sm text-yellow-700'>
              <strong>Important:</strong> Accurate medical information is
              crucial for patient safety. Please ensure all allergies and
              current medications are listed to prevent adverse reactions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientMedicalInfoForm;
