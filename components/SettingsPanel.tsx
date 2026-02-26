'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, X } from 'lucide-react';

interface Setting {
  key: string;
  value: string;
}

const SettingsPanel = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [settings, setSettings] = useState<Setting[]>([]);

  useEffect(() => {
    if (isOpen) {
      const fetchSettings = async () => {
        const res = await fetch('/api/settings');
        const data = await res.json();
        setSettings(data);
      };
      fetchSettings();
    }
  }, [isOpen]);

  const handleSettingChange = async (key: string, value: string) => {
    const updatedSettings = settings.map(s => s.key === key ? { ...s, value } : s);
    setSettings(updatedSettings);

    await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, value }),
    });
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)} 
        className="fixed bottom-4 right-4 bg-cyan-500 text-white p-3 rounded-full shadow-lg hover:bg-cyan-600 transition-colors z-50"
      >
        <Settings size={24} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed top-0 right-0 h-full w-full max-w-sm bg-gray-900/90 backdrop-blur-sm border-l border-cyan-800/50 shadow-2xl z-50 p-6"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-cyan-400">Settings</h2>
              <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-white">
                <X size={24} />
              </button>
            </div>
            
            <div className="space-y-6">
              {
                settings.map(setting => (
                  <div key={setting.key}>
                    <label htmlFor={setting.key} className="block text-sm font-medium text-gray-400 mb-1 capitalize">
                      {setting.key.replace(/_/g, ' ')}
                    </label>
                    <input 
                      type="text" 
                      id={setting.key} 
                      value={setting.value} 
                      onChange={(e) => handleSettingChange(setting.key, e.target.value)}
                      className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    />
                  </div>
                ))
              }
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default SettingsPanel;
