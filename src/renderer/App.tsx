import React, { useState, useEffect, useRef, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
// Lazy-load heavy emoji picker to reduce initial bundle size
const EmojiPicker = React.lazy(() => import('@emoji-mart/react'));
import { SettingSection } from '../components/SettingSection';
import { SettingItem } from '../components/SettingItem';
import { SearchableSelect } from '../components/ui/SearchableSelect';
import { ThemeSettings } from '../components/theme/ThemeSettings';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { GoogleAIProvider, GOOGLE_AI_MODELS } from '../ai/providers';
import { Checkbox } from '../components/ui/checkbox';
import CustomSwitch from '../components/ui/CustomSwitch';
import { Settings, Smile, X, Plus, Edit2, Edit3, Trash2, Minus, Paperclip, CheckSquare, Upload } from 'lucide-react';
import type { Settings as AppSettings, CustomAvatar, DefaultAvatar } from '../types';
import type { TaskyTask, TaskyTaskSchema } from '../types/task';
import { TasksTab } from '../components/tasks/TasksTab';
import { ApplicationsTab } from '../components/apps/ApplicationsTab';
import LocationDateTime from '../components/ui/LocationDateTime';
import '../types/css.d.ts';

// Build a list of IANA timezones (fallback) if Intl doesn't expose them
const IANA_TIMEZONES: string[] = [
  'UTC', 'Etc/UTC', 'Europe/London', 'Europe/Paris', 'Europe/Berlin', 'Europe/Madrid', 'Europe/Rome', 'Europe/Amsterdam', 'Europe/Brussels', 'Europe/Zurich', 'Europe/Stockholm', 'Europe/Oslo', 'Europe/Copenhagen', 'Europe/Warsaw', 'Europe/Prague', 'Europe/Vienna', 'Europe/Budapest', 'Europe/Athens', 'Europe/Helsinki', 'Europe/Kiev', 'Europe/Istanbul', 'Europe/Moscow',
  'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles', 'America/Phoenix', 'America/Anchorage', 'America/Halifax', 'America/St_Johns', 'America/Toronto', 'America/Vancouver', 'America/Mexico_City', 'America/Bogota', 'America/Lima', 'America/Sao_Paulo', 'America/Argentina/Buenos_Aires',
  'Asia/Tokyo', 'Asia/Seoul', 'Asia/Shanghai', 'Asia/Hong_Kong', 'Asia/Singapore', 'Asia/Taipei', 'Asia/Bangkok', 'Asia/Jakarta', 'Asia/Kuala_Lumpur', 'Asia/Manila', 'Asia/Colombo', 'Asia/Kolkata', 'Asia/Dubai', 'Asia/Riyadh', 'Asia/Jerusalem',
  'Australia/Sydney', 'Australia/Melbourne', 'Australia/Brisbane', 'Australia/Perth', 'Pacific/Auckland', 'Pacific/Honolulu',
  'Africa/Cairo', 'Africa/Johannesburg', 'Africa/Nairobi'
];

function getSystemTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return 'UTC';
  }
}

function getAllTimezones(): string[] {
  // Some environments expose supportedValuesOf
  // @ts-ignore
  if (Intl.supportedValuesOf) {
    try {
      // @ts-ignore
      const list = Intl.supportedValuesOf('timeZone');
      if (Array.isArray(list) && list.length) return list as string[];
    } catch { }
  }
  return IANA_TIMEZONES;
}

// Component Props Interfaces

interface SettingsTabProps {
  settings: AppSettings;
  onSettingChange: (key: keyof AppSettings, value: any) => void;
}
interface AvatarTabProps {
  selectedAvatar: string;
  onAvatarChange: (avatarName: string) => void;
}





// TaskyAvatarImage Component - displays the Tasky mascot image
const TaskyAvatarImage = () => {
  const [imageSrc, setImageSrc] = useState(null);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    const loadTaskyImage = async () => {
      try {
        const dataUrl = await window.electronAPI.invoke('get-tasky-avatar-data-url');
        if (dataUrl) {
          setImageSrc(dataUrl);
        } else {
          setImageError(true);
        }
      } catch (error) {
        console.error('Failed to load Tasky avatar image:', error);
        setImageError(true);
      }
    };

    loadTaskyImage();
  }, []);

  if (imageError || !imageSrc) {
    return <span className="text-3xl">🎯</span>;
  }

  return (
    <div className="w-12 h-12 flex items-center justify-center">
      <img
        src={imageSrc}
        alt="Tasky"
        className="w-10 h-10 object-cover rounded-lg"
        onError={() => setImageError(true)}
      />
    </div>
  );
};



// Settings Tab Component
const SettingsTab: React.FC<SettingsTabProps> = ({ settings, onSettingChange }) => {
  const [llmTesting, setLlmTesting] = useState(false);
  const [llmTestStatus, setLlmTestStatus] = useState<null | { ok: boolean; message: string }>(null);

  // Get available models for the current provider (only used for Google now)
  const getAvailableModels = (provider: string) => {
    const normalizedProvider = provider.toLowerCase();

    if (normalizedProvider === 'google') {
      // Get models from exported constant
      return GOOGLE_AI_MODELS.map(model => ({
        value: model,
        label: model
          .replace('gemini-', 'Gemini ')
          .replace('-', ' ')
          .replace(/\b\w/g, l => l.toUpperCase())
      }));
    }

    return [];
  };

  const [openRouterModels, setOpenRouterModels] = useState<{ value: string; label: string }[]>([]);
  const [fetchingModels, setFetchingModels] = useState(false);

  useEffect(() => {
    if (settings.llmProvider === 'openrouter' && settings.llmApiKey) {
      const timer = setTimeout(async () => {
        setFetchingModels(true);
        try {
          const models = await window.electronAPI.getOpenRouterModels(settings.llmApiKey || '');
          if (models && models.length > 0) {
            setOpenRouterModels(models.map((m: any) => ({ value: m.id, label: m.name })));
          } else {
            setOpenRouterModels([]);
          }
        } catch (error) {
          console.error('Failed to fetch OpenRouter models:', error);
          setOpenRouterModels([]);
        } finally {
          setFetchingModels(false);
        }
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [settings.llmProvider, settings.llmApiKey]);



  const testAIProvider = async () => {
    setLlmTesting(true);
    setLlmTestStatus(null);
    const provider = String(settings.llmProvider || 'google').toLowerCase();
    try {
      if (provider === 'google') {
        const key = (settings.llmApiKey || '').trim();
        if (!key) {
          throw new Error('Enter an API key first.');
        }

        // Use the actual selected model from settings
        let modelId = String(settings.llmModel || 'gemini-1.5-flash');

        // Use the actual GOOGLE_AI_MODELS array
        const availableGoogleModels = GOOGLE_AI_MODELS;

        // Check if current model is available, if not, force update to first available model
        if (!availableGoogleModels.includes(modelId)) {
          const firstModel = availableGoogleModels[0];
          console.warn(`Model "${modelId}" is no longer available. Switching to ${firstModel}.`);
          modelId = firstModel;
          // Update the settings to the new model
          if (onSettingChange) {
            onSettingChange('llmModel', modelId);
          }
        }

        console.log('Testing Google AI with model:', modelId);

        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent?key=${key}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            contents: [{
              parts: [{ text: 'Hello' }]
            }],
            generationConfig: {
              maxOutputTokens: 10
            }
          })
        });

        console.log('Google AI test response status:', res.status, res.statusText);

        if (res.ok) {
          const responseData = await res.json();
          console.log('Google AI test response:', responseData);
          setLlmTestStatus({ ok: true, message: 'Google AI' });
        } else {
          const j = await res.json().catch(() => ({} as any));
          console.error('Google AI test failed:', j);
          const err = (j && j.error && j.error.message) ? j.error.message : `${res.status} ${res.statusText}`;
          setLlmTestStatus({ ok: false, message: `Google AI - ${err}` });
        }
      } else if (provider === 'openrouter') {
        const key = (settings.llmApiKey || '').trim();
        if (!key) throw new Error('Enter an OpenRouter API key first.');

        // Use IPC to fetch models as validation (avoids CORS issues)
        const models = await window.electronAPI.getOpenRouterModels(key);

        if (models && models.length > 0) {
          setLlmTestStatus({ ok: true, message: 'OpenRouter (Key Valid)' });
        } else {
          try {
            // Fallback: try raw fetch if IPC returns empty (e.g. key has no access to paid models but is valid?)
            // Actually if IPC fails it usually returns empty array.
            // Let's assume empty array == invalid key or network error.
            throw new Error('Failed to fetch models or invalid key.');
          } catch (e: any) {
            throw new Error(e.message || 'Invalid API Key');
          }
        }
      } else {
        const baseURL = (settings.llmBaseUrl || 'http://localhost:1234/v1').trim();
        const url = baseURL.replace(/\/$/, '') + '/models';
        const res = await fetch(url, { method: 'GET' });
        if (res.ok) {
          const j = await res.json().catch(() => ({} as any));
          const models = (j && (j.data || j.models)) || j;
          let count = 0;
          if (Array.isArray(models)) count = models.length;
          else if (models && Array.isArray(models.data)) count = models.data.length;
          setLlmTestStatus({ ok: true, message: 'Custom' });
        } else {
          setLlmTestStatus({ ok: false, message: 'Custom' });
        }
      }
    } catch (e: any) {
      console.error('AI Provider test error:', e);
      setLlmTestStatus({ ok: false, message: `${provider === 'google' ? 'Google AI' : 'LM Studio'} - ${e.message}` });
    } finally {
      setLlmTesting(false);
    }
  };
  return (
    <div className="space-y-8 h-full">
      <div className="pb-2">
        <Card className="bg-card border-border/30 shadow-2xl card rounded-3xl backdrop-blur-sm max-w-5xl mx-auto">
          <CardContent className="space-y-6 p-8">


            <SettingSection title="Desktop Avatar" icon="🤖">
              <div className="grid gap-3 md:grid-cols-2">
                <SettingItem
                  icon="🤖"
                  title="Desktop Companion"
                  description="Show/Hide your Avatar "
                  type="switch"
                  value={settings.enableAssistant}
                  onChange={(checked) => onSettingChange('enableAssistant', checked)}
                />
                <SettingItem
                  icon="🔓"
                  title="Enable Dragging"
                  description="Allow dragging the assistant"
                  type="switch"
                  value={settings.enableDragging}
                  onChange={(checked) => onSettingChange('enableDragging', checked)}
                />
                <SettingItem
                  icon="✨"
                  title="Avatar Animations"
                  description="Enable bouncing and hover animations for your companion"
                  type="switch"
                  value={settings.enableAnimation}
                  onChange={(checked) => onSettingChange('enableAnimation', checked)}
                />
                <SettingItem
                  icon="📌"
                  title="Desktop Layer"
                  description="Pin Avatar above or below other windows"
                  type="switch"
                  value={settings.assistantLayer === 'below'}
                  onChange={(checked) => onSettingChange('assistantLayer', checked ? 'below' : 'above')}
                />
              </div>
            </SettingSection>

            <SettingSection title="System" icon="⚙️">
              <div className="grid gap-3 md:grid-cols-2">
                <SettingItem
                  icon="⚡"
                  title="Auto Start"
                  description="Launch Tasky automatically when Windows starts"
                  type="switch"
                  value={settings.autoStart}
                  onChange={(checked) => onSettingChange('autoStart', checked)}
                />
                <SettingItem
                  icon="🕐"
                  title="Time Format"
                  description="Choose between 12-hour and 24-hour time display"
                  type="switch"
                  value={settings.timeFormat === '24h'}
                  onChange={(checked) => onSettingChange('timeFormat', checked ? '24h' : '12h')}
                />
                <SettingItem
                  icon="🌍"
                  title="Timezone"
                  description="Set the timezone used for reminders"
                  type="select"
                  value={settings.timezone || getSystemTimezone()}
                  options={getAllTimezones().map(tz => ({ value: tz, label: tz }))}
                  onChange={(tz) => onSettingChange('timezone', tz)}
                  controlClassName="max-w-[240px]"
                />
              </div>
            </SettingSection>

            <SettingSection title="AI Providers" icon="🤖">
              <div className="grid gap-3 md:grid-cols-2">
                <SettingItem
                  icon="🏷️"
                  title="Provider"
                  description="Choose the AI provider to use across the app"
                  type="select"
                  value={settings.llmProvider || 'google'}
                  options={[
                    { value: 'google', label: 'Google AI' },
                    { value: 'openrouter', label: 'OpenRouter' },
                    { value: 'lmstudio', label: 'LM Studio' },
                  ]}
                  onChange={(val) => {
                    console.log(`[App] Provider changed to: ${val}`);
                    onSettingChange('llmProvider', val);
                    // Auto-set appropriate default model for each provider
                    if (val === 'google') {
                      onSettingChange('llmModel', 'gemini-1.5-flash');
                    } else if (val === 'openrouter') {
                      onSettingChange('llmModel', 'meta-llama/llama-3.3-70b-instruct');
                    } else if (val === 'lmstudio') {
                      onSettingChange('llmModel', 'llama-3.2-1b-instruct');
                    }
                  }}
                />

                {/* Model selector: use select for Google; show LM Studio models for LM Studio */}
                {['google'].includes(String(settings.llmProvider || 'google').toLowerCase()) ? (
                  <div className="md:col-span-2">
                    <SettingItem
                      icon="🧠"
                      title="Model"
                      description="Choose a suggested model for the selected provider"
                      type="select"
                      value={settings.llmModel || 'gemini-1.5-flash'}
                      options={(() => {
                        // Get models dynamically from AI providers
                        const availableModels = getAvailableModels(settings.llmProvider || 'google');
                        if (availableModels.length > 0) {
                          return availableModels;
                        }

                        // Fallback for Google AI models
                        return [
                          { value: 'gemini-1.5-flash', label: 'Gemini 1.5 Flash' },
                          { value: 'gemini-2.0-flash-exp', label: 'Gemini 2.0 Flash (Experimental)' },
                          { value: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro' },
                          { value: 'gemini-1.5-flash-latest', label: 'Gemini 1.5 Flash Latest' },
                        ];
                      })()}
                      onChange={(val) => onSettingChange('llmModel', val)}
                    />
                  </div>
                ) : settings.llmProvider === 'lmstudio' ? (
                  <div className="md:col-span-2 space-y-4">
                    <div className="flex flex-col gap-2 py-2 px-4 rounded-xl hover:bg-muted/30 transition-colors duration-200">
                      <Label className="text-sm">API Identifier</Label>
                      <Input
                        type="text"
                        placeholder="llama-3.2-1b-instruct"
                        value={settings.llmModel || ''}
                        onChange={(e) => onSettingChange('llmModel', e.target.value)}
                      />
                      <span className="text-[11px] text-muted-foreground">
                        The exact model identifier shown in LM Studio (e.g., llama-3.2-1b-instruct)
                      </span>
                    </div>

                    <div className="flex flex-col gap-2 py-2 px-4 rounded-xl hover:bg-muted/30 transition-colors duration-200">
                      <Label className="text-sm">Local Server</Label>
                      <Input
                        type="text"
                        placeholder="http://127.0.0.1:1234"
                        value={settings.llmBaseUrl || ''}
                        onChange={(e) => onSettingChange('llmBaseUrl', e.target.value)}
                      />
                      <span className="text-[11px] text-muted-foreground">
                        LM Studio server address (default: http://127.0.0.1:1234)
                      </span>
                    </div>
                  </div>
                ) : settings.llmProvider === 'openrouter' ? (
                  <div className="md:col-span-2 space-y-4">
                    <div className="relative flex items-center gap-2">
                      <div className="flex-grow">
                        <SettingItem
                          icon="🧠"
                          title="Model"
                          description={fetchingModels ? "Fetching models..." : "Choose a model from OpenRouter"}
                          type="custom"
                          value={settings.llmModel || ''}
                          options={[]}
                          customComponent={
                            <div className="w-full max-w-[400px]">
                              <SearchableSelect
                                value={settings.llmModel || ''}
                                onChange={(val) => onSettingChange('llmModel', val)}
                                options={openRouterModels}
                                placeholder="Select a model..."
                                disabled={fetchingModels}
                              />
                            </div>
                          }
                          onChange={(val) => onSettingChange('llmModel', val)}
                        />
                      </div>


                    </div>
                    {openRouterModels.length === 0 && settings.llmApiKey && !fetchingModels && (
                      <div className="px-4 text-xs text-yellow-500">
                        No compatible models found. Please Check your API Key.
                      </div>
                    )}
                  </div>
                ) : (
                  null
                )}

                {/* API Key for Google and OpenRouter */}
                {(settings.llmProvider === 'google' || settings.llmProvider === 'openrouter') && (
                  <div className="flex flex-col gap-2 py-2 px-4 rounded-xl hover:bg-muted/30 transition-colors duration-200">
                    <Label className="text-sm">API Key</Label>
                    <Input
                      type="password"
                      placeholder="Enter API key"
                      value={settings.llmApiKey || ''}
                      onChange={(e) => onSettingChange('llmApiKey', e.target.value)}
                    />
                    <span className="text-[11px] text-muted-foreground">
                      Stored locally.
                    </span>
                  </div>
                )}

                <div className="md:col-span-2 flex items-center gap-3 py-2 px-4 rounded-xl hover:bg-muted/30 transition-colors duration-200">
                  <Button
                    onClick={testAIProvider}
                    disabled={llmTesting}
                    className="rounded-xl text-button-foreground hover:opacity-90 transition-opacity"
                    style={{ backgroundColor: 'hsl(var(--button))' }}
                  >
                    {llmTesting ? 'Testing…' : 'Test Connection'}
                  </Button>
                  {llmTestStatus && (
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-semibold ${llmTestStatus.ok ? 'text-green-500' : 'text-red-500'}`}>
                        {llmTestStatus.ok ? '✓ Pass' : '✗ Failed'}
                      </span>
                      {!llmTestStatus.ok && llmTestStatus.message.toLowerCase().includes('google') && (
                        <a
                          href={settings.llmProvider === 'google' ? "https://aistudio.google.com/app/apikey" : "https://openrouter.ai/keys"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-blue-400 hover:text-blue-300 underline"
                        >
                          Get API Key
                        </a>
                      )}
                    </div>
                  )}
                </div>

                {false && null}
              </div>
            </SettingSection>

            {/* Dynamic Theme Settings */}
            <ThemeSettings
              settings={settings}
              onSettingChange={onSettingChange}
            />


          </CardContent>
        </Card>
      </div>
    </div>
  );
};

// Avatar Tab Component
const AvatarTab: React.FC<AvatarTabProps> = ({ selectedAvatar, onAvatarChange }) => {
  const [customAvatars, setCustomAvatars] = useState<CustomAvatar[]>([]);
  const [avatarDataUrls, setAvatarDataUrls] = useState<Record<string, string>>({});

  const defaultAvatars: DefaultAvatar[] = [
    { name: 'Tasky', label: '🎯 Tasky', description: 'Your intelligent task assistant', type: 'default' }
  ];

  // Load custom avatars on component mount
  useEffect(() => {
    loadCustomAvatars();
  }, []);

  const loadCustomAvatars = async () => {
    try {
      const savedCustomAvatars = await window.electronAPI.getSetting('customAvatars');
      console.log('📋 Loaded custom avatars from storage:', savedCustomAvatars);

      if (savedCustomAvatars && Array.isArray(savedCustomAvatars)) {
        // Clean up old descriptions and ensure consistent format
        const cleanedAvatars: CustomAvatar[] = savedCustomAvatars.map(avatar => ({
          ...avatar,
          type: 'custom' as const,
          description: avatar.description === 'Custom uploaded image' ? '' : (avatar.description || '')
        }));
        setCustomAvatars(cleanedAvatars);

        // Load data URLs for all custom avatars
        const dataUrlPromises = cleanedAvatars.map(async (avatar) => {
          if (avatar.filePath) {
            console.log('🖼️ Loading avatar data URL for:', avatar.name, 'from path:', avatar.filePath);
            const dataUrl = await window.electronAPI.getAvatarDataUrl(avatar.filePath);
            console.log('📸 Got data URL for', avatar.name, ':', dataUrl ? 'SUCCESS' : 'FAILED');
            return { name: avatar.name, dataUrl };
          }
          return { name: avatar.name, dataUrl: null };
        });

        const dataUrlResults = await Promise.all(dataUrlPromises);
        const newDataUrls: Record<string, string> = {};
        dataUrlResults.forEach(result => {
          if (result.dataUrl) {
            newDataUrls[result.name] = result.dataUrl;
          }
        });
        console.log('🎯 Final avatar data URLs:', newDataUrls);
        setAvatarDataUrls(newDataUrls);

        // Save the cleaned version back to storage
        if (JSON.stringify(cleanedAvatars) !== JSON.stringify(savedCustomAvatars)) {
          window.electronAPI.setSetting('customAvatars', cleanedAvatars);
        }
      }
    } catch (error) {
      console.error('Failed to load custom avatars:', error);
    }
  };

  const handleCustomAvatarUpload = async () => {
    try {
      const filePath = await window.electronAPI.selectAvatarFile();
      if (filePath) {
        // Create a unique name for the custom avatar
        const fileName = filePath.split('/').pop()?.split('\\').pop();
        const cleanName = fileName ? fileName.split('.')[0] : 'custom'; // Remove file extension
        const avatarName = `custom_${Date.now()}`;
        const newCustomAvatar: CustomAvatar = {
          name: avatarName,
          label: cleanName, // Just the clean filename without emoji or extension
          description: '', // Remove the "Custom uploaded image" text
          type: 'custom',
          filePath: filePath
        };

        const updatedCustomAvatars = [...customAvatars, newCustomAvatar];
        setCustomAvatars(updatedCustomAvatars);

        // Load data URL for the new avatar
        const dataUrl = await window.electronAPI.getAvatarDataUrl(filePath);
        if (dataUrl) {
          setAvatarDataUrls(prev => ({
            ...prev,
            [avatarName]: dataUrl
          }));
        }

        // Save custom avatars list
        window.electronAPI.setSetting('customAvatars', updatedCustomAvatars);

        // Set as selected avatar
        onAvatarChange(avatarName);
        window.electronAPI.setSetting('customAvatarPath', filePath);
      }
    } catch (error) {
      console.error('Failed to upload custom avatar:', error);
    }
  };

  const handleDeleteCustomAvatar = async (avatarName: string) => {
    const updatedCustomAvatars = customAvatars.filter(avatar => avatar.name !== avatarName);
    setCustomAvatars(updatedCustomAvatars);

    // Save updated list
    window.electronAPI.setSetting('customAvatars', updatedCustomAvatars);

    // If the deleted avatar was selected, switch to Tasky
    if (selectedAvatar === avatarName) {
      onAvatarChange('Tasky');
    }
  };

  // Combine default and custom avatars
  const allAvatars = [...defaultAvatars, ...customAvatars];

  return (
    <div className="space-y-8 h-full">
      <div className="h-full flex flex-col p-1">
        <Card className="flex-1 bg-card border-border/30 shadow-2xl card rounded-3xl backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="space-y-8">
              {/* Default Avatar */}
              <div>
                <h3 className="text-lg font-semibold text-foreground mb-4">
                  Default Avatar
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  {defaultAvatars.map((avatar, index) => (
                    <motion.div
                      key={avatar.name}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.03 }}
                    >
                      <Card
                        className={`group cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-1 hover:scale-[1.02] relative overflow-hidden rounded-2xl ${selectedAvatar === avatar.name
                          ? 'ring-2 ring-primary/50 bg-primary/5 border-primary/30 shadow-lg'
                          : 'bg-card hover:bg-secondary/10 border-border/30 shadow-md'
                          }`}
                        onClick={() => onAvatarChange(avatar.name)}
                      >
                        <CardContent className="flex flex-col items-center text-center p-4 relative h-36">
                          <div className={`relative text-3xl mb-2 transition-transform duration-300 ${selectedAvatar === avatar.name ? 'scale-110' : 'group-hover:scale-105'
                            }`}>
                            {avatar.name === 'Tasky' ? (
                              <TaskyAvatarImage />
                            ) : (
                              avatar.label.split(' ')[0]
                            )}
                            {selectedAvatar === avatar.name && (
                              <motion.div
                                className="absolute -top-1 -right-1 w-4 h-4 bg-primary rounded-full flex items-center justify-center text-primary-foreground text-xs font-bold shadow-lg"
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: "spring", duration: 0.3 }}
                              >
                                ✓
                              </motion.div>
                            )}
                          </div>
                          <div className="font-medium text-sm mb-1 text-foreground">
                            {avatar.label.split(' ').slice(1).join(' ')}
                          </div>
                          <div className="text-xs text-muted-foreground leading-relaxed text-center px-1 max-w-full">
                            {avatar.description}
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Custom Avatars */}
              <div>
                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-foreground">
                    Custom Avatars
                  </h3>
                </div>

                {customAvatars.length === 0 ? (
                  <div className="py-4">
                    <Button
                      onClick={handleCustomAvatarUpload}
                      className="text-button-foreground hover:opacity-90 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-[1.02] rounded-2xl px-4 py-2 text-sm font-semibold"
                      style={{
                        backgroundColor: `hsl(var(--button))`,
                        color: `hsl(var(--button-foreground))`
                      }}
                    >
                      Upload Avatar
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex justify-end mb-4">
                      <Button
                        onClick={handleCustomAvatarUpload}
                        className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-[1.02] rounded-2xl px-4 py-2 text-sm font-semibold"
                        style={{
                          backgroundColor: `hsl(var(--primary))`,
                          color: `hsl(var(--primary-foreground))`
                        }}
                      >
                        <Plus size={14} className="mr-2" />
                        Add More
                      </Button>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      {customAvatars.map((avatar, index) => (
                        <motion.div
                          key={avatar.name}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: index * 0.03 }}
                        >
                          <Card
                            className={`group cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-1 hover:scale-[1.02] relative overflow-hidden rounded-2xl ${selectedAvatar === avatar.name
                              ? 'ring-2 ring-primary/50 bg-primary/5 border-primary/30 shadow-lg'
                              : 'bg-card hover:bg-secondary/10 border-border/30 shadow-md'
                              }`}
                            onClick={async () => {
                              console.log('Selecting custom avatar:', avatar.name, 'with path:', avatar.filePath);
                              // Set the custom avatar path FIRST
                              await window.electronAPI.setSetting('customAvatarPath', avatar.filePath);
                              // Then change the avatar
                              onAvatarChange(avatar.name);
                            }}
                          >
                            <CardContent className="flex flex-col items-center text-center p-4 relative h-36">
                              {/* Delete button */}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteCustomAvatar(avatar.name);
                                }}
                                className="absolute top-1 right-1 w-5 h-5 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 shadow-sm hover:shadow-md"
                                title="Delete custom avatar"
                              >
                                <X size={10} />
                              </button>

                              <div className={`relative text-3xl mb-2 transition-transform duration-300 ${selectedAvatar === avatar.name ? 'scale-110' : 'group-hover:scale-105'
                                }`}>
                                {avatarDataUrls[avatar.name] ? (
                                  <img
                                    src={avatarDataUrls[avatar.name]}
                                    alt={avatar.label}
                                    className="w-12 h-12 object-cover rounded-lg"
                                    onLoad={() => {
                                      console.log('✅ Custom avatar preview loaded successfully:', avatar.filePath);
                                    }}
                                    onError={(e) => {
                                      console.error('❌ Custom avatar failed to load, trying file path directly:', avatar.filePath);
                                      // Try loading directly from file path
                                      (e.target as HTMLImageElement).src = `file:///${avatar.filePath.replace(/\\/g, '/')}`;
                                    }}
                                  />
                                ) : (
                                  <div className="text-2xl font-bold text-foreground">
                                    {avatar.label}
                                  </div>
                                )}
                                {selectedAvatar === avatar.name && (
                                  <motion.div
                                    className="absolute -top-1 -right-1 w-4 h-4 bg-primary rounded-full flex items-center justify-center text-primary-foreground text-xs font-bold shadow-lg"
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ type: "spring", duration: 0.3 }}
                                  >
                                    ✓
                                  </motion.div>
                                )}
                              </div>
                              <div className="font-medium text-sm mb-1 text-foreground truncate w-full">
                                {avatar.label}
                              </div>
                              {avatar.description && avatar.description !== 'Custom uploaded image' && (
                                <div className="text-xs text-muted-foreground leading-relaxed text-center px-1 max-w-full">
                                  {avatar.description}
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        </motion.div>
                      ))}
                    </div>
                    <div className="text-center mt-6">
                      <p className="text-xs text-muted-foreground/70">
                        JPG, PNG, GIF, BMP, WebP • 128x128px+
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};





const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('applications');
  const [activeAppView, setActiveAppView] = useState<'home' | 'tasks' | 'chat'>('home');



  const [tasks, setTasks] = useState<TaskyTask[]>([]);
  const [settings, setSettings] = useState<Partial<AppSettings>>({
    enableAssistant: true,
    autoStart: false,
    selectedAvatar: 'Tasky',
    enableAnimation: true,
    timeFormat: '24h', // '12h' or '24h'
    enableDragging: true, // false = click-through, true = draggable
    assistantLayer: 'above', // 'above' = above windows, 'below' = below windows


  });

  useEffect(() => {
    // Load initial data when component mounts

    loadTasks();
    loadSettings();

    // Add keyboard shortcut for quitting (Ctrl+Q)
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.key === 'q') {
        event.preventDefault();
        window.electronAPI.forceQuit();
      }
    };

    // Global event handlers to route events to desktop assistant



    window.addEventListener('keydown', handleKeyDown);
    // Listen for task reload events from child components (e.g., import)
    const onReload = () => loadTasks();
    window.addEventListener('tasky:reload-tasks', onReload as any);




    // Removed JSON file change listener; DB polling handles external updates

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('tasky:reload-tasks', onReload as any);


      // No-op: JSON file watcher removed in DB-only mode
    };
  }, []);

  // Push updates from main process instead of polling
  useEffect(() => {
    try {
      window.electronAPI.onTasksUpdated(() => {
        loadTasks();
      });

      window.electronAPI.onSwitchTab((event, tabId) => {
        console.log(`[App] Switching to tab: ${tabId}`);
        setActiveTab(tabId);
      });
    } catch { }
    return () => {
      try { window.electronAPI.removeAllListeners('tasky:tasks-updated'); } catch { }
      try { window.electronAPI.removeAllListeners('switch-tab'); } catch { }
    };
  }, []);





  const loadSettings = async () => {
    try {
      const enableAssistant = await window.electronAPI.getSetting('enableAssistant');
      const autoStart = await window.electronAPI.getSetting('autoStart');
      const selectedAvatar = await window.electronAPI.getSetting('selectedAvatar');
      const timeFormat = await window.electronAPI.getSetting('timeFormat');
      const timezone = await window.electronAPI.getSetting('timezone');
      const enableDragging = await window.electronAPI.getSetting('enableDragging');
      const assistantLayer = await window.electronAPI.getSetting('assistantLayer');


      const enableAnimationSetting = await window.electronAPI.getSetting('enableAnimation');

      // Load LLM settings
      const llmProvider = await window.electronAPI.getSetting('llmProvider');
      const llmApiKey = await window.electronAPI.getSetting('llmApiKey');
      const llmModel = await window.electronAPI.getSetting('llmModel');
      const llmBaseUrl = await window.electronAPI.getSetting('llmBaseUrl');
      const llmSystemPrompt = await window.electronAPI.getSetting('llmSystemPrompt');
      const llmUseCustomPrompt = await window.electronAPI.getSetting('llmUseCustomPrompt');

      // Load theme settings
      const themeMode = await window.electronAPI.getSetting('themeMode');
      const customTheme = await window.electronAPI.getSetting('customTheme');

      setSettings({
        enableAssistant: enableAssistant !== undefined ? enableAssistant : true,
        autoStart: autoStart !== undefined ? autoStart : false,
        selectedAvatar: selectedAvatar !== undefined ? selectedAvatar : 'Tasky',
        enableAnimation: enableAnimationSetting !== undefined ? enableAnimationSetting : true,
        timeFormat: timeFormat === '24' ? '24h' : timeFormat === '12' ? '12h' : (timeFormat || '24h'),
        timezone: timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
        enableDragging: enableDragging !== undefined ? enableDragging : true,
        assistantLayer: assistantLayer !== undefined ? assistantLayer : 'above',


        // LLM settings
        llmProvider: llmProvider || 'google',
        llmApiKey: llmApiKey || '',
        llmModel: llmModel || 'o4-mini',
        llmBaseUrl: llmBaseUrl || '',
        llmSystemPrompt: llmSystemPrompt || '',
        llmUseCustomPrompt: llmUseCustomPrompt || false,
        // Theme settings
        themeMode: themeMode || 'perano-purple',
        customTheme: customTheme || {
          primary: '237 83% 70%',
          secondary: '237 90% 75%',
          background: '237 83% 70%',
          foreground: '240 100% 98%',
          accent: '240 100% 98%',
          muted: '237 70% 60%',
          border: '237 90% 80%',
          card: '237 76% 65%',
          destructive: '0 72% 45%',
          success: '120 70% 40%',
          warning: '45 93% 48%',
          info: '240 100% 98%'
        },
      });

      // Apply the loaded theme with simplified approach
      const applySimpleTheme = (colors: { background: string; foreground: string; border: string; button?: string; accent?: string; success?: string; warning?: string; checkbox?: string; weekday?: string; pomodoro?: string }) => {
        const hexToHsl = (hex: string): string => {
          // Validate hex input
          if (!hex || typeof hex !== 'string' || !hex.startsWith('#') || hex.length !== 7) {
            console.warn('Invalid hex color in App.tsx:', hex);
            return '0 0% 50%'; // Return a default gray color
          }

          try {
            const r = parseInt(hex.slice(1, 3), 16) / 255;
            const g = parseInt(hex.slice(3, 5), 16) / 255;
            const b = parseInt(hex.slice(5, 7), 16) / 255;

            const max = Math.max(r, g, b);
            const min = Math.min(r, g, b);
            let h = 0, s = 0, l = (max + min) / 2;

            if (max !== min) {
              const d = max - min;
              s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
              switch (max) {
                case r: h = (g - b) / d + (g < b ? 6 : 0); break;
                case g: h = (b - r) / d + 2; break;
                case b: h = (r - g) / d + 4; break;
              }
              h /= 6;
            }

            return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
          } catch (error) {
            console.error('Error converting hex to HSL in App.tsx:', error, 'for hex:', hex);
            return '0 0% 50%'; // Return a default gray color
          }
        };

        // Helper function to calculate contrast color
        const getContrastColor = (hexColor: string): string => {
          try {
            // Convert hex to RGB
            const r = parseInt(hexColor.slice(1, 3), 16);
            const g = parseInt(hexColor.slice(3, 5), 16);
            const b = parseInt(hexColor.slice(5, 7), 16);

            // Calculate relative luminance
            const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

            // Return white for dark colors, dark for light colors
            return luminance > 0.5 ? '#1F2937' : '#FFFFFF';
          } catch (error) {
            console.error('Error calculating contrast color:', error);
            return '#FFFFFF'; // Default to white
          }
        };

        try {
          const root = document.documentElement;
          root.style.setProperty('--background', hexToHsl(colors.background));
          root.style.setProperty('--foreground', hexToHsl(colors.foreground));
          root.style.setProperty('--border', hexToHsl(colors.border));

          // Set related colors
          const bgHsl = hexToHsl(colors.background);
          const fgHsl = hexToHsl(colors.foreground);
          const borderHsl = hexToHsl(colors.border);
          const buttonColor = colors.button || '#FFFFFF'; // Use button color if available, fallback to white
          const buttonHsl = hexToHsl(buttonColor);

          // Calculate contrasting text color for button
          const buttonTextColor = getContrastColor(buttonColor);
          const buttonTextHsl = hexToHsl(buttonTextColor);

          root.style.setProperty('--card', bgHsl);
          root.style.setProperty('--card-foreground', fgHsl);
          root.style.setProperty('--input', borderHsl);
          root.style.setProperty('--popover', bgHsl);
          root.style.setProperty('--popover-foreground', fgHsl);
          root.style.setProperty('--primary', buttonHsl); // Use button color for primary
          root.style.setProperty('--primary-foreground', buttonTextHsl); // Use proper contrast color

          // Special UI element colors with fallbacks
          const accentColor = colors.accent || '#8B5CF6';
          const successColor = colors.success || '#10B981';
          const warningColor = colors.warning || '#F59E0B';
          const checkboxColor = colors.checkbox || '#6366F1';
          const weekdayColor = colors.weekday || '#EC4899';
          const pomodoroColor = colors.pomodoro || '#EF4444';

          root.style.setProperty('--accent', hexToHsl(accentColor));
          root.style.setProperty('--accent-foreground', hexToHsl(getContrastColor(accentColor)));
          root.style.setProperty('--success', hexToHsl(successColor));
          root.style.setProperty('--success-foreground', hexToHsl(getContrastColor(successColor)));
          root.style.setProperty('--warning', hexToHsl(warningColor));
          root.style.setProperty('--warning-foreground', hexToHsl(getContrastColor(warningColor)));
          root.style.setProperty('--checkbox', hexToHsl(checkboxColor));
          root.style.setProperty('--checkbox-foreground', hexToHsl(getContrastColor(checkboxColor)));
          root.style.setProperty('--weekday', hexToHsl(weekdayColor));
          root.style.setProperty('--weekday-foreground', hexToHsl(getContrastColor(weekdayColor)));
          root.style.setProperty('--pomodoro', hexToHsl(pomodoroColor));
          root.style.setProperty('--pomodoro-foreground', hexToHsl(getContrastColor(pomodoroColor)));

          // Debug logging - more detailed
          console.log('App theme applied:', {
            buttonColor,
            buttonHsl,
            buttonTextColor,
            buttonTextHsl,
            primaryVar: root.style.getPropertyValue('--primary'),
            primaryForegroundVar: root.style.getPropertyValue('--primary-foreground')
          });

          // Force a style recalculation
          document.body.style.display = 'none';
          document.body.offsetHeight; // trigger reflow
          document.body.style.display = '';

          root.style.setProperty('--secondary', borderHsl);
          root.style.setProperty('--secondary-foreground', fgHsl);
        } catch (error) {
          console.error('Error applying theme in App.tsx:', error);
        }
      };

      // Apply default grey theme or custom theme
      try {
        if (customTheme) {
          applySimpleTheme(customTheme);
        } else {
          // Apply default dark theme to match UI
          const defaultColors = {
            background: '#1F1F23', // Dark background matching the image
            foreground: '#FFFFFF',  // White text for good contrast
            border: '#2F2F35',      // Slightly lighter dark border
            button: '#FFFFFF',      // White button color by default
            accent: '#5B57D9',      // Same purple for accents/progress
            success: '#10B981',     // Green for success/completed
            warning: '#F59E0B',     // Orange for warning/pending
            checkbox: '#5B57D9',    // Purple for checkboxes
            weekday: '#EC4899',     // Pink for weekday highlights
            pomodoro: '#EF4444'     // Red for Pomodoro timer
          };
          applySimpleTheme(defaultColors);
        }
      } catch (error) {
        console.error('Error applying theme in loadSettings:', error);
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  };

  const loadTasks = async () => {
    try {
      const result = await window.electronAPI.getTasks();
      setTasks(result || []);
    } catch (error) {
      console.error('Failed to load tasks:', error);
    }
  };



  const handleSettingChange = (key: keyof AppSettings, value: any) => {
    console.log(`[App] handleSettingChange: key=${key}, value=${value}`);
    // Use functional update to prevent race conditions with multiple synchronous updates
    setSettings(prev => ({ ...prev, [key]: value }));
    window.electronAPI.setSetting(key, value);



    if (key === 'enableDragging') {
      window.electronAPI.toggleAssistantDragging(value);
    }

    if (key === 'assistantLayer') {
      window.electronAPI.setAssistantLayer(value);
    }



  };



  // Task management handlers
  const handleCreateTask = async (taskInput: Omit<TaskyTaskSchema, 'id' | 'createdAt'>) => {
    try {
      const created = await window.electronAPI.createTask(taskInput);
      if (created) {
        // Reload to ensure consistency from main process
        await loadTasks();
        // Emit event for desktop assistant
        window.dispatchEvent(new CustomEvent('task:created', { detail: created }));
      }
    } catch (error) {
      console.error('Failed to create task:', error);
    }
  };

  const handleUpdateTask = async (id: string, updates: Partial<TaskyTask>) => {
    try {
      const updated = await window.electronAPI.updateTask(id, updates);
      if (updated) {
        setTasks(prev => prev.map(t => (t.schema.id === id ? updated : t)));
        // Emit appropriate events for desktop assistant
        if (updates.status === 'COMPLETED') {
          window.dispatchEvent(new CustomEvent('task:completed', { detail: updated }));
        } else {
          window.dispatchEvent(new CustomEvent('task:updated', { detail: updated }));
        }
      }
    } catch (error) {
      console.error('Failed to update task:', error);
    }
  };

  const handleDeleteTask = async (id: string) => {
    try {
      // Get task details before deletion for the event
      const taskToDelete = tasks.find(t => t.schema.id === id);
      await window.electronAPI.deleteTask(id);
      setTasks(prev => prev.filter(t => t.schema.id !== id));
      // Emit event for desktop assistant
      if (taskToDelete) {
        window.dispatchEvent(new CustomEvent('task:deleted', { detail: taskToDelete }));
      }
    } catch (error) {
      console.error('Failed to delete task:', error);
    }
  };

  const handleAvatarChange = async (avatar: string) => {
    const newSettings = { ...settings, selectedAvatar: avatar };
    setSettings(newSettings);
    window.electronAPI.setSetting('selectedAvatar', avatar);

    // If it's a custom avatar, get the file path
    if (avatar.startsWith('custom_')) {
      const customAvatars = await window.electronAPI.getSetting('customAvatars');
      if (customAvatars && Array.isArray(customAvatars)) {
        const customAvatar = customAvatars.find(a => a.name === avatar);
        if (customAvatar) {
          window.electronAPI.setSetting('customAvatarPath', customAvatar.filePath);
        }
      }
    }

    window.electronAPI.changeAvatar(avatar);
  };

  const handleCloseApp = () => {
    window.electronAPI.closeWindow();
  };

  const handleForceQuit = () => {
    window.electronAPI.forceQuit();
  };

  const handleMinimizeApp = () => {
    window.electronAPI.minimizeWindow();
  };

  // Import tasks handler: delegate to main via a unified IPC
  const handleImportTasks = async () => {
    try {
      const filePath = await window.electronAPI.invoke('select-import-file');
      if (!filePath) return;
      const created = await window.electronAPI.invoke('task:import', { filePath });
      if (Array.isArray(created) && created.length) {
        await loadTasks();
      }
    } catch (e) {
      console.error('Import failed:', e);
    }
  };

  const tabs = [
    { id: 'applications', label: 'Applications', icon: CheckSquare },
    { id: 'avatar', label: 'Avatar', icon: Smile },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  return (
    <div className="flex flex-col h-screen font-sans antialiased dark">
      <div className="flex flex-col w-full overflow-hidden bg-background text-foreground">
        {/* Header with Tabs */}
        <header className="flex-shrink-0 bg-background border-b-0 header sticky top-0 z-50" style={{ WebkitAppRegion: 'drag' }}>
          <div className="flex flex-col">
            {/* Window Controls */}
            <div className="flex justify-end items-center h-7 pr-0">
              <div className="flex items-center" style={{ WebkitAppRegion: 'no-drag' }}>
                <button
                  onClick={handleMinimizeApp}
                  aria-label="Minimize window"
                  className="flex items-center justify-center w-12 h-7 hover:bg-gray-600 hover:text-white transition-all duration-200 border-none outline-none"
                  title="Minimize"
                >
                  <Minus size={14} className="text-muted-foreground hover:text-white" />
                </button>
                <button
                  onClick={handleCloseApp}
                  onDoubleClick={handleForceQuit}
                  aria-label="Close window"
                  className="flex items-center justify-center w-12 h-7 hover:bg-red-600 hover:text-white transition-all duration-200 border-none outline-none"
                  title="Close (Double-click to quit app completely)"
                >
                  <span className="text-muted-foreground hover:text-white text-sm font-bold">✕</span>
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Date and Time Header */}
        <LocationDateTime
          timeFormat={settings.timeFormat || '24h'}
          timezone={settings.timezone}
        />

        {/* Navigation Header */}
        <header className="flex-shrink-0 bg-background border-b-0 header sticky top-0 z-50" style={{ WebkitAppRegion: 'drag' }}>
          <div className="flex flex-col">
            {/* Navigation Tabs */}
            <div className="flex justify-center items-center h-12 px-6">
              <nav className="flex items-center gap-2 top-nav" style={{ WebkitAppRegion: 'no-drag' }}>
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      if (tab.id === 'applications') setActiveAppView('home');
                    }}
                    className={`group flex items-center px-4 py-1.5 text-sm font-semibold rounded-xl transition-all duration-200 top-nav-btn ${activeTab === tab.id
                      ? 'shadow-md active'
                      : 'text-muted-foreground hover:text-foreground hover:bg-secondary/30 hover:scale-102'
                      }`}
                    style={activeTab === tab.id ? {
                      backgroundColor: `hsl(var(--primary))`,
                      color: `hsl(var(--primary-foreground))`
                    } : {}}
                  >
                    <tab.icon size={14} className={`mr-2 transition-transform duration-200 ${activeTab === tab.id ? 'scale-100' : 'group-hover:scale-105'
                      }`} />
                    <span className="font-medium">{tab.id === 'applications' && activeAppView !== 'home' ? '← Back' : tab.label}</span>
                    {activeTab === tab.id && (
                      <motion.div
                        className="ml-2 w-1 h-1 rounded-full"
                        style={{ backgroundColor: `hsl(var(--primary-foreground))` }}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ duration: 0.2 }}
                      />
                    )}
                  </button>
                ))}
              </nav>

            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto bg-background no-scrollbar">
          <div className="h-full p-8 pb-0 min-h-0">
            <AnimatePresence mode="wait">
              {activeTab === 'applications' && (
                <motion.div
                  key="applications"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="h-full"
                >
                  <ApplicationsTab

                    tasks={tasks}
                    onCreateTask={handleCreateTask}
                    onUpdateTask={handleUpdateTask}
                    onDeleteTask={handleDeleteTask}
                    settings={settings as AppSettings}

                    activeApp={activeAppView}
                    onActiveAppChange={setActiveAppView}
                    onSettingChange={handleSettingChange}
                  />
                </motion.div>
              )}

              {activeTab === 'settings' && (
                <motion.div
                  key="settings"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="h-full"
                >
                  <SettingsTab
                    settings={settings as AppSettings}
                    onSettingChange={handleSettingChange}
                  />
                </motion.div>
              )}

              {activeTab === 'avatar' && (
                <motion.div
                  key="avatar"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="h-full"
                >
                  <AvatarTab
                    selectedAvatar={settings.selectedAvatar || 'Tasky'}
                    onAvatarChange={handleAvatarChange}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
