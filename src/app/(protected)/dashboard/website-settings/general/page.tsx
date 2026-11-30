'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  useGetWebsiteSettingsQuery,
  useUpdateWebsiteSettingMutation,
} from '@/lib/services/settings-api';
import { toast } from 'sonner';

export default function GeneralSettingsPage() {
  const { data, isLoading, isError } = useGetWebsiteSettingsQuery();
  const [updateWebsiteSetting, { isLoading: isSaving }] = useUpdateWebsiteSettingMutation();

  const settings = [
    ...(data?.data?.general ?? []),
    ...(data?.data?.branding ?? []),
    ...(data?.data?.contact ?? []),
    ...(data?.data?.maps ?? []),
  ];
  const siteNameField = settings.find((item) => item.key === 'site_name');
  const siteDescriptionField = settings.find((item) => item.key === 'site_description');

  const [siteName, setSiteName] = useState('');
  const [siteDescription, setSiteDescription] = useState('');

  useEffect(() => {
    if (siteNameField) setSiteName(siteNameField.value ?? '');
    if (siteDescriptionField) setSiteDescription(siteDescriptionField.value ?? '');
  }, [siteNameField, siteDescriptionField]);

  const handleSave = async () => {
    try {
      const response = await updateWebsiteSetting({
        values: {
          site_name: siteName,
          site_description: siteDescription,
        },
      }).unwrap();
      toast.success(response.message ?? 'تم تحديث الإعدادات بنجاح.');
    } catch {
      toast.error('تعذر حفظ الإعدادات. يرجى المحاولة مرة أخرى.');
    }
  };

  return (
    <div className="flex w-full flex-col gap-6 p-4 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-medium">الإعدادات العامة</h1>
        <p className="text-sm text-muted-foreground">
          إدارة اسم الموقع ووصفه.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>بيانات الموقع</CardTitle>
          <CardDescription>هذه القيم محملة من إعدادات لوحة الإدارة.</CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {isLoading ? (
            <p className="text-sm text-muted-foreground">جارٍ التحميل...</p>
          ) : isError ? (
            <p className="text-sm text-red-500">تعذر تحميل الإعدادات.</p>
          ) : (
            <>
              <div className="space-y-2">
                <label className="text-sm font-medium">اسم الموقع</label>
                <Input
                  value={siteName}
                  onChange={(e) => setSiteName(e.target.value)}
                  placeholder="AVORA"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">وصف الموقع</label>
                <textarea
                  value={siteDescription}
                  onChange={(e) => setSiteDescription(e.target.value)}
                  className="min-h-28 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none"
                  placeholder="منصة بطاقات رقمية"
                />
              </div>

              <Button type="button" onClick={handleSave} disabled={isSaving}>
                {isSaving ? 'جارٍ الحفظ...' : 'حفظ التغييرات'}
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
