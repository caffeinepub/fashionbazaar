import React, { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Store, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useRegisterAsSeller, useSaveCallerUserProfile, useGetCallerUserProfile } from '../../hooks/useQueries';
import { toast } from 'sonner';

export default function SellerRegistration() {
  const navigate = useNavigate();
  const { data: profile } = useGetCallerUserProfile();
  const registerAsSeller = useRegisterAsSeller();
  const saveProfile = useSaveCallerUserProfile();

  const [form, setForm] = useState({
    businessName: '',
    contactEmail: profile?.email || '',
    businessAddress: '',
    idDocumentType: 'passport',
    idDocumentNumber: '',
    description: '',
  });

  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.businessName || !form.contactEmail || !form.businessAddress || !form.idDocumentNumber) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      // Update profile with seller role
      await saveProfile.mutateAsync({
        name: profile?.name || form.businessName,
        email: form.contactEmail,
        role: 'seller',
      });
      // Register as seller (creates KYC submission)
      await registerAsSeller.mutateAsync();
      setSubmitted(true);
    } catch (err) {
      // Error handled by mutation
    }
  };

  if (submitted || profile?.role === 'seller') {
    return (
      <div className="max-w-lg mx-auto py-16 px-4 text-center">
        <div className="w-20 h-20 bg-warning/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <Clock className="h-10 w-10 text-warning" />
        </div>
        <h2 className="font-display font-bold text-2xl mb-3">Registration Submitted!</h2>
        <p className="text-muted-foreground mb-6">
          Your seller registration is pending admin approval. You'll be notified once approved.
        </p>
        <div className="bg-secondary rounded-xl p-5 text-left space-y-3 mb-6">
          <div className="flex items-center gap-2 text-sm">
            <CheckCircle className="h-4 w-4 text-success" />
            <span>KYC information submitted</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Clock className="h-4 w-4 text-warning" />
            <span>Awaiting admin review (1-2 business days)</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <AlertCircle className="h-4 w-4" />
            <span>You'll receive access to the seller dashboard upon approval</span>
          </div>
        </div>
        <Button onClick={() => navigate({ to: '/buyer/home' })}>
          Continue as Buyer
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-8 px-4 animate-fade-in">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
          <Store className="h-6 w-6 text-primary-foreground" />
        </div>
        <div>
          <h1 className="font-display font-bold text-2xl">Become a Seller</h1>
          <p className="text-muted-foreground text-sm">Register your business and start selling on FashionBazaar</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-card rounded-xl shadow-card p-6 space-y-4">
          <h2 className="font-semibold text-foreground">Business Information</h2>

          <div className="space-y-2">
            <Label>Business Name <span className="text-destructive">*</span></Label>
            <Input
              placeholder="Your Business Name"
              value={form.businessName}
              onChange={(e) => setForm(prev => ({ ...prev, businessName: e.target.value }))}
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Contact Email <span className="text-destructive">*</span></Label>
            <Input
              type="email"
              placeholder="business@example.com"
              value={form.contactEmail}
              onChange={(e) => setForm(prev => ({ ...prev, contactEmail: e.target.value }))}
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Business Address <span className="text-destructive">*</span></Label>
            <Textarea
              placeholder="Full business address"
              value={form.businessAddress}
              onChange={(e) => setForm(prev => ({ ...prev, businessAddress: e.target.value }))}
              rows={3}
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Business Description</Label>
            <Textarea
              placeholder="Tell us about your business and the products you sell"
              value={form.description}
              onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))}
              rows={3}
            />
          </div>
        </div>

        <div className="bg-card rounded-xl shadow-card p-6 space-y-4">
          <h2 className="font-semibold text-foreground">KYC Verification</h2>

          <div className="space-y-2">
            <Label>ID Document Type <span className="text-destructive">*</span></Label>
            <Select
              value={form.idDocumentType}
              onValueChange={(v) => setForm(prev => ({ ...prev, idDocumentType: v }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="passport">Passport</SelectItem>
                <SelectItem value="national_id">National ID</SelectItem>
                <SelectItem value="driving_license">Driving License</SelectItem>
                <SelectItem value="business_registration">Business Registration</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Document Number <span className="text-destructive">*</span></Label>
            <Input
              placeholder="Enter document number"
              value={form.idDocumentNumber}
              onChange={(e) => setForm(prev => ({ ...prev, idDocumentNumber: e.target.value }))}
              required
            />
          </div>

          <div className="bg-secondary rounded-lg p-4 text-sm text-muted-foreground">
            <AlertCircle className="h-4 w-4 inline mr-2" />
            Your KYC information will be reviewed by our admin team within 1-2 business days.
          </div>
        </div>

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={registerAsSeller.isPending || saveProfile.isPending}
        >
          {(registerAsSeller.isPending || saveProfile.isPending) ? 'Submitting...' : 'Submit Registration'}
        </Button>
      </form>
    </div>
  );
}
