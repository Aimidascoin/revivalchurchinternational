import React, { useState } from 'react';
import { useContent } from '../context/ContentContext';
import { api, errorMessage, type YocoCheckoutResult } from '../lib/api';
import { useToast } from './Toast';
import { CheckoutHandoffModal } from './CheckoutHandoffModal';
import { STITCH_DONATION_KEY } from './StitchThankYouModal';
import {
  Building2,
  Copy,
  Check,
  ArrowLeft,
  ArrowRight,
  QrCode,
} from 'lucide-react';

interface GivePageProps {
  onNavigateHome: () => void;
}

export const GivePage: React.FC<GivePageProps> = ({ onNavigateHome }) => {
  const [giveType, setGiveType] = useState('TITHE');
  const [giveAmount, setGiveAmount] = useState('500');
  const [giveCustomAmount, setGiveCustomAmount] = useState('');
  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [checkout, setCheckout] = useState<YocoCheckoutResult | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const { content } = useContent();
  const toast = useToast();

  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 2000);
    } catch {
      toast('Clipboard access is unavailable in this browser.', 'error');
    }
  };

  const startYocoCheckout = async (fund: string) => {
    if (submitting) return;
    setError('');
    const amount = Number(currentAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      const message = 'Please enter the amount you would like to give.';
      setError(message);
      toast(message, 'error');
      return;
    }


    setGiveType(fund);
    setSubmitting(true);
    try {
      const response = await api.createYocoCheckout({
        name: donorName.trim(),
        email: donorEmail.trim(),
        amount,
        fund,
      });
      if (!response.data) throw new Error('Secure checkout could not be started.');
      setCheckout(response.data);
    } catch (cause) {
      const message = errorMessage(cause);
      setError(message);
      toast(message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const currentAmount = giveCustomAmount || giveAmount;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-14">
        {/* Top Breadcrumb Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <button
              onClick={onNavigateHome}
              className="hover:text-white flex items-center gap-1 text-blue-400 font-bold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Main Church Website</span>
            </button>
            <span>/</span>
            <span className="text-slate-200 font-medium">Give · Tithes &amp; Vision Fund</span>
          </div>

          <button
            onClick={onNavigateHome}
            className="self-start sm:self-auto px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 transition-all cursor-pointer flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </button>
        </div>


        {/* Vision Fund Progress & Direct Giving Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: The Legacy Vision Fund 2026 */}
          <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
            {/* Bank EFT Accounts */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-blue-400" />
                <span>Direct Bank EFT Accounts</span>
              </h3>

              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2 text-xs">
                <div className="flex flex-col gap-1 text-slate-300 sm:flex-row sm:items-center sm:justify-between">
                  <span>Bank:</span>
                  <strong className="text-white">{content.bankingDetails.bankName}</strong>
                </div>
                <div className="flex flex-col gap-1 text-slate-300 sm:flex-row sm:items-center sm:justify-between">
                  <span>Account Name:</span>
                  <strong className="text-white">{content.bankingDetails.accountName}</strong>
                </div>
                <div className="flex flex-col gap-1 text-slate-300 sm:flex-row sm:items-center sm:justify-between">
                  <span>Account Number:</span>
                  <div className="flex items-center gap-2">
                    <strong className="text-blue-400 font-mono text-sm">{content.bankingDetails.accountNumber}</strong>
                    <button
                      onClick={() => copyToClipboard(content.bankingDetails.accountNumber, 'acc')}
                      className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
                    >
                      {copiedField === 'acc' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
                <div className="flex flex-col gap-1 text-slate-300 sm:flex-row sm:items-center sm:justify-between">
                  <span>Branch Code:</span>
                  <strong className="text-white font-mono">{content.bankingDetails.branchCode}</strong>
                </div>
                <div className="flex flex-col gap-1 text-slate-300 sm:flex-row sm:items-center sm:justify-between">
                  <span>Physical Address:</span>
                  <strong className="text-white text-right text-xs">{content.bankingDetails.physicalAddress}</strong>
                </div>
                <div className="flex flex-col gap-1 text-slate-300 sm:flex-row sm:items-center sm:justify-between">
                  <span>SWIFT Code:</span>
                  <strong className="text-white font-mono">{content.bankingDetails.swiftCode}</strong>
                </div>
                <div className="flex flex-col gap-1 text-slate-300 sm:flex-row sm:items-center sm:justify-between">
                  <span>Reference:</span>
                  <span className="text-amber-400 font-semibold">{content.bankingDetails.referenceGuide}</span>
                </div>
              </div>

              {/* Scan-to-Give QR option (opens Yoco payment page) */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <QrCode className="w-4 h-4 text-amber-400" />
                  <span>Scan to Give</span>
                </h3>

                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center gap-4">
                  <img
                    src="images/rci_give_qr_code.png"
                    alt="Revival Church International scan-to-give QR code"
                    loading="lazy"
                    className="w-40 sm:w-44 rounded-xl border border-slate-700 bg-white p-1.5 shrink-0"
                  />
                  <div className="text-xs text-slate-400 space-y-1.5 text-center sm:text-left">
                    <p className="text-white font-bold text-sm">Scan with your phone camera</p>
                    <p>Opens the secure Yoco payment page, where you can give TITHE, OFFERING, SEED or PARTNER.</p>
                    <p className="text-amber-400 font-semibold">Prefer not to scan? Use the bank EFT details above.</p>
                  </div>
                </div>
              </div>

              {/* Partner with Herbert Mulondo Ministries QR option */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <QrCode className="w-4 h-4 text-amber-400" />
                  <span>Partner with Herbert Mulondo Ministries</span>
                </h3>

                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center gap-4">
                  <img
                    src="images/herbert_mulondo_payment_qr.png"
                    alt="Partner with Herbert Mulondo Ministries payment QR code"
                    loading="lazy"
                    className="w-40 sm:w-44 rounded-xl border border-slate-700 bg-white p-1.5 shrink-0"
                  />
                  <div className="text-xs text-slate-400 space-y-1.5 text-center sm:text-left">
                    <p className="text-white font-bold text-sm">Partner with Herbert Mulondo Ministries</p>
                    <p>Scan with your phone camera to open the secure payment link.</p>
                    <p className="text-amber-400 font-semibold">Every seed sown advances the Gospel.</p>
                    <a
                      href="https://express.stitch.money/herbert-mulondo-ministries"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        try {
                          sessionStorage.setItem(STITCH_DONATION_KEY, String(Date.now()));
                        } catch {
                          // Private browsing may block storage; the thank-you still works via return URLs.
                        }
                      }}
                      className="mt-2 inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-300 active:scale-[0.99] transition-all shadow-md shadow-amber-400/20"
                    >
                      <span>Make a Donation</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Instant Online Giving Gateway */}
          <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="space-y-1">
              <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider">
                Secure Online Giving
              </span>
              <h2 className="text-2xl font-extrabold text-white">
                Partner With RCI
              </h2>
              <p className="text-xs text-slate-400">
                Give securely by card with Yoco. Card details are entered on Yoco&apos;s protected page — never on this website — and you return to RCI for your receipt. Bank EFT is also available.
              </p>
            </div>

            <div className="space-y-4 text-xs">
              <p className="text-slate-400">
                Choose how you would like to give. Enter your amount and details, then tap a giving button to go straight to Yoco's secure payment page.
              </p>

              {/* Amount Selection */}
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Amount (ZAR)</label>
                <div className="grid grid-cols-2 gap-2 mb-2 sm:grid-cols-4">
                  {['250', '500', '1000', '2500'].map((amt) => (
                    <button
                      type="button"
                      key={amt}
                      onClick={() => {
                        setGiveAmount(amt);
                        setGiveCustomAmount('');
                      }}
                      className={`py-2 rounded-xl border font-bold font-mono transition-all cursor-pointer ${
                        giveAmount === amt && !giveCustomAmount
                          ? 'bg-amber-400 text-slate-950 border-amber-400'
                          : 'bg-slate-950 border-slate-800 text-slate-300 hover:text-white'
                      }`}
                    >
                      R {amt}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  value={giveCustomAmount}
                  onChange={(e) => setGiveCustomAmount(e.target.value)}
                  placeholder="Or enter your own amount in Rands..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Donor Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    placeholder="Full name (optional)"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Email for Receipt</label>
                  <input
                    type="email"
                    value={donorEmail}
                    onChange={(e) => setDonorEmail(e.target.value)}
                    placeholder="Email (optional)"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Giving Type Buttons -> straight to Yoco */}
              <div>
                <label className="block font-semibold text-slate-300 mb-2">Give As</label>
                <div className="grid grid-cols-2 gap-3">
                  {['TITHE', 'OFFERING', 'SEED', 'PARTNER'].map((type) => (
                    <button
                      type="button"
                      key={type}
                      disabled={submitting}
                      onClick={() => startYocoCheckout(type)}
                      className={`py-4 rounded-2xl border font-black tracking-wide transition-all cursor-pointer disabled:opacity-60 ${
                        giveType === type
                          ? 'bg-amber-400 text-slate-950 border-amber-400 shadow-lg shadow-amber-400/20'
                          : 'bg-slate-950 border-slate-800 text-slate-200 hover:border-amber-400 hover:text-amber-300'
                      }`}
                    >
                      {submitting && giveType === type ? 'Preparing…' : type}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-[11px] text-slate-500">
                  TITHE, OFFERING, SEED or PARTNER will create your secure Yoco checkout using the amount and details above.
                </p>
              </div>

              {error && (
                <p role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">{error}</p>
              )}
            </div>
          </div>
        </div>

        {/* Back to Home CTA */}
        <div className="text-center pt-4 pb-8">
          <button
            onClick={onNavigateHome}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white transition-colors cursor-pointer p-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Main Church Homepage</span>
          </button>
        </div>
      </div>

      {checkout && (
        <CheckoutHandoffModal checkout={checkout} onClose={() => setCheckout(null)} />
      )}
    </div>
  );
};
