'use client';
import DashboardLayout from '@/components/dashboard-layout-component';
import Link from 'next/link';
import { useEffect, useState } from 'react';

type ResourceItem = {
  id: string;
  type: 'default' | 'custom';
  url?: string; // Add url for custom profiles
};


export default function Home() {
  const [resources, setResources] = useState<ResourceItem[]>([]);

  useEffect(() => {
    async function fetchResources() {
      // Fetch standard resources from /fhir/metadata
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/fhir/metadata`);
      const data = await res.json();
      const resourceList: ResourceItem[] =
        data.rest?.[0]?.resource?.map((r: any) => ({
          id: r.type,
          type: 'default',
        })) || [];

      // Fetch custom StructureDefinitions (only need their id)
      const customRes = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/fhir/StructureDefinition?type=Patient&derivation=constraint&kind=resource`
      );
      const customData = await customRes.json();
      const customIds: ResourceItem[] =
        customData.entry?.map((entry: any) => ({
          id: entry.resource?.id,
          type: 'custom',
          url: entry.resource?.url, // Add the canonical URL
        })).filter((item: ResourceItem) => !!item.id && !!item.url) || [];

      // Merge and deduplicate (custom overrides default if same id)
      const allMap = new Map<string, ResourceItem>();
      for (const item of resourceList) allMap.set(item.id, item);
      for (const item of customIds) allMap.set(item.id, item);
      setResources(Array.from(allMap.values()));
    }

    fetchResources();
  }, []);

  return (
    <>
      <div>
        Welcome to the Landing Page
      </div>
      {/* <div className="p-4">
        <h1 className="text-2xl font-bold mb-4">FHIR Resource Dashboard</h1>
        {visibleResources.length > 0 ? (
          <ul className="list-disc pl-6">
            {visibleResources.map((res) => (
              <li key={res.id}>
                <Link
                  href={
                    res.type === 'custom'
                      ? `/${res.id}?type=custom&url=${encodeURIComponent(res.url!)}`
                      : `/${res.id}?type=default`
                  }
                >
                  {res.id}
                  {res.type === 'custom' && (
                    <span className="ml-2 text-xs text-blue-600">(custom profile)</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p>Loading resource types...</p>
        )}
      </div> */}
    </>
  );
}