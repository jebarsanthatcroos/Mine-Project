import React from 'react';
import { PatientFormData } from '@/types/patients';

interface PatientEmergencyContactFormProps {
  formData: PatientFormData;
  formErrors: Record<string, string>;
  onChange: (field: string, value: string) => void;
  onBlur?: (field: string) => void;
}

const PatientEmergencyContactForm: React.FC<
  PatientEmergencyContactFormProps
> = ({ formData, formErrors, onChange, onBlur }) => {
  return (
    <div className='space-y-6'>
      {/* Section Header */}
      <div>
        <h3 className='text-lg font-medium text-gray-900'>
          Emergency Contact Information
        </h3>
        <p className='mt-1 text-sm text-gray-500'>
          Provide details of a person to contact in case of emergency
        </p>
      </div>

      {/* Contact Name and Phone */}
      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
        {/* Contact Name */}
        <div>
          <label className='block text-sm font-medium text-gray-700 mb-2'>
            Contact Name
          </label>
          <input
            type='text'
            value={formData.emergencyContact.name || ''}
            onChange={e => onChange('name', e.target.value)}
            onBlur={() => onBlur?.('emergencyContact.name')}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
              formErrors['emergencyContact.name']
                ? 'border-red-500'
                : 'border-gray-300'
            }`}
            placeholder='Enter contact name'
          />
          {formErrors['emergencyContact.name'] && (
            <p className='mt-1 text-sm text-red-600'>
              {formErrors['emergencyContact.name']}
            </p>
          )}
        </div>

        {/* Contact Phone */}
        <div>
          <label className='block text-sm font-medium text-gray-700 mb-2'>
            Contact Phone
          </label>
          <input
            type='tel'
            value={formData.emergencyContact.phone || ''}
            onChange={e => onChange('phone', e.target.value)}
            onBlur={() => onBlur?.('emergencyContact.phone')}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
              formErrors['emergencyContact.phone']
                ? 'border-red-500'
                : 'border-gray-300'
            }`}
            placeholder='+94 XX XXX XXXX'
          />
          {formErrors['emergencyContact.phone'] && (
            <p className='mt-1 text-sm text-red-600'>
              {formErrors['emergencyContact.phone']}
            </p>
          )}
        </div>
      </div>

      {/* Relationship and Email */}
      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
        {/* Relationship */}
        <div>
          <label className='block text-sm font-medium text-gray-700 mb-2'>
            Relationship <span className='text-red-500'>*</span>
          </label>
          <input
            type='text'
            value={formData.emergencyContact.relationship || ''}
            onChange={e => onChange('relationship', e.target.value)}
            onBlur={() => onBlur?.('emergencyContact.relationship')}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
              formErrors['emergencyContact.relationship']
                ? 'border-red-500'
                : 'border-gray-300'
            }`}
            placeholder='e.g., Spouse, Parent, Sibling, Friend'
          />
          {formErrors['emergencyContact.relationship'] && (
            <p className='mt-1 text-sm text-red-600'>
              {formErrors['emergencyContact.relationship']}
            </p>
          )}
        </div>

        {/* Contact Email */}
        <div>
          <label className='block text-sm font-medium text-gray-700 mb-2'>
            Contact Email
          </label>
          <input
            type='email'
            value={formData.emergencyContact.email || ''}
            onChange={e => onChange('email', e.target.value.toLowerCase())}
            onBlur={() => onBlur?.('emergencyContact.email')}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
              formErrors['emergencyContact.email']
                ? 'border-red-500'
                : 'border-gray-300'
            }`}
            placeholder='email@example.com'
          />
          {formErrors['emergencyContact.email'] && (
            <p className='mt-1 text-sm text-red-600'>
              {formErrors['emergencyContact.email']}
            </p>
          )}
        </div>
      </div>

      {/* Common Relationship Suggestions */}
      <div className='bg-gray-50 border border-gray-200 rounded-lg p-4'>
        <h4 className='text-sm font-medium text-gray-700 mb-2'>
          Common Relationships:
        </h4>
        <div className='flex flex-wrap gap-2'>
          {[
            'Spouse',
            'Parent',
            'Child',
            'Sibling',
            'Friend',
            'Guardian',
            'Relative',
          ].map(rel => (
            <button
              key={rel}
              type='button'
              onClick={() => onChange('relationship', rel)}
              className='px-3 py-1 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-100 transition-colors'
            >
              {rel}
            </button>
          ))}
        </div>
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
              <strong>Important:</strong> The relationship field is required.
              Make sure the emergency contact is someone who can be reached
              quickly and is authorized to make medical decisions if needed.
            </p>
          </div>
        </div>
      </div>

      {/* Contact Summary */}
      {formData.emergencyContact.name &&
        formData.emergencyContact.relationship && (
          <div className='bg-blue-50 border border-blue-200 rounded-lg p-4'>
            <h4 className='text-sm font-medium text-blue-900 mb-2'>
              Emergency Contact Summary:
            </h4>
            <div className='text-sm text-blue-800 space-y-1'>
              <p>
                <strong>Name:</strong> {formData.emergencyContact.name}
              </p>
              <p>
                <strong>Relationship:</strong>{' '}
                {formData.emergencyContact.relationship}
              </p>
              {formData.emergencyContact.phone && (
                <p>
                  <strong>Phone:</strong> {formData.emergencyContact.phone}
                </p>
              )}
              {formData.emergencyContact.email && (
                <p>
                  <strong>Email:</strong> {formData.emergencyContact.email}
                </p>
              )}
            </div>
          </div>
        )}
    </div>
  );
};

export default PatientEmergencyContactForm;
