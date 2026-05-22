import { useStore } from '../../store/StoreContext';
import { ChefHat } from 'lucide-react';

export default function SettingsView() {
  const { settings, updateSettings } = useStore();

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Podešavanja</h2>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b bg-gray-50">
          <h3 className="font-semibold text-sm text-gray-800">Šank / Kuhinja</h3>
        </div>
        <div className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                <ChefHat size={16} className="text-gray-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Prikaz Šank / Kuhinja</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {settings.sankEnabled
                    ? 'Ture se šalju u Šank / Kuhinju i prikazuju u aktivnom redu'
                    : 'Ture ostaju samo na stolu, ne šalju se u Šank / Kuhinju'}
                </p>
              </div>
            </div>
            <button
              onClick={() => updateSettings({ sankEnabled: !settings.sankEnabled })}
              className={`relative w-11 h-6 rounded-full transition-colors ${settings.sankEnabled ? 'bg-green-500' : 'bg-gray-300'}`}
            >
              <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${settings.sankEnabled ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4 bg-gray-50 border border-gray-200 rounded-xl p-4">
        <p className="text-xs text-gray-500 text-center">
          Ostala podešavanja (korisnici, fiskalna kasa, kartično plaćanje) biće dostupna u sledećoj verziji.
        </p>
      </div>
    </div>
  );
}
