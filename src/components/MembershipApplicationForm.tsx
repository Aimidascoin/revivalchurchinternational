import React, { useState } from 'react';
import { api, errorMessage } from '../lib/api';
import { useToast } from './Toast';
import {
  CheckCircle,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';

const HEAR_OPTIONS = [
  'Friend or Family',
  'Social Media',
  'Church Website',
  'Event or Crusade',
  'Walk-in Visit',
  'Other',
];

const DIAL_CODES = [
  { code: '+27', label: 'South Africa +27' },
  { code: '+264', label: 'Namibia +264' },
  { code: '+267', label: 'Botswana +267' },
  { code: '+263', label: 'Zimbabwe +263' },
  { code: '+260', label: 'Zambia +260' },
  { code: '+258', label: 'Mozambique +258' },
  { code: '+244', label: 'Angola +244' },
  { code: '+266', label: 'Lesotho +266' },
  { code: '+268', label: 'Eswatini +268' },
  { code: '+265', label: 'Malawi +265' },
  { code: '+255', label: 'Tanzania +255' },
  { code: '+254', label: 'Kenya +254' },
  { code: '+256', label: 'Uganda +256' },
  { code: '+250', label: 'Rwanda +250' },
  { code: '+257', label: 'Burundi +257' },
  { code: '+251', label: 'Ethiopia +251' },
  { code: '+233', label: 'Ghana +233' },
  { code: '+234', label: 'Nigeria +234' },
  { code: '+237', label: 'Cameroon +237' },
  { code: '+243', label: 'DR Congo +243' },
  { code: '+242', label: 'Congo +242' },
  { code: '+20', label: 'Egypt +20' },
  { code: '+212', label: 'Morocco +212' },
  { code: '+216', label: 'Tunisia +216' },
  { code: '+213', label: 'Algeria +213' },
  { code: '+218', label: 'Libya +218' },
  { code: '+221', label: 'Senegal +221' },
  { code: '+225', label: 'Ivory Coast +225' },
  { code: '+223', label: 'Mali +223' },
  { code: '+226', label: 'Burkina Faso +226' },
  { code: '+227', label: 'Niger +227' },
  { code: '+228', label: 'Togo +228' },
  { code: '+229', label: 'Benin +229' },
  { code: '+224', label: 'Guinea +224' },
  { code: '+232', label: 'Sierra Leone +232' },
  { code: '+231', label: 'Liberia +231' },
  { code: '+220', label: 'Gambia +220' },
  { code: '+230', label: 'Mauritius +230' },
  { code: '+248', label: 'Seychelles +248' },
  { code: '+261', label: 'Madagascar +261' },
  { code: '+44', label: 'United Kingdom +44' },
  { code: '+353', label: 'Ireland +353' },
  { code: '+33', label: 'France +33' },
  { code: '+49', label: 'Germany +49' },
  { code: '+31', label: 'Netherlands +31' },
  { code: '+32', label: 'Belgium +32' },
  { code: '+41', label: 'Switzerland +41' },
  { code: '+43', label: 'Austria +43' },
  { code: '+39', label: 'Italy +39' },
  { code: '+34', label: 'Spain +34' },
  { code: '+351', label: 'Portugal +351' },
  { code: '+30', label: 'Greece +30' },
  { code: '+48', label: 'Poland +48' },
  { code: '+46', label: 'Sweden +46' },
  { code: '+47', label: 'Norway +47' },
  { code: '+45', label: 'Denmark +45' },
  { code: '+358', label: 'Finland +358' },
  { code: '+420', label: 'Czech Republic +420' },
  { code: '+36', label: 'Hungary +36' },
  { code: '+40', label: 'Romania +40' },
  { code: '+359', label: 'Bulgaria +359' },
  { code: '+380', label: 'Ukraine +380' },
  { code: '+7', label: 'Russia +7' },
  { code: '+90', label: 'Turkey +90' },
  { code: '+972', label: 'Israel +972' },
  { code: '+971', label: 'UAE +971' },
  { code: '+966', label: 'Saudi Arabia +966' },
  { code: '+974', label: 'Qatar +974' },
  { code: '+965', label: 'Kuwait +965' },
  { code: '+973', label: 'Bahrain +973' },
  { code: '+968', label: 'Oman +968' },
  { code: '+962', label: 'Jordan +962' },
  { code: '+961', label: 'Lebanon +961' },
  { code: '+91', label: 'India +91' },
  { code: '+92', label: 'Pakistan +92' },
  { code: '+880', label: 'Bangladesh +880' },
  { code: '+94', label: 'Sri Lanka +94' },
  { code: '+977', label: 'Nepal +977' },
  { code: '+86', label: 'China +86' },
  { code: '+81', label: 'Japan +81' },
  { code: '+82', label: 'South Korea +82' },
  { code: '+65', label: 'Singapore +65' },
  { code: '+60', label: 'Malaysia +60' },
  { code: '+62', label: 'Indonesia +62' },
  { code: '+66', label: 'Thailand +66' },
  { code: '+84', label: 'Vietnam +84' },
  { code: '+63', label: 'Philippines +63' },
  { code: '+61', label: 'Australia +61' },
  { code: '+64', label: 'New Zealand +64' },
  { code: '+1', label: 'United States / Canada +1' },
  { code: '+52', label: 'Mexico +52' },
  { code: '+55', label: 'Brazil +55' },
  { code: '+54', label: 'Argentina +54' },
  { code: '+56', label: 'Chile +56' },
  { code: '+57', label: 'Colombia +57' },
  { code: '+51', label: 'Peru +51' },
  { code: '+876', label: 'Jamaica +876' },
  { code: '+868', label: 'Trinidad & Tobago +868' },
  { code: '+246', label: 'Barbados +246' },
];

interface FormState {
  title: string;
  firstName: string;
  lastName: string;
  gender: string;
  email: string;
  dialCode: string;
  mobile: string;
  nationality: string;
  street: string;
  city: string;
  province: string;
  postal: string;
  country: string;
  isMember: 'Yes' | 'No';
  hearAbout: string;
  consent: boolean;
}

const initialState: FormState = {
  title: '',
  firstName: '',
  lastName: '',
  gender: '',
  email: '',
  dialCode: '+27',
  mobile: '',
  nationality: '',
  street: '',
  city: '',
  province: '',
  postal: '',
  country: 'South Africa',
  isMember: 'No',
  hearAbout: HEAR_OPTIONS[0],
  consent: false,
};

export const MembershipApplicationForm: React.FC = () => {
  const toast = useToast();
  const [form, setForm] = useState<FormState>(initialState);
  const [step, setStep] = useState<'form' | 'review'>('form');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const update = (field: keyof FormState, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const validate = (): string | null => {
    if (!form.firstName.trim()) return 'First name is required.';
    if (!form.lastName.trim()) return 'Last name is required.';
    if (!form.gender) return 'Gender is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return 'A valid email is required.';
    if (!form.mobile.trim()) return 'Mobile number is required.';
    if (!form.street.trim()) return 'Street address is required.';
    if (!form.city.trim()) return 'City is required.';
    if (!form.province.trim()) return 'State/Region/Province is required.';
    if (!form.postal.trim()) return 'Postal / Zip code is required.';
    if (!form.consent) return 'You must consent to your information being processed.';
    return null;
  };

  const handleReview = (e: React.FormEvent) => {
    e.preventDefault();
    const message = validate();
    if (message) {
      setError(message);
      toast(message, 'error');
      return;
    }
    setError('');
    setStep('review');
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    setError('');
    try {
      const fullName = `${form.title} ${form.firstName} ${form.lastName}`.trim();
      const message = [
        `Title: ${form.title || 'N/A'}`,
        `First Name: ${form.firstName}`,
        `Last Name: ${form.lastName}`,
        `Gender: ${form.gender}`,
        `Email: ${form.email}`,
        `Mobile: ${form.dialCode} ${form.mobile}`,
        `Nationality: ${form.nationality || 'N/A'}`,
        `Address: ${form.street}, ${form.city}, ${form.province}, ${form.postal}, ${form.country}`,
        `Existing Member: ${form.isMember}`,
        `Heard About Us Via: ${form.hearAbout}`,
        `Consent Given: ${form.consent ? 'Yes' : 'No'}`,
      ].join('\n');

      await api.contact({
        name: fullName,
        email: form.email.trim(),
        subject: 'Online Membership Application',
        message,
      });

      setSuccess(true);
      toast('Your membership application has been submitted.');
      setForm(initialState);
      setStep('form');
    } catch (cause) {
      const message = errorMessage(cause);
      setError(message);
      toast(message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="rounded-3xl border border-emerald-500/40 bg-emerald-950/40 p-8 text-center space-y-3">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
          <CheckCircle className="h-6 w-6" />
        </div>
        <h3 className="text-xl font-bold text-white">Application Received</h3>
        <p className="text-sm text-slate-300">
          Thank you for applying for membership at Revival Church International. Our pastoral team will review your application and be in touch shortly.
        </p>
        <button
          onClick={() => setSuccess(false)}
          className="mt-4 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-500"
        >
          Submit Another Application
        </button>
      </div>
    );
  }

  if (step === 'review') {
    return (
      <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-blue-400" />
          <h3 className="text-xl font-bold text-white">Review Your Application</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div><span className="text-slate-400">Name:</span> <span className="text-white font-semibold">{form.title} {form.firstName} {form.lastName}</span></div>
          <div><span className="text-slate-400">Gender:</span> <span className="text-white font-semibold">{form.gender}</span></div>
          <div><span className="text-slate-400">Email:</span> <span className="text-white font-semibold">{form.email}</span></div>
          <div><span className="text-slate-400">Mobile:</span> <span className="text-white font-semibold">{form.dialCode} {form.mobile}</span></div>
          <div><span className="text-slate-400">Nationality:</span> <span className="text-white font-semibold">{form.nationality || 'N/A'}</span></div>
          <div className="sm:col-span-2"><span className="text-slate-400">Address:</span> <span className="text-white font-semibold">{form.street}, {form.city}, {form.province}, {form.postal}, {form.country}</span></div>
          <div><span className="text-slate-400">Existing Member:</span> <span className="text-white font-semibold">{form.isMember}</span></div>
          <div><span className="text-slate-400">Heard About Us:</span> <span className="text-white font-semibold">{form.hearAbout}</span></div>
        </div>
        {error && <p role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">{error}</p>}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() => setStep('form')}
            className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-5 py-3 text-xs font-bold text-slate-200 hover:bg-slate-800"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="flex-1 rounded-xl bg-blue-600 px-5 py-3 text-xs font-bold text-white hover:bg-blue-500 disabled:opacity-60"
          >
            {submitting ? 'Submitting…' : 'Submit'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleReview} className="rounded-3xl border border-slate-800 bg-slate-900 p-6 sm:p-8 space-y-6">
      <div className="flex items-center gap-2">
        <UserCheck className="h-5 w-5 text-blue-400" />
        <h3 className="text-xl font-bold text-white">Online Membership Application</h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Title</label>
          <select
            value={form.title}
            onChange={(e) => update('title', e.target.value)}
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-xs text-white"
          >
            <option value="">Select</option>
            <option>Mr</option>
            <option>Mrs</option>
            <option>Ms</option>
            <option>Dr</option>
            <option>Pastor</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">First Name *</label>
          <input
            type="text"
            required
            value={form.firstName}
            onChange={(e) => update('firstName', e.target.value)}
            placeholder="e.g. John"
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-xs text-white"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Last Name *</label>
          <input
            type="text"
            required
            value={form.lastName}
            onChange={(e) => update('lastName', e.target.value)}
            placeholder="e.g. Smith"
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-xs text-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Gender *</label>
          <select
            required
            value={form.gender}
            onChange={(e) => update('gender', e.target.value)}
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-xs text-white"
          >
            <option value="">Select</option>
            <option>Male</option>
            <option>Female</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Email *</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
            placeholder="john@domain.com"
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-xs text-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Mobile Number *</label>
          <div className="flex items-center gap-2">
            <select
              aria-label="Mobile country code"
              value={form.dialCode}
              onChange={(e) => update('dialCode', e.target.value)}
              className="max-w-[11rem] rounded-xl border border-slate-800 bg-slate-900 px-2 py-2.5 text-xs text-slate-200"
            >
              {DIAL_CODES.map((item) => (
                <option key={item.code} value={item.code}>{item.label}</option>
              ))}
            </select>
            <input
              type="tel"
              required
              value={form.mobile}
              onChange={(e) => update('mobile', e.target.value)}
              placeholder="82 000 0000"
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-xs text-white"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Nationality</label>
          <input
            type="text"
            value={form.nationality}
            onChange={(e) => update('nationality', e.target.value)}
            placeholder="e.g. South African"
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-xs text-white"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-300 mb-2">Address *</label>
        <div className="space-y-3">
          <input
            type="text"
            required
            value={form.street}
            onChange={(e) => update('street', e.target.value)}
            placeholder="Street Address"
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-xs text-white"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={form.city}
              onChange={(e) => update('city', e.target.value)}
              placeholder="City"
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-xs text-white"
            />
            <input
              type="text"
              required
              value={form.province}
              onChange={(e) => update('province', e.target.value)}
              placeholder="State/Region/Province"
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-xs text-white"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={form.postal}
              onChange={(e) => update('postal', e.target.value)}
              placeholder="Postal / Zip Code"
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-xs text-white"
            />
            <select
              value={form.country}
              onChange={(e) => update('country', e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-xs text-white"
            >
              <option>South Africa</option>
              <option>United Kingdom</option>
              <option>United States</option>
              <option>Australia</option>
              <option>Other</option>
            </select>
          </div>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-300 mb-2">Are You A Member Of Revival Church International?</label>
        <div className="flex items-center gap-4 text-xs text-slate-200">
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="isMember"
              value="Yes"
              checked={form.isMember === 'Yes'}
              onChange={() => update('isMember', 'Yes')}
            />
            Yes
          </label>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="isMember"
              value="No"
              checked={form.isMember === 'No'}
              onChange={() => update('isMember', 'No')}
            />
            No
          </label>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-300 mb-1">How Did You Hear About Us?</label>
        <select
          value={form.hearAbout}
          onChange={(e) => update('hearAbout', e.target.value)}
          className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-xs text-white"
        >
          {HEAR_OPTIONS.map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
        <label className="flex items-start gap-3 text-xs text-slate-300">
          <input
            type="checkbox"
            required
            checked={form.consent}
            onChange={(e) => update('consent', e.target.checked)}
            className="mt-0.5"
          />
          <span>
            I consent for my information to be taken and processed by Revival Church International. *
          </span>
        </label>
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-red-500/40 bg-red-950/30 px-3 py-2 text-xs text-red-300">{error}</p>
      )}

      <button
        type="submit"
        className="w-full rounded-xl bg-blue-600 px-5 py-3 text-xs font-bold text-white hover:bg-blue-500"
      >
        Review
      </button>
    </form>
  );
};