'use client';

import { useState, useRef, useCallback } from 'react';
import {
  Settings,
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
  Loader2,
  Download,
  Upload,
  RotateCcw,
  BrainCircuit,
  Sparkles,
  MessageSquareText,
  TrendingUp,
  LayoutGrid,
  Globe,
  BookMarked,
  Zap,
} from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  useSettingsStore,
  type AIProvider,
  type DisplayDensity,
  type DefaultSort,
  type ResultsPerPage,
} from '@/store/settings';
import {
  AI_PROVIDER_OPTIONS,
  getDefaultModel,
  isAIConfigured,
  formatApiKeyForDisplay,
  exportSettingsJSON,
} from '@/lib/settings-utils';

interface SettingsDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SettingsDrawer({ open, onOpenChange }: SettingsDrawerProps) {
  const settings = useSettingsStore();
  const [showApiKey, setShowApiKey] = useState(false);
  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [testMessage, setTestMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleProviderChange = (value: string) => {
    const provider = value as AIProvider;
    settings.setAIProvider(provider);
    if (provider === 'z-ai') {
      settings.setAIApiKey('');
      settings.setAIApiUrl('');
      settings.setAIModel(getDefaultModel(provider));
    } else {
      if (!settings.aiModel) {
        settings.setAIModel(getDefaultModel(provider));
      }
    }
  };

  const handleTestConnection = async () => {
    setTestStatus('testing');
    setTestMessage('');
    try {
      const res = await fetch('/api/ai/test');
      const data = await res.json();
      if (data.success) {
        setTestStatus('success');
        setTestMessage(`Connected — ${data.model} (${data.latency}ms)`);
      } else {
        setTestStatus('error');
        setTestMessage(data.error || 'Connection failed');
      }
    } catch {
      setTestStatus('error');
      setTestMessage('Could not reach AI service');
    }
  };

  const handleExport = useCallback(() => {
    const json = exportSettingsJSON(settings as never);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'physics-research-settings.json';
    a.click();
    URL.revokeObjectURL(url);
  }, [settings]);

  const handleImport = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(ev.target?.result as string);
          settings.importSettings(data);
        } catch {
          // Invalid JSON — silently ignore
        }
      };
      reader.readAsText(file);
      // Reset file input so re-importing same file works
      e.target.value = '';
    },
    [settings]
  );

  const handleReset = useCallback(() => {
    settings.resetToDefaults();
    setTestStatus('idle');
    setTestMessage('');
  }, [settings]);

  const configured = isAIConfigured(settings);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-lg p-0">
        <SheetHeader className="px-6 pt-6 pb-2 pr-10">
          <SheetTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-muted-foreground" />
            Settings
          </SheetTitle>
          <SheetDescription>
            Configure AI providers, display preferences, and integrations.
          </SheetDescription>
        </SheetHeader>

        <ScrollArea className="h-[calc(100vh-8rem)] px-6 pb-6">
          <div className="space-y-6">
            {/* ─── AI Configuration ─── */}
            <section>
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-3">
                <BrainCircuit className="h-4 w-4 text-primary" />
                AI Configuration
              </h3>

              <div className="space-y-4">
                {/* Provider */}
                <div className="space-y-1.5">
                  <Label htmlFor="ai-provider" className="text-xs">
                    Provider
                  </Label>
                  <Select value={settings.aiProvider} onValueChange={handleProviderChange}>
                    <SelectTrigger id="ai-provider" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {AI_PROVIDER_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          <div className="flex flex-col items-start">
                            <span className="text-sm">{opt.label}</span>
                            <span className="text-[11px] text-muted-foreground">
                              {opt.description}
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* API Key (hidden for z-ai) */}
                {settings.aiProvider !== 'z-ai' && (
                  <div className="space-y-1.5">
                    <Label htmlFor="ai-api-key" className="text-xs">
                      API Key
                    </Label>
                    <div className="relative">
                      <Input
                        id="ai-api-key"
                        type={showApiKey ? 'text' : 'password'}
                        placeholder="sk-..."
                        value={settings.aiApiKey}
                        onChange={(e) => settings.setAIApiKey(e.target.value)}
                        className="pr-9 font-mono text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => setShowApiKey(!showApiKey)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                        aria-label={showApiKey ? 'Hide API key' : 'Show API key'}
                      >
                        {showApiKey ? (
                          <EyeOff className="h-3.5 w-3.5" />
                        ) : (
                          <Eye className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                    {settings.aiApiKey && !showApiKey && (
                      <p className="text-[11px] text-muted-foreground">
                        {formatApiKeyForDisplay(settings.aiApiKey)}
                      </p>
                    )}
                  </div>
                )}

                {/* API URL (only for Custom) */}
                {settings.aiProvider === 'custom' && (
                  <div className="space-y-1.5">
                    <Label htmlFor="ai-api-url" className="text-xs">
                      API Endpoint URL
                    </Label>
                    <Input
                      id="ai-api-url"
                      type="url"
                      placeholder="https://your-api.example.com/v1"
                      value={settings.aiApiUrl}
                      onChange={(e) => settings.setAIApiUrl(e.target.value)}
                      className="font-mono text-sm"
                    />
                  </div>
                )}

                {/* Model Name */}
                <div className="space-y-1.5">
                  <Label htmlFor="ai-model" className="text-xs">
                    Model
                    {settings.aiProvider === 'z-ai' && (
                      <span className="ml-1 text-muted-foreground">(optional)</span>
                    )}
                  </Label>
                  <Input
                    id="ai-model"
                    type="text"
                    placeholder={getDefaultModel(settings.aiProvider)}
                    value={settings.aiModel}
                    onChange={(e) => settings.setAIModel(e.target.value)}
                    className="font-mono text-sm"
                  />
                </div>

                {/* Feature Toggles */}
                <div className="space-y-3">
                  <Label className="text-xs text-muted-foreground">AI Features</Label>
                  <div className="space-y-2.5">
                    <ToggleRow
                      icon={<Sparkles className="h-3.5 w-3.5" />}
                      label="Paper Summarizer"
                      description="AI-generated summaries of papers"
                      checked={settings.enableSummarizer}
                      onCheckedChange={settings.setEnableSummarizer}
                    />
                    <ToggleRow
                      icon={<MessageSquareText className="h-3.5 w-3.5" />}
                      label="AI Chat"
                      description="Ask questions about a paper"
                      checked={settings.enableChat}
                      onCheckedChange={settings.setEnableChat}
                    />
                    <ToggleRow
                      icon={<Zap className="h-3.5 w-3.5" />}
                      label="Recommendations"
                      description="Suggest related search queries"
                      checked={settings.enableRecommendations}
                      onCheckedChange={settings.setEnableRecommendations}
                    />
                    <ToggleRow
                      icon={<TrendingUp className="h-3.5 w-3.5" />}
                      label="Trend Analysis"
                      description="Research trend insights"
                      checked={settings.enableTrends}
                      onCheckedChange={settings.setEnableTrends}
                    />
                  </div>
                </div>

                {/* Connection Test */}
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleTestConnection}
                    disabled={testStatus === 'testing'}
                    className="h-8 text-xs gap-1.5 cursor-pointer"
                  >
                    {testStatus === 'testing' ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Zap className="h-3.5 w-3.5" />
                    )}
                    Test Connection
                  </Button>
                  <span className="flex items-center gap-1.5 text-xs">
                    {testStatus === 'idle' && (
                      <>
                        {configured ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
                            <span className="text-green-600 dark:text-green-400">Configured</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3.5 w-3.5 text-muted-foreground/50" />
                            <span className="text-muted-foreground">Not configured</span>
                          </>
                        )}
                      </>
                    )}
                    {testStatus === 'success' && (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
                        <span className="text-green-600 dark:text-green-400">{testMessage}</span>
                      </>
                    )}
                    {testStatus === 'error' && (
                      <>
                        <XCircle className="h-3.5 w-3.5 text-red-500" />
                        <span className="text-red-500">{testMessage}</span>
                      </>
                    )}
                  </span>
                </div>
              </div>
            </section>

            <Separator />

            {/* ─── Display Preferences ─── */}
            <section>
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-3">
                <LayoutGrid className="h-4 w-4 text-primary" />
                Display Preferences
              </h3>

              <div className="space-y-4">
                {/* Results Per Page */}
                <div className="space-y-1.5">
                  <Label htmlFor="results-per-page" className="text-xs">
                    Results Per Page
                  </Label>
                  <Select
                    value={String(settings.resultsPerPage)}
                    onValueChange={(v) => settings.setResultsPerPage(Number(v) as ResultsPerPage)}
                  >
                    <SelectTrigger id="results-per-page" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="10">10 papers</SelectItem>
                      <SelectItem value="20">20 papers</SelectItem>
                      <SelectItem value="50">50 papers</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Default Sort */}
                <div className="space-y-1.5">
                  <Label htmlFor="default-sort" className="text-xs">
                    Default Sort Order
                  </Label>
                  <Select
                    value={settings.defaultSort}
                    onValueChange={(v) => settings.setDefaultSort(v as DefaultSort)}
                  >
                    <SelectTrigger id="default-sort" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="relevance">Relevance</SelectItem>
                      <SelectItem value="newest">Newest First</SelectItem>
                      <SelectItem value="citations">Most Citations</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Display Density */}
                <div className="space-y-1.5">
                  <Label htmlFor="display-density" className="text-xs">
                    Display Density
                  </Label>
                  <Select
                    value={settings.displayDensity}
                    onValueChange={(v) => settings.setDisplayDensity(v as DisplayDensity)}
                  >
                    <SelectTrigger id="display-density" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="compact">Compact</SelectItem>
                      <SelectItem value="comfortable">Comfortable</SelectItem>
                      <SelectItem value="spacious">Spacious</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Show Abstracts */}
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-xs">Show Abstracts</Label>
                    <p className="text-[11px] text-muted-foreground">
                      Display paper abstracts in search results
                    </p>
                  </div>
                  <Switch
                    checked={settings.showAbstracts}
                    onCheckedChange={settings.setShowAbstracts}
                  />
                </div>
              </div>
            </section>

            <Separator />

            {/* ─── Future Integrations ─── */}
            <section>
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-3">
                <Globe className="h-4 w-4 text-primary" />
                Future Integrations
              </h3>

              <div className="space-y-3">
                <IntegrationCard
                  title="Semantic Scholar"
                  description="Access academic paper metadata, citations, and embeddings via the Semantic Scholar API."
                  comingSoon
                />
                <IntegrationCard
                  title="CrossRef"
                  description="Retrieve DOI metadata, citation counts, and funder information from CrossRef."
                  comingSoon
                />
                <IntegrationCard
                  title="Unpaywall"
                  description="Find open-access PDFs using Unpaywall's database of legal open-access versions."
                  comingSoon
                />
                <IntegrationCard
                  title="OpenAlex"
                  description="Open catalog of the global research system — works, authors, institutions, and more."
                  comingSoon
                />
              </div>
            </section>

            <Separator />

            {/* ─── Actions ─── */}
            <section className="space-y-2">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleExport}
                  className="h-8 text-xs gap-1.5 flex-1 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export Settings
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleImport}
                  className="h-8 text-xs gap-1.5 flex-1 cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Import Settings
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json"
                  className="hidden"
                  onChange={handleFileChange}
                  aria-label="Import settings file"
                />
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleReset}
                className="w-full h-8 text-xs gap-1.5 text-muted-foreground hover:text-destructive cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset to Defaults
              </Button>
            </section>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}

/* ─── Sub-components ─── */

function ToggleRow({
  icon,
  label,
  description,
  checked,
  onCheckedChange,
}: {
  icon: React.ReactNode;
  label: string;
  description: string;
  checked: boolean;
  onCheckedChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="text-muted-foreground shrink-0">{icon}</span>
        <div className="min-w-0">
          <p className="text-xs font-medium text-foreground leading-tight">{label}</p>
          <p className="text-[11px] text-muted-foreground leading-tight">{description}</p>
        </div>
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}

function IntegrationCard({
  title,
  description,
  comingSoon,
}: {
  title: string;
  description: string;
  comingSoon?: boolean;
}) {
  return (
    <Card className="border-border/60">
      <CardHeader className="p-3 pb-0">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xs font-semibold text-foreground flex items-center gap-1.5">
            <BookMarked className="h-3.5 w-3.5 text-muted-foreground" />
            {title}
          </CardTitle>
          {comingSoon && (
            <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
              Coming Soon
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-3 pt-1.5">
        <p className="text-[11px] text-muted-foreground leading-relaxed">{description}</p>
      </CardContent>
    </Card>
  );
}