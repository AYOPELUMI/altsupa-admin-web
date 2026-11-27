'use client';

import { useEffect, useState } from 'react';
import { Save, Loader2, Upload, Download, RotateCw } from 'lucide-react';
import { AppSetting, useGetAllSettingsApi } from './api/get-all-settings';
import { ConfigForm } from './components/ConfigForm';
import { useUpdateSettingsApi } from './api/update-settings';
import toast from 'react-hot-toast';
import { useUpdateCreditScoreMappingApi } from './api/update-credit_score_mapping';
import { UpdatePlatformFeePayload, useUpdatePlatformFeeApi } from './api/update-platform-fee';
import { PlatformFeeForm } from './components/PlatformFeeForm';
import { CreditCheckExpiryForm } from './components/CreditCheckExpiryForm';

type SettingValue = string | number | boolean;
type Setting = {
  key: string;
  label: string;
  type: 'boolean' | 'string' | 'number' | 'select';
  value: SettingValue;
  options?: string[]; // for select
  description?: string;
};

const DEFAULT_SETTINGS: Setting[] = [
  { key: 'maintenanceMode', label: 'Maintenance Mode', type: 'boolean', value: false, description: 'Put the system in maintenance mode' },
  { key: 'allowSelfService', label: 'Allow Self Service', type: 'boolean', value: true, description: 'Allow customers to perform self-service actions' },
  { key: 'defaultInterest', label: 'Default Markup Rate (%)', type: 'number', value: 9.5, description: 'Default Markup rate for products' },
  { key: 'currency', label: 'Default Currency', type: 'select', value: 'NGN', options: ['NGN', 'USD', 'EUR'], description: 'System default currency' },
  { key: 'supportEmail', label: 'Support Email', type: 'string', value: 'support@example.com', description: 'Contact email for support' }
];

const STORAGE_KEY = 'config_settings';

const DEFAULT_PLATFORM_FEE_SETTING: AppSetting = {
  id: -1,
  key: 'platform_fee',
  value: JSON.stringify({
    feeType: 'PERCENTAGE',
    value: 2.5,
    isActive: true,
  }),
  type: 'JSON',
  description: 'Configure the fee charged by the platform.',
  createdAt: new Date(0),
  updatedAt: new Date(0),
};

export default function SettingsPage() {
  const [settings, setSettings] = useState<Setting[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const allSettings = useGetAllSettingsApi({})
  const updateSettings = useUpdateSettingsApi()
  const updateCreditMapping = useUpdateCreditScoreMappingApi()
  const updatePlatformFee = useUpdatePlatformFeeApi()
  const appSettings = allSettings.data?.data ?? [];
  const platformFeeSetting =
    appSettings.find(
      (item) => item.key.toLowerCase().replace(/-/g, "_") === "platform_fee"
    ) ?? DEFAULT_PLATFORM_FEE_SETTING;
  const otherSettings = appSettings.filter(
    (item) => item.key.toLowerCase().replace(/-/g, "_") !== "platform_fee"
  );

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Setting[];
        // reconcile with defaults (add missing keys)
        const merged = DEFAULT_SETTINGS.map(def => {
          const found = parsed.find(p => p.key === def.key);
          return found ? { ...def, value: found.value } : def;
        });
        // include any custom keys from stored
        const extras = parsed.filter(p => !DEFAULT_SETTINGS.some(d => d.key === p.key));
        setSettings([...merged, ...extras]);
      } else {
        setSettings(DEFAULT_SETTINGS);
      }
    } catch (err) {
      setSettings(DEFAULT_SETTINGS);
    }
  }, []);

  const updateSetting = (key: string, value: SettingValue) => {
    setSettings(prev => prev.map(s => s.key === key ? { ...s, value } : s));
  };

  const handleSave = () => {
    setLoading(true);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      setMessage('Settings saved');
    } catch (err) {
      setMessage('Failed to save settings');
    }
    setTimeout(() => { setLoading(false); setTimeout(() => setMessage(null), 1500); }, 600);
  };

  const handleReset = () => {
    setSettings(DEFAULT_SETTINGS);
    setMessage('Reset to defaults');
  };

  const handleExport = () => {
    const data = JSON.stringify(settings, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'settings.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Setting[];
        setSettings(parsed);
        setMessage('Imported settings');
      } catch (err) {
        setMessage('Invalid settings file');
      }
    };
    reader.readAsText(file);
  };
  const handleSubmit = async (item: any, newValue: string) => {

    try {
      // Replace with your actual API call
      console.log('Updating item:', item.key, 'New value:', newValue)
      console.log({ newValue })
      if (item.key == "credit_score_mapping") {
        const res = await updateCreditMapping.mutateAsync(JSON.parse(newValue));
        console.log('Credit Score Mapping updated:', res);
        toast.success(`Credit Score Mapping updated successfully!`)
        allSettings.refetch()
        return;
      }
      if (item.key.toLowerCase().replace(/-/g, "_") === "platform_fee") {
        await updatePlatformFee.mutateAsync(JSON.parse(newValue) as UpdatePlatformFeePayload);
        toast.success(`Platform fee updated successfully!`)
        allSettings.refetch()
        return;
      }
      // Simulate API call
      await updateSettings.mutateAsync({ id: item.id, value: newValue })

      // Handle success - you might want to update the local state or refetch data
      toast.success(`${item.key} updated successfully!`)
      allSettings.refetch()

    } catch (error) {
      console.error('Error updating configuration:', error)
      toast.error(`Error updating ${item.key}`)
    } finally {
    }
  }

  const handlePlatformFeeSubmit = async (payload: UpdatePlatformFeePayload) => {
    try {
      await updatePlatformFee.mutateAsync(payload);
      toast.success("Platform fee updated successfully!");
      allSettings.refetch();
    } catch {
      toast.error("Failed to update platform fee");
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">System Settings</h1>
          <p className="text-gray-600">Manage global application settings</p>
        </div>
        {/* <div className="flex items-center gap-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="file" accept="application/json" onChange={(e) => handleImport(e.target.files?.[0] ?? null)} className="hidden" />
            <button className="flex items-center gap-2 px-3 py-2 bg-gray-100 rounded hover:bg-gray-200"><Upload size={16} /> Import</button>
          </label>
          <button onClick={handleExport} className="flex items-center gap-2 px-3 py-2 bg-gray-100 rounded hover:bg-gray-200"><Download size={16} /> Export</button>
          <button onClick={handleReset} className="flex items-center gap-2 px-3 py-2 bg-yellow-100 text-yellow-800 rounded hover:bg-yellow-200"><RotateCw size={16} /> Reset</button>
          <button onClick={handleSave} disabled={loading} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
            {loading ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />} Save
          </button>
        </div> */}
      </div>
      <PlatformFeeForm
        setting={platformFeeSetting}
        isLoading={updatePlatformFee.isPending || allSettings.isLoading}
        onSubmit={handlePlatformFeeSubmit}
      />
      <CreditCheckExpiryForm />
      {/*
      {message && <div className="p-3 bg-green-50 text-green-700 rounded">{message}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {settings.map((s) => (
          <div key={s.key} className="bg-white p-4 rounded shadow">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-medium">{s.label}</h3>
                  {s.description && <p className="text-xs text-gray-500">{s.description}</p>}
                </div>
                <div className="mt-2">
                  {s.type === 'boolean' && (
                    <label className="flex items-center gap-2">
                      <input type="checkbox" checked={Boolean(s.value)} onChange={(e) => updateSetting(s.key, e.target.checked)} />
                      <span className="text-sm text-gray-700">{s.value ? 'Enabled' : 'Disabled'}</span>
                    </label>
                  )}
                  {s.type === 'string' && (
                    <input value={String(s.value)} onChange={(e) => updateSetting(s.key, e.target.value)} className="mt-1 block w-full border rounded px-3 py-2" />
                  )}
                  {s.type === 'number' && (
                    <input type="number" value={Number(s.value)} onChange={(e) => updateSetting(s.key, Number(e.target.value))} className="mt-1 block w-full border rounded px-3 py-2" />
                  )}
                  {s.type === 'select' && (
                    <select value={String(s.value)} onChange={(e) => updateSetting(s.key, e.target.value)} className="mt-1 block w-full border rounded px-3 py-2">
                      {(s.options ?? []).map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div> */}
      <ConfigForm
        data={otherSettings}
        onSubmit={handleSubmit}
        isLoading={updateCreditMapping.isPending || updatePlatformFee.isPending || updateSettings.isPending || allSettings?.isLoading}
      />
    </div>
  );
}
