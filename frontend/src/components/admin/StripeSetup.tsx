import React, { useState } from 'react';
import { CreditCard, Settings, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useIsStripeConfigured, useSetStripeConfiguration } from '../../hooks/useQueries';

const COUNTRY_OPTIONS = [
  { code: 'US', name: 'United States' },
  { code: 'CA', name: 'Canada' },
  { code: 'GB', name: 'United Kingdom' },
  { code: 'AU', name: 'Australia' },
  { code: 'IN', name: 'India' },
  { code: 'DE', name: 'Germany' },
  { code: 'FR', name: 'France' },
  { code: 'SG', name: 'Singapore' },
  { code: 'AE', name: 'UAE' },
];

export default function StripeSetup() {
  const { data: isConfigured, isLoading } = useIsStripeConfigured();
  const setConfig = useSetStripeConfiguration();
  const [open, setOpen] = useState(false);
  const [secretKey, setSecretKey] = useState('');
  const [selectedCountries, setSelectedCountries] = useState<string[]>(['US', 'CA', 'GB', 'IN']);

  const toggleCountry = (code: string) => {
    setSelectedCountries(prev =>
      prev.includes(code) ? prev.filter(c => c !== code) : [...prev, code]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!secretKey.trim() || selectedCountries.length === 0) return;
    await setConfig.mutateAsync({
      secretKey: secretKey.trim(),
      allowedCountries: selectedCountries,
    });
    setOpen(false);
    setSecretKey('');
  };

  if (isLoading) return null;

  return (
    <>
      <Button
        size="sm"
        variant="outline"
        className="gap-2 flex-shrink-0"
        onClick={() => setOpen(true)}
      >
        <Settings className="h-4 w-4" />
        {isConfigured ? 'Update Stripe' : 'Configure Stripe'}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-2 mb-1">
              <CreditCard className="h-5 w-5 text-primary" />
              <DialogTitle>Configure Stripe Payments</DialogTitle>
            </div>
            <DialogDescription>
              {isConfigured
                ? 'Update your Stripe configuration to change payment settings.'
                : 'Set up Stripe to enable payments on the platform.'}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            <div className="space-y-2">
              <Label>Stripe Secret Key</Label>
              <Input
                type="password"
                placeholder="sk_live_... or sk_test_..."
                value={secretKey}
                onChange={(e) => setSecretKey(e.target.value)}
                required
              />
              <p className="text-xs text-muted-foreground">
                Find your secret key in the Stripe Dashboard under Developers → API Keys.
              </p>
            </div>

            <div className="space-y-2">
              <Label>Allowed Countries</Label>
              <div className="grid grid-cols-3 gap-2 max-h-40 overflow-y-auto">
                {COUNTRY_OPTIONS.map((country) => (
                  <button
                    key={country.code}
                    type="button"
                    onClick={() => toggleCountry(country.code)}
                    className={`px-2 py-1.5 text-xs font-medium rounded border transition-colors text-left ${
                      selectedCountries.includes(country.code)
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'border-border hover:border-primary'
                    }`}
                  >
                    {country.code} — {country.name}
                  </button>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                {selectedCountries.length} countries selected
              </p>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={setConfig.isPending || !secretKey.trim() || selectedCountries.length === 0}
              >
                {setConfig.isPending ? 'Saving...' : 'Save Configuration'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
