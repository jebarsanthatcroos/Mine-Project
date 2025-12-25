import React from 'react';
import { PatientFormData } from '@/types/patients';

interface PatientAddressFormProps {
  formData: PatientFormData;
  formErrors: Record<string, string>;
  onChange: (field: string, value: string) => void;
  onBlur?: (field: string) => void;
}

const PatientAddressForm: React.FC<PatientAddressFormProps> = ({
  formData,
  formErrors,
  onChange,
  onBlur,
}) => {
  return (
    <div className='space-y-6'>
      {/* Section Header */}
      <div>
        <h3 className='text-lg font-medium text-gray-900'>
          Address Information
        </h3>
        <p className='mt-1 text-sm text-gray-500'>
          Provide the patient&apos;s residential address details
        </p>
      </div>

      {/* Street Address */}
      <div>
        <label className='block text-sm font-medium text-gray-700 mb-2'>
          Street Address
        </label>
        <input
          type='text'
          value={formData.address.street || ''}
          onChange={e => onChange('street', e.target.value)}
          onBlur={() => onBlur?.('address.street')}
          className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
            formErrors['address.street'] ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder='Enter street address (e.g., 123 Main Street)'
        />
        {formErrors['address.street'] && (
          <p className='mt-1 text-sm text-red-600'>
            {formErrors['address.street']}
          </p>
        )}
      </div>

      {/* City and State/Province */}
      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
        {/* City */}
        <div>
          <label className='block text-sm font-medium text-gray-700 mb-2'>
            City
          </label>
          <input
            type='text'
            value={formData.address.city || ''}
            onChange={e => onChange('city', e.target.value)}
            onBlur={() => onBlur?.('address.city')}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
              formErrors['address.city'] ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder='Enter city (e.g., Colombo)'
          />
          {formErrors['address.city'] && (
            <p className='mt-1 text-sm text-red-600'>
              {formErrors['address.city']}
            </p>
          )}
        </div>

        {/* State/Province */}
        <div>
          <label className='block text-sm font-medium text-gray-700 mb-2'>
            State/Province
          </label>
          <input
            type='text'
            value={formData.address.state || ''}
            onChange={e => onChange('state', e.target.value)}
            onBlur={() => onBlur?.('address.state')}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
              formErrors['address.state'] ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder='Enter state/province (e.g., Western Province)'
          />
          {formErrors['address.state'] && (
            <p className='mt-1 text-sm text-red-600'>
              {formErrors['address.state']}
            </p>
          )}
        </div>
      </div>

      {/* Zip Code and Country */}
      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
        {/* Zip Code */}
        <div>
          <label className='block text-sm font-medium text-gray-700 mb-2'>
            Zip/Postal Code
          </label>
          <input
            type='text'
            value={formData.address.zipCode || ''}
            onChange={e => onChange('zipCode', e.target.value)}
            onBlur={() => onBlur?.('address.zipCode')}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
              formErrors['address.zipCode']
                ? 'border-red-500'
                : 'border-gray-300'
            }`}
            placeholder='Enter zip/postal code (e.g., 10100)'
          />
          {formErrors['address.zipCode'] && (
            <p className='mt-1 text-sm text-red-600'>
              {formErrors['address.zipCode']}
            </p>
          )}
        </div>

        {/* Country */}
        <div>
          <label className='block text-sm font-medium text-gray-700 mb-2'>
            Country
          </label>
          <input
            type='text'
            value={formData.address.country || ''}
            onChange={e => onChange('country', e.target.value)}
            onBlur={() => onBlur?.('address.country')}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
              formErrors['address.country']
                ? 'border-red-500'
                : 'border-gray-300'
            }`}
            placeholder='Enter country (e.g., Sri Lanka)'
          />
          {formErrors['address.country'] && (
            <p className='mt-1 text-sm text-red-600'>
              {formErrors['address.country']}
            </p>
          )}
        </div>
      </div>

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
              Address information is optional but recommended for complete
              patient records and emergency contact purposes.
            </p>
          </div>
        </div>
      </div>

      {/* Address Preview */}
      {(formData.address.street ||
        formData.address.city ||
        formData.address.state ||
        formData.address.zipCode ||
        formData.address.country) && (
        <div className='bg-blue-50 border border-blue-200 rounded-lg p-4'>
          <h4 className='text-sm font-medium text-blue-900 mb-2'>
            Address Preview:
          </h4>
          <div className='text-sm text-blue-800 space-y-1'>
            {formData.address.street && <p>{formData.address.street}</p>}
            {(formData.address.city || formData.address.state) && (
              <p>
                {[formData.address.city, formData.address.state]
                  .filter(Boolean)
                  .join(', ')}
              </p>
            )}
            {(formData.address.zipCode || formData.address.country) && (
              <p>
                {[formData.address.zipCode, formData.address.country]
                  .filter(Boolean)
                  .join(', ')}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientAddressForm;
