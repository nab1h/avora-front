'use client';

import { useEffect, useState } from 'react';
import { ExternalLink, MapPin, Save } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  useGetWebsiteSettingsQuery,
  useUpdateWebsiteSettingMutation,
} from '@/lib/services/settings-api';

const mapFields = [
  {
    key: 'google_maps_url',
    label: 'رابط خرائط Google',
    description: 'الرابط الذي يفتح موقعك في خرائط Google.',
    icon: MapPin,
  },
  {
    key: 'google_maps_embed_url',
    label: 'رابط تضمين خرائط Google',
    description: 'عنوان التضمين المستخدم لإظهار الخريطة في موقعك.',
    icon: ExternalLink,
  },
] as const;

export default function MapsSettingsPage() {
  const { data, isLoading, isError } = useGetWebsiteSettingsQuery();
  const [updateSettings, { isLoading: isSaving }] = useUpdateWebsiteSettingMutation();

  const maps = data?.data?.maps ?? [];
  const settings = [
    ...(data?.data?.general ?? []),
    ...(data?.data?.branding ?? []),
    ...(data?.data?.contact ?? []),
    ...maps,
  ];
  const siteName = settings.find((item) => item.key === 'site_name')?.value?.trim() ?? '';
  const mapsUrl = maps.find((item) => item.key === 'google_maps_url')?.value ?? '';
  const embedUrl = maps.find((item) => item.key === 'google_maps_embed_url')?.value ?? '';

  const [values, setValues] = useState<Record<string, string>>({});

  useEffect(() => {
    setValues({
      google_maps_url: mapsUrl,
      google_maps_embed_url: embedUrl,
    });
  }, [mapsUrl, embedUrl]);

  const handleSave = async () => {
    if (!siteName) {
      toast.error('أضف اسم الموقع في الإعدادات العامة قبل حفظ روابط الخريطة.');
      return;
    }

    try {
      const response = await updateSettings({
        values: {
          site_name: siteName,
          google_maps_url: values.google_maps_url ?? '',
          google_maps_embed_url: values.google_maps_embed_url ?? '',
        },
      }).unwrap();

      toast.success(response.message ?? 'تم تحديث روابط الخريطة بنجاح.');
    } catch (error) {
      const errorData =
        typeof error === 'object' && error !== null && 'data' in error
          ? error.data
          : null;
      const validationMessages =
        typeof errorData === 'object' && errorData !== null && 'errors' in errorData
          ? Object.values(errorData.errors as Record<string, string[]>).flat()
          : [];
      const message =
        validationMessages.join(' ') ||
        (typeof errorData === 'object' && errorData !== null && 'message' in errorData &&
        typeof errorData.message === 'string'
          ? errorData.message
          : 'تعذر حفظ روابط الخريطة. يرجى المحاولة مرة أخرى.');

      toast.error(message);
    }
  };

  return (
    <div className="flex w-full flex-col gap-6 p-4 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-medium">الخرائط</h1>
        <p className="text-sm text-muted-foreground">حدد روابط خرائط Google الظاهرة في موقعك.</p>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">جارٍ تحميل إعدادات الخريطة...</p>
      ) : isError ? (
        <p className="text-sm text-red-500">تعذر تحميل إعدادات الخريطة.</p>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            {mapFields.map(({ key, label, description, icon: Icon }) => (
              <Card key={key}>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="flex size-9 items-center justify-center rounded-md bg-muted">
                      <Icon className="size-4 text-muted-foreground" />
                    </div>
                    <div>
                      <CardTitle>{label}</CardTitle>
                      <CardDescription>{description}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Input
                    type="url"
                    value={values[key] ?? ''}
                    onChange={(event) => setValues((current) => ({ ...current, [key]: event.target.value }))}
                    placeholder="https://maps.google.com/..."
                  />
                </CardContent>
              </Card>
            ))}
          </div>
          <Button type="button" onClick={handleSave} disabled={isSaving}>
            <Save data-icon="inline-start" />
            {isSaving ? 'جارٍ الحفظ...' : 'حفظ روابط الخريطة'}
          </Button>
        </div>
      )}
    </div>
  );
}
