import React from 'react';
import { PatientFormData } from '@/types/patients';

interface PatientBasicInfoFormProps {
  formData: PatientFormData;
  formErrors: Record<string, string>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onChange: (field: keyof PatientFormData, value: any) => void;
  onBlur?: (field: string) => void;
}

const PatientBasicInfoForm: React.FC<PatientBasicInfoFormProps> = ({
  formData,
  formErrors,
  onChange,
  onBlur,
}) => {
  return (
    <div className='space-y-6'>
      {/* First Name and Last Name */}
      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
        {/* First Name */}
        <div>
          <label className='block text-sm font-medium text-gray-700 mb-2'>
            First Name <span className='text-red-500'>*</span>
          </label>
          <input
            type='text'
            value={formData.firstName}
            onChange={e => onChange('firstName', e.target.value)}
            onBlur={() => onBlur?.('firstName')}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
              formErrors.firstName ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder='Enter first name'
          />
          {formErrors.firstName && (
            <p className='mt-1 text-sm text-red-600'>{formErrors.firstName}</p>
          )}
        </div>

        {/* Last Name */}
        <div>
          <label className='block text-sm font-medium text-gray-700 mb-2'>
            Last Name <span className='text-red-500'>*</span>
          </label>
          <input
            type='text'
            value={formData.lastName}
            onChange={e => onChange('lastName', e.target.value)}
            onBlur={() => onBlur?.('lastName')}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
              formErrors.lastName ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder='Enter last name'
          />
          {formErrors.lastName && (
            <p className='mt-1 text-sm text-red-600'>{formErrors.lastName}</p>
          )}
        </div>
      </div>

      {/* NIC */}
      <div>
        <label className='block text-sm font-medium text-gray-700 mb-2'>
          NIC (National Identity Card) <span className='text-red-500'>*</span>
        </label>
        <input
          type='text'
          value={formData.nic}
          onChange={e => onChange('nic', e.target.value.toUpperCase())}
          onBlur={() => onBlur?.('nic')}
          className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
            formErrors.nic ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder='Enter NIC number (e.g., 123456789V or 199912345678)'
          maxLength={12}
        />
        {formErrors.nic && (
          <p className='mt-1 text-sm text-red-600'>{formErrors.nic}</p>
        )}
        <p className='mt-1 text-xs text-gray-500'>
          Enter 9 digits followed by V/X or 12 digits
        </p>
      </div>

      {/* Email and Phone */}
      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
        {/* Email */}
        <div>
          <label className='block text-sm font-medium text-gray-700 mb-2'>
            Email Address <span className='text-red-500'>*</span>
          </label>
          <input
            type='email'
            value={formData.email}
            onChange={e => onChange('email', e.target.value.toLowerCase())}
            onBlur={() => onBlur?.('email')}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
              formErrors.email ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder='email@example.com'
          />
          {formErrors.email && (
            <p className='mt-1 text-sm text-red-600'>{formErrors.email}</p>
          )}
        </div>

        {/* Phone */}
        <div>
          <label className='block text-sm font-medium text-gray-700 mb-2'>
            Phone Number <span className='text-red-500'>*</span>
          </label>
          <input
            type='tel'
            value={formData.phone}
            onChange={e => onChange('phone', e.target.value)}
            onBlur={() => onBlur?.('phone')}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
              formErrors.phone ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder='+94 XX XXX XXXX'
          />
          {formErrors.phone && (
            <p className='mt-1 text-sm text-red-600'>{formErrors.phone}</p>
          )}
        </div>
      </div>

      {/* Date of Birth and Gender */}
      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
        {/* Date of Birth */}
        <div>
          <label className='block text-sm font-medium text-gray-700 mb-2'>
            Date of Birth <span className='text-red-500'>*</span>
          </label>
          <input
            type='date'
            value={formData.dateOfBirth}
            onChange={e => onChange('dateOfBirth', e.target.value)}
            onBlur={() => onBlur?.('dateOfBirth')}
            max={new Date().toISOString().split('T')[0]}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
              formErrors.dateOfBirth ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {formErrors.dateOfBirth && (
            <p className='mt-1 text-sm text-red-600'>
              {formErrors.dateOfBirth}
            </p>
          )}
        </div>

        {/* Gender */}
        <div>
          <label className='block text-sm font-medium text-gray-700 mb-2'>
            Gender <span className='text-red-500'>*</span>
          </label>
          <select
            value={formData.gender}
            onChange={e => onChange('gender', e.target.value)}
            onBlur={() => onBlur?.('gender')}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
              formErrors.gender ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value='MALE'>Male</option>
            <option value='FEMALE'>Female</option>
            <option value='OTHER'>Other</option>
          </select>
          {formErrors.gender && (
            <p className='mt-1 text-sm text-red-600'>{formErrors.gender}</p>
          )}
        </div>
      </div>

      {/* Blood Type */}
      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
        <div>
          <label className='block text-sm font-medium text-gray-700 mb-2'>
            Blood Type
          </label>
          <select
            value={formData.bloodType || ''}
            onChange={e => onChange('bloodType', e.target.value)}
            className='w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors'
          >
            <option value=''>Select blood type</option>
            <option value='A+'>A+</option>
            <option value='A-'>A-</option>
            <option value='B+'>B+</option>
            <option value='B-'>B-</option>
            <option value='AB+'>AB+</option>
            <option value='AB-'>AB-</option>
            <option value='O+'>O+</option>
            <option value='O-'>O-</option>
          </select>
        </div>

        {/* Active Status */}
        <div>
          <label className='block text-sm font-medium text-gray-700 mb-2'>
            Patient Status
          </label>
          <div className='flex items-center h-10'>
            <label className='flex items-center cursor-pointer'>
              <input
                type='checkbox'
                checked={formData.isActive ?? true}
                onChange={e => onChange('isActive', e.target.checked)}
                className='w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 focus:ring-2'
              />
              <span className='ml-2 text-sm text-gray-700'>Active Patient</span>
            </label>
          </div>
          <p className='mt-1 text-xs text-gray-500'>
            Inactive patients won&apos;t appear in active lists
          </p>
        </div>
      </div>

      {/* Info Box */}
      <div className='bg-blue-50 border border-blue-200 rounded-lg p-4'>
        <div className='flex'>
          <div className='shrink-0'>
            <svg
              className='h-5 w-5 text-blue-400'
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
            <p className='text-sm text-blue-700'>
              Fields marked with <span className='text-red-500'>*</span> are
              required. Make sure all information is accurate before proceeding
              to the next section.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientBasicInfoForm;
