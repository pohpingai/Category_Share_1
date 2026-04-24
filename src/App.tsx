import React, { useState, useMemo, useRef } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { getCalculatedData, parseCSV, Year, Category, Country, DataRow } from './data';
import { BulletChart, ChartXAxis, ChartLegend } from './components/BulletChart';
import { TrendingUp, TrendingDown, Minus, Upload } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function App() {
  const [year, setYear] = useState<Year>('2024');
  const [rawData, setRawData] = useState<DataRow[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        const parsed = parseCSV(text);
        setRawData(parsed);
      }
    };
    reader.readAsText(file);
  };

  const data = useMemo(() => getCalculatedData(rawData, year), [rawData, year]);

  // Aggregations for Headline Cards
  const totals = useMemo(() => {
    return data.reduce(
      (acc, row) => {
        acc.nomActual += row.nomActual;
        acc.evoForecast += row.evoForecast;
        acc.crystalForecast += row.crystalForecast;
        return acc;
      },
      { nomActual: 0, evoForecast: 0, crystalForecast: 0 }
    );
  }, [data]);

  const totalDeltaEvo = totals.nomActual - totals.evoForecast;
  const totalVarianceEvo = totals.evoForecast === 0 ? 0 : (totalDeltaEvo / totals.evoForecast) * 100;
  
  const totalDeltaCrystal = totals.nomActual - totals.crystalForecast;
  const totalVarianceCrystal = totals.crystalForecast === 0 ? 0 : (totalDeltaCrystal / totals.crystalForecast) * 100;

  // Aggregations for Asia by Category
  const categoryData = useMemo(() => {
    const map = new Map<Category, { nomActual: number; evoForecast: number; crystalForecast: number }>();
    data.forEach(row => {
      const existing = map.get(row.category) || { nomActual: 0, evoForecast: 0, crystalForecast: 0 };
      existing.nomActual += row.nomActual;
      existing.evoForecast += row.evoForecast;
      existing.crystalForecast += row.crystalForecast;
      map.set(row.category, existing);
    });
    return Array.from(map.entries()).map(([category, vals]) => ({ category, ...vals }));
  }, [data]);

  // Aggregations for Asia by Market
  const marketData = useMemo(() => {
    const map = new Map<Country, { nomActual: number; evoForecast: number; crystalForecast: number }>();
    data.forEach(row => {
      const existing = map.get(row.country) || { nomActual: 0, evoForecast: 0, crystalForecast: 0 };
      existing.nomActual += row.nomActual;
      existing.evoForecast += row.evoForecast;
      existing.crystalForecast += row.crystalForecast;
      map.set(row.country, existing);
    });
    return Array.from(map.entries()).map(([country, vals]) => ({ country, ...vals }));
  }, [data]);

  // Max values for scaling charts
  const maxCategory = Math.max(...categoryData.map(d => Math.max(d.nomActual, d.evoForecast, d.crystalForecast)));
  const maxMarket = Math.max(...marketData.map(d => Math.max(d.nomActual, d.evoForecast, d.crystalForecast)));

  const formatNum = (num: number) => new Intl.NumberFormat('en-US', { notation: "compact", compactDisplay: "short" }).format(num);
  const formatPct = (num: number) => {
    if (num === 0) return '0.0%';
    return `${num > 0 ? '+' : ''}${num.toFixed(1)}%`;
  };

  const VarianceBadge = ({ variance, delta }: { variance: number, delta: number }) => {
    const isPositive = variance > 0;
    const isNeutral = variance === 0;
    
    return (
      <div className={cn(
        "flex items-center gap-1 text-sm font-medium px-2 py-1 rounded-md",
        isPositive ? "bg-emerald-500/10 text-emerald-400" : 
        isNeutral ? "bg-gray-500/10 text-gray-400" : "bg-rose-500/10 text-rose-400"
      )}>
        {isPositive ? <TrendingUp className="w-4 h-4" /> : 
         isNeutral ? <Minus className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
        <span>{formatNum(delta)} ({formatPct(variance)})</span>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-gray-100 p-6 font-sans selection:bg-blue-500/30">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header & Global Filters */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white">Performance Dashboard</h1>
            <p className="text-gray-400 mt-1">Actual vs Forecast Comparison</p>
          </div>
          <div className="flex items-center gap-3">
            <input 
              type="file" 
              accept=".csv" 
              className="hidden" 
              ref={fileInputRef}
              onChange={handleFileUpload}
            />
            <Button 
              variant="outline" 
              className="bg-[#16161a] border-[#27272a] text-white hover:bg-[#27272a] hover:text-white"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload CSV
            </Button>
            <span className="text-sm font-medium text-gray-400 uppercase tracking-wider ml-2">Fiscal Year</span>
            <Select value={year} onValueChange={(v) => setYear(v as Year)}>
              <SelectTrigger className="w-32 bg-[#16161a] border-[#27272a] text-white">
                <SelectValue placeholder="Select Year" />
              </SelectTrigger>
              <SelectContent className="bg-[#16161a] border-[#27272a] text-white">
                <SelectItem value="2024">2024</SelectItem>
                <SelectItem value="2025">2025</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Tabs defaultValue="summary" className="w-full">
          <TabsList className="bg-[#16161a] border border-[#27272a] p-1">
            <TabsTrigger value="summary" className="data-[state=active]:bg-[#27272a] data-[state=active]:text-white">
              Executive Summary
            </TabsTrigger>
            <TabsTrigger value="deep-dive" className="data-[state=active]:bg-[#27272a] data-[state=active]:text-white">
              Market Deep Dive
            </TabsTrigger>
          </TabsList>

          {rawData.length === 0 ? (
            <div className="mt-12 flex flex-col items-center justify-center text-center p-12 border border-dashed border-[#27272a] rounded-xl bg-[#16161a]/50">
              <Upload className="w-12 h-12 text-gray-500 mb-4" />
              <h3 className="text-xl font-medium text-white mb-2">No Data Available</h3>
              <p className="text-gray-400 max-w-md mb-6">
                Please upload your CSV file to view the dashboard. The file should contain Country, Category, and 2024/2025 Actuals and Forecasts.
              </p>
              <Button 
                className="bg-[#3b82f6] hover:bg-[#2563eb] text-white"
                onClick={() => fileInputRef.current?.click()}
              >
                Upload CSV Data
              </Button>
            </div>
          ) : (
            <>
              {/* TAB 1: Executive Summary */}
              <TabsContent value="summary" className="mt-6 space-y-6">
            <div className="mb-2">
              <ChartLegend />
            </div>
            {/* Headline Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="bg-[#16161a] border-[#27272a]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-400 uppercase tracking-wider">Total Nom Actual</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-4xl font-bold text-white">{formatNum(totals.nomActual)}</div>
                  <div className="mt-2 text-sm text-gray-500">Baseline Volume</div>
                </CardContent>
              </Card>
              
              <Card className="bg-[#16161a] border-[#27272a]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-400 uppercase tracking-wider flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-[#10b981]" />
                    Evo Forecast
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-end justify-between">
                    <div className="text-4xl font-bold text-white">{formatNum(totals.evoForecast)}</div>
                    <VarianceBadge variance={totalVarianceEvo} delta={totalDeltaEvo} />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-[#16161a] border-[#27272a]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-400 uppercase tracking-wider flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-[#f43f5e]" />
                    Crystal Forecast
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-end justify-between">
                    <div className="text-4xl font-bold text-white">{formatNum(totals.crystalForecast)}</div>
                    <VarianceBadge variance={totalVarianceCrystal} delta={totalDeltaCrystal} />
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Asia by Category */}
              <Card className="bg-[#16161a] border-[#27272a]">
                <CardHeader>
                  <CardTitle className="text-lg text-white">Asia by Category</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {categoryData.map((cat) => (
                    <BulletChart
                      key={cat.category}
                      label={cat.category}
                      actual={cat.nomActual}
                      evo={cat.evoForecast}
                      crystal={cat.crystalForecast}
                      max={maxCategory}
                      heightClass="h-6"
                      showLabels
                    />
                  ))}
                  <div className="pt-2">
                    <ChartXAxis max={maxCategory} />
                  </div>
                </CardContent>
              </Card>

              {/* Asia by Market */}
              <Card className="bg-[#16161a] border-[#27272a]">
                <CardHeader>
                  <CardTitle className="text-lg text-white">Asia by Market</CardTitle>
                </CardHeader>
                <CardContent className="space-y-5">
                  {marketData.map((market) => (
                    <BulletChart
                      key={market.country}
                      label={market.country}
                      actual={market.nomActual}
                      evo={market.evoForecast}
                      crystal={market.crystalForecast}
                      max={maxMarket}
                      heightClass="h-4"
                    />
                  ))}
                  <div className="pt-2">
                    <ChartXAxis max={maxMarket} />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* TAB 2: Market Deep Dive */}
          <TabsContent value="deep-dive" className="mt-6">
            <div className="mb-6">
              <ChartLegend />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {marketData.map((market) => {
                const ALL_CATEGORIES: Category[] = ["Hatchbacks-G", "Other Vehicles", "Sedan-Cho", "SUV-M"];
                const countryData = ALL_CATEGORIES.map(category => {
                  const existing = data.find(d => d.country === market.country && d.category === category);
                  if (existing) return existing;
                  return {
                    country: market.country,
                    category,
                    nomActual: 0,
                    evoForecast: 0,
                    crystalForecast: 0,
                    deltaEvo: 0,
                    deltaCrystal: 0,
                    varianceEvo: 0,
                    varianceCrystal: 0
                  };
                });
                const localMax = Math.max(...countryData.map(d => Math.max(d.nomActual, d.evoForecast, d.crystalForecast)));
                
                return (
                  <Card key={market.country} className="bg-[#16161a] border-[#27272a] flex flex-col h-[280px]">
                    <CardHeader className="pb-3 border-b border-[#27272a]/50">
                      <CardTitle className="text-lg text-white">{market.country}</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-4 flex-1 flex flex-col justify-between">
                      {countryData.map(cat => (
                        <div key={cat.category} className="grid grid-cols-[100px_1fr_80px] gap-3 items-center">
                          <span className="text-xs font-medium text-gray-200 truncate" title={cat.category}>
                            {cat.category}
                          </span>
                          <BulletChart
                            actual={cat.nomActual}
                            evo={cat.evoForecast}
                            crystal={cat.crystalForecast}
                            max={localMax || 1} // Prevent NaN if all are 0
                            heightClass="h-2"
                            label={undefined}
                            showInsights={false}
                            className="items-center"
                          />
                          <div className="flex flex-col gap-1 text-right">
                            <span className={cn("text-[10px] font-bold px-1.5 py-0.5 rounded-sm inline-block w-full text-center", cat.varianceEvo > 0 ? "bg-emerald-500/10 text-[#10b981]" : cat.varianceEvo < 0 ? "bg-rose-500/10 text-[#ef4444]" : "bg-gray-500/10 text-gray-400")}>
                              E: {formatPct(cat.varianceEvo)}
                            </span>
                            <span className={cn("text-[10px] font-bold px-1.5 py-0.5 rounded-sm inline-block w-full text-center", cat.varianceCrystal > 0 ? "bg-emerald-500/10 text-[#10b981]" : cat.varianceCrystal < 0 ? "bg-rose-500/10 text-[#ef4444]" : "bg-gray-500/10 text-gray-400")}>
                              C: {formatPct(cat.varianceCrystal)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>
            </>
          )}
        </Tabs>
      </div>
    </div>
  );
}
