import React from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Settings } from '@/hooks/useSettings';

interface SettingsDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  settings: Settings;
  updateSettings: (updates: Partial<Settings>) => void;
  devices: MediaDeviceInfo[];
}

export function SettingsDrawer({ open, onOpenChange, settings, updateSettings, devices }: SettingsDrawerProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="bg-zinc-950/95 backdrop-blur-xl border-l-white/10 text-zinc-50 w-[380px] sm:w-[420px] overflow-y-auto shadow-2xl p-6">
        <SheetHeader className="mb-6">
          <SheetTitle className="text-xl font-semibold tracking-tight text-white">Settings</SheetTitle>
          <SheetDescription className="text-zinc-400 text-sm">
            Configure your RearView monitor.
          </SheetDescription>
        </SheetHeader>
        
        <div className="space-y-7">
          <div className="space-y-2">
            <Label className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Camera Source</Label>
            <Select 
              value={settings.selectedCameraId || undefined} 
              onValueChange={(val) => updateSettings({ selectedCameraId: val })}
            >
              <SelectTrigger className="bg-black/50 border-white/10 hover:bg-black/80 transition-colors h-10 rounded-xl">
                <SelectValue placeholder="Select a camera" />
              </SelectTrigger>
              <SelectContent className="bg-zinc-900 border-white/10 text-zinc-50 rounded-xl max-h-60">
                {devices.map(device => (
                  <SelectItem key={device.deviceId} value={device.deviceId} className="truncate max-w-[320px]">
                    {device.label || `Camera ${device.deviceId.slice(0, 5)}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Camera Position</Label>
            <Select 
              value={settings.cameraPosition} 
              onValueChange={(val: any) => updateSettings({ cameraPosition: val })}
            >
              <SelectTrigger className="bg-black/50 border-white/10 hover:bg-black/80 transition-colors h-10 rounded-xl">
                <SelectValue placeholder="Where is your camera?" />
              </SelectTrigger>
              <SelectContent className="bg-zinc-900 border-white/10 text-zinc-50 rounded-xl">
                <SelectItem value="front">Front Camera (Me + Background)</SelectItem>
                <SelectItem value="rear">Rear Camera (Background Only)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <Label className="text-sm font-medium text-zinc-200">Window Opacity</Label>
              <span className="text-xs font-mono text-zinc-400 bg-zinc-900 px-1.5 py-0.5 rounded">{settings.opacity}%</span>
            </div>
            <Slider 
              value={[settings.opacity]} 
              min={10} 
              max={100} 
              step={1}
              onValueChange={(vals) => updateSettings({ opacity: typeof vals === 'number' ? vals : vals[0] })}
              className="[&_[role=slider]]:bg-white [&_[role=slider]]:border-white"
            />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <Label className="text-sm font-medium text-zinc-200">Camera Zoom</Label>
              <span className="text-xs font-mono text-zinc-400 bg-zinc-900 px-1.5 py-0.5 rounded">{settings.zoomLevel}%</span>
            </div>
            <Slider 
              value={[settings.zoomLevel]} 
              min={100} 
              max={300} 
              step={10}
              onValueChange={(vals) => updateSettings({ zoomLevel: typeof vals === 'number' ? vals : vals[0] })}
              className="[&_[role=slider]]:bg-white [&_[role=slider]]:border-white"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label className="text-sm font-medium text-zinc-200">Mirror Mode</Label>
            </div>
            <Select 
              value={settings.mirrorMode} 
              onValueChange={(val: any) => updateSettings({ mirrorMode: val })}
            >
              <SelectTrigger className="bg-black/50 border-white/10 hover:bg-black/80 transition-colors h-10 rounded-xl w-[160px]">
                <SelectValue placeholder="Select mirror mode" />
              </SelectTrigger>
              <SelectContent className="bg-zinc-900 border-white/10 text-zinc-50 rounded-xl">
                <SelectItem value="normal">Normal</SelectItem>
                <SelectItem value="mirror">Mirror Horizontal</SelectItem>
                <SelectItem value="flip">Flip Vertical</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-4 bg-black/20 p-4 rounded-2xl border border-white/5">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium text-zinc-200 cursor-pointer" htmlFor="ai-toggle">AI Person Detection</Label>
              <Switch 
                id="ai-toggle"
                checked={settings.motionDetectionEnabled} 
                onCheckedChange={(checked) => updateSettings({ motionDetectionEnabled: checked })}
                className="data-[state=checked]:bg-green-500"
              />
            </div>
            {settings.motionDetectionEnabled && (
              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-sm font-medium text-zinc-300 cursor-pointer" htmlFor="smart-popup">Smart Auto Pop-up</Label>
                    <p className="text-[10px] text-zinc-500 max-w-[200px]">Window becomes invisible until a person is detected behind you.</p>
                  </div>
                  <Switch 
                    id="smart-popup"
                    checked={settings.smartPopupEnabled} 
                    onCheckedChange={(checked) => updateSettings({ smartPopupEnabled: checked })}
                    className="data-[state=checked]:bg-blue-500"
                  />
                </div>
              </div>
            )}
          </div>
          
          <div className="space-y-4 pt-4">
            <Label className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Keyboard Shortcuts</Label>
            <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
              <div className="flex justify-between items-center bg-black/20 px-3 py-2 rounded-lg border border-white/5">
                <span className="text-zinc-300">Settings</span>
                <kbd className="bg-zinc-800 text-zinc-300 px-2 py-0.5 rounded shadow-sm border border-zinc-700 font-mono text-xs">O</kbd>
              </div>
              <div className="flex justify-between items-center bg-black/20 px-3 py-2 rounded-lg border border-white/5">
                <span className="text-zinc-300">Screenshot</span>
                <kbd className="bg-zinc-800 text-zinc-300 px-2 py-0.5 rounded shadow-sm border border-zinc-700 font-mono text-xs">S</kbd>
              </div>
              <div className="flex justify-between items-center bg-black/20 px-3 py-2 rounded-lg border border-white/5">
                <span className="text-zinc-300">Fullscreen</span>
                <kbd className="bg-zinc-800 text-zinc-300 px-2 py-0.5 rounded shadow-sm border border-zinc-700 font-mono text-xs">F</kbd>
              </div>
              <div className="flex justify-between items-center bg-black/20 px-3 py-2 rounded-lg border border-white/5">
                <span className="text-zinc-300">Mirror</span>
                <kbd className="bg-zinc-800 text-zinc-300 px-2 py-0.5 rounded shadow-sm border border-zinc-700 font-mono text-xs">M</kbd>
              </div>
              <div className="flex justify-between items-center bg-black/20 px-3 py-2 rounded-lg border border-white/5">
                <span className="text-zinc-300">PiP</span>
                <kbd className="bg-zinc-800 text-zinc-300 px-2 py-0.5 rounded shadow-sm border border-zinc-700 font-mono text-xs">P</kbd>
              </div>
              <div className="flex justify-between items-center bg-black/20 px-3 py-2 rounded-lg border border-white/5">
                <span className="text-zinc-300">Pause</span>
                <kbd className="bg-zinc-800 text-zinc-300 px-2 py-0.5 rounded shadow-sm border border-zinc-700 font-mono text-xs">Spc</kbd>
              </div>
              <div className="flex justify-between items-center bg-black/20 px-3 py-2 rounded-lg border border-white/5">
                <span className="text-zinc-300">Zoom In</span>
                <kbd className="bg-zinc-800 text-zinc-300 px-2 py-0.5 rounded shadow-sm border border-zinc-700 font-mono text-xs">+</kbd>
              </div>
              <div className="flex justify-between items-center bg-black/20 px-3 py-2 rounded-lg border border-white/5">
                <span className="text-zinc-300">Zoom Out</span>
                <kbd className="bg-zinc-800 text-zinc-300 px-2 py-0.5 rounded shadow-sm border border-zinc-700 font-mono text-xs">-</kbd>
              </div>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
