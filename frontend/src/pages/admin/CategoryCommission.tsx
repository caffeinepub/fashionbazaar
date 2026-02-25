import React, { useState } from 'react';
import { Tag, Info } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

const DEFAULT_CATEGORIES = [
  { name: "Women's Fashion", slug: 'women', commission: 15 },
  { name: "Men's Fashion", slug: 'men', commission: 12 },
  { name: 'Kids Wear', slug: 'kids', commission: 12 },
  { name: 'Footwear', slug: 'footwear', commission: 10 },
  { name: 'Accessories', slug: 'accessories', commission: 18 },
];

export default function CategoryCommission() {
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);

  const handleCommissionChange = (slug: string, value: string) => {
    const num = parseInt(value);
    if (isNaN(num) || num < 0 || num > 30) return;
    setCategories(prev => prev.map(c => c.slug === slug ? { ...c, commission: num } : c));
  };

  const handleSave = () => {
    toast.success('Commission rates saved!');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display font-bold text-2xl text-foreground">Categories & Commission</h1>
        <p className="text-muted-foreground text-sm mt-1">Manage product categories and commission rates</p>
      </div>

      <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 flex items-start gap-3">
        <Info className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-foreground">Commission Structure</p>
          <p className="text-sm text-muted-foreground mt-1">
            Commission rates are applied per order. Sellers receive their earnings minus the platform commission.
            Rates must be between 0% and 30%.
          </p>
        </div>
      </div>

      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Tag className="h-4 w-4" />
            Category Commission Rates
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {categories.map((cat) => (
              <div key={cat.slug} className="flex items-center justify-between gap-4 p-3 bg-secondary rounded-lg">
                <div className="flex-1">
                  <p className="font-medium text-sm text-foreground">{cat.name}</p>
                  <p className="text-xs text-muted-foreground capitalize">Category: {cat.slug}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    min="0"
                    max="30"
                    value={cat.commission}
                    onChange={(e) => handleCommissionChange(cat.slug, e.target.value)}
                    className="w-20 h-8 text-sm text-center"
                  />
                  <span className="text-sm text-muted-foreground">%</span>
                </div>
              </div>
            ))}
          </div>
          <Button className="mt-5 w-full" onClick={handleSave}>
            Save Commission Rates
          </Button>
        </CardContent>
      </Card>

      {/* Category Summary */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="text-base">Category Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {categories.map((cat) => (
              <div key={cat.slug} className="text-center p-4 bg-secondary rounded-xl">
                <p className="font-display font-bold text-2xl text-primary">{cat.commission}%</p>
                <p className="text-xs text-muted-foreground mt-1">{cat.name}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
