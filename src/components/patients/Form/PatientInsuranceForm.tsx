import React from 'react';
import { PatientFormData } from '@/types/patients';

interface PatientInsuranceFormProps {
  formData: PatientFormData;
  formErrors: Record<string, string>;
  onChange: (field: string, value: string) => void;
  onDateChange: (value: Date) => void;
  onBlur?: (field: string) => void;
}

const PatientInsuranceForm: React.FC<PatientInsuranceFormProps> = ({
  formData,
  formErrors,
  onChange,
  onDateChange,
  onBlur,
}) => {
  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value) {
      onDateChange(new Date(e.target.value));
    }
  };

  const isExpiringSoon = () => {
    if (!formData.insurance?.validUntil) return false;
    const validUntil = new Date(formData.insurance.validUntil);
    const today = new Date();
    const daysUntilExpiry = Math.ceil(
      (validUntil.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );
    return daysUntilExpiry > 0 && daysUntilExpiry <= 30;
  };

  const isExpired = () => {
    if (!formData.insurance?.validUntil) return false;
    const validUntil = new Date(formData.insurance.validUntil);
    const today = new Date();
    return validUntil < today;
  };

  return (
    <div className='space-y-6'>
      {/* Section Header */}
      <div>
        <h3 className='text-lg font-medium text-gray-900'>
          Insurance Information
        </h3>
        <p className='mt-1 text-sm text-gray-500'>
          Provide the patient&lsquo;s health insurance details (optional)
        </p>
      </div>

      {/* Insurance Provider and Policy Number */}
      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
        {/* Insurance Provider */}
        <div>
          <label className='block text-sm font-medium text-gray-700 mb-2'>
            Insurance Provider
          </label>
          <input
            type='text'
            value={formData.insurance?.provider || ''}
            onChange={e => onChange('provider', e.target.value)}
            onBlur={() => onBlur?.('insurance.provider')}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
              formErrors['insurance.provider']
                ? 'border-red-500'
                : 'border-gray-300'
            }`}
            placeholder='e.g., Ceylinco Insurance, AIA'
          />
          {formErrors['insurance.provider'] && (
            <p className='mt-1 text-sm text-red-600'>
              {formErrors['insurance.provider']}
            </p>
          )}
        </div>

        {/* Policy Number */}
        <div>
          <label className='block text-sm font-medium text-gray-700 mb-2'>
            Policy Number
          </label>
          <input
            type='text'
            value={formData.insurance?.policyNumber || ''}
            onChange={e => onChange('policyNumber', e.target.value)}
            onBlur={() => onBlur?.('insurance.policyNumber')}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
              formErrors['insurance.policyNumber']
                ? 'border-red-500'
                : 'border-gray-300'
            }`}
            placeholder='Enter policy number'
          />
          {formErrors['insurance.policyNumber'] && (
            <p className='mt-1 text-sm text-red-600'>
              {formErrors['insurance.policyNumber']}
            </p>
          )}
        </div>
      </div>

      {/* Group Number and Valid Until */}
      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
        {/* Group Number */}
        <div>
          <label className='block text-sm font-medium text-gray-700 mb-2'>
            Group Number
          </label>
          <input
            type='text'
            value={formData.insurance?.groupNumber || ''}
            onChange={e => onChange('groupNumber', e.target.value)}
            onBlur={() => onBlur?.('insurance.groupNumber')}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
              formErrors['insurance.groupNumber']
                ? 'border-red-500'
                : 'border-gray-300'
            }`}
            placeholder='Enter group number (if applicable)'
          />
          {formErrors['insurance.groupNumber'] && (
            <p className='mt-1 text-sm text-red-600'>
              {formErrors['insurance.groupNumber']}
            </p>
          )}
        </div>

        {/* Valid Until */}
        <div>
          <label className='block text-sm font-medium text-gray-700 mb-2'>
            Valid Until
          </label>
          <input
            type='date'
            value={
              formData.insurance?.validUntil
                ? new Date(formData.insurance.validUntil)
                    .toISOString()
                    .split('T')[0]
                : ''
            }
            onChange={handleDateChange}
            onBlur={() => onBlur?.('insurance.validUntil')}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
              formErrors['insurance.validUntil']
                ? 'border-red-500'
                : 'border-gray-300'
            }`}
          />
          {formErrors['insurance.validUntil'] && (
            <p className='mt-1 text-sm text-red-600'>
              {formErrors['insurance.validUntil']}
            </p>
          )}
        </div>
      </div>

      {/* Expiry Warning */}
      {isExpired() && (
        <div className='bg-red-50 border border-red-200 rounded-lg p-4'>
          <div className='flex'>
            <div className='shrink-0'>
              <svg
                className='h-5 w-5 text-red-400'
                fill='currentColor'
                viewBox='0 0 20 20'
              >
                <path
                  fillRule='evenodd'
                  d='M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z'
                  clipRule='evenodd'
                />
              </svg>
            </div>
            <div className='ml-3'>
              <p className='text-sm text-red-700'>
                <strong>Insurance Expired:</strong> This insurance policy has
                expired. Please update with current insurance information.
              </p>
            </div>
          </div>
        </div>
      )}

      {isExpiringSoon() && !isExpired() && (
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
                <strong>Expiring Soon:</strong> This insurance policy will
                expire within 30 days. Consider renewing soon.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Common Insurance Providers */}
      {!formData.insurance?.provider && (
        <div className='bg-gray-50 border border-gray-200 rounded-lg p-4'>
          <h4 className='text-sm font-medium text-gray-700 mb-2'>
            Common Insurance Providers in Sri Lanka:
          </h4>
          <div className='flex flex-wrap gap-2'>
            {[
              'Ceylinco Insurance',
              'AIA Insurance',
              'Allianz Insurance',
              'LOLC Insurance',
              'Softlogic Life',
              'Union Assurance',
            ].map(provider => (
              <button
                key={provider}
                type='button'
                onClick={() => onChange('provider', provider)}
                className='px-3 py-1 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-100 transition-colors'
              >
                {provider}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Insurance Summary */}
      {formData.insurance?.provider && formData.insurance?.policyNumber && (
        <div className='bg-blue-50 border border-blue-200 rounded-lg p-4'>
          <h4 className='text-sm font-medium text-blue-900 mb-2'>
            Insurance Summary:
          </h4>
          <div className='text-sm text-blue-800 space-y-1'>
            <p>
              <strong>Provider:</strong> {formData.insurance.provider}
            </p>
            <p>
              <strong>Policy Number:</strong> {formData.insurance.policyNumber}
            </p>
            {formData.insurance.groupNumber && (
              <p>
                <strong>Group Number:</strong> {formData.insurance.groupNumber}
              </p>
            )}
            {formData.insurance.validUntil && (
              <p>
                <strong>Valid Until:</strong>{' '}
                {new Date(formData.insurance.validUntil).toLocaleDateString(
                  'en-US',
                  {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  }
                )}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Info Box */}
      <div className='bg-gray-50 border border-gray-200 rounded-lg p-4'>
        <div className='flex'>
          <div className='shrink-0'>
            <svg
              className='h-5 w-5 text-gray-400'
              fill='currentColor'
              viewBox='0 0 20 20'
            >
              <path
                fillRule='evenodd'
                d='M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z'
                clipRule='evenodd'
              />
            </svg>
          </div>
          <div className='ml-3'>
            <p className='text-sm text-gray-600'>
              Insurance information is optional but helpful for billing and
              claim processing. You can update this information later if needed.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientInsuranceForm;
