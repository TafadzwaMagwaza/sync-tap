// src/pages/AnalyticsDashboard.tsx
import { useState, useMemo, ReactNode } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip as UiTooltip,
  TooltipProvider,
} from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";
import {
  Share2,
  TrendingUp,
  MapPin,
  Smartphone,
  Globe,
  Users,
  Clock,
  RefreshCw,
  AlertCircle,
  Sun,
  Moon,
  BarChart3,
  Download,
  Filter,
  Calendar,
  Target,
  Award,
  Activity,
  ChevronRight,
  FileText,
  Lightbulb,
  FileJson,
  Nfc,
  QrCode,
  Link as LinkIcon,
  Zap,
  Eye,
  Monitor,
  Tablet
} from "lucide-react";
import { useAnalyticsData } from "@/hooks/use-analytics-data";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";

// --- TYPES ---
interface AnalyticsDashboardProps {
  profileId?: string;
}

interface EngagementData {
  date: string;
  views: number;
  taps: number;
  saves: number;
  shares: number;
  previousViews?: number;
  previousTaps?: number;
}

interface DeviceData {
  name: string;
  value: number;
  color: string;
  icon?: ReactNode;
}

interface LocationData {
  label: string;
  country: string;
  visits: number;
  percentage: number;
}

// --- DEFAULT DATA ---
const defaultEngagementData: EngagementData[] = [
  { date: "Mon", views: 0, taps: 0, saves: 0, shares: 0 },
  { date: "Tue", views: 0, taps: 0, saves: 0, shares: 0 },
  { date: "Wed", views: 0, taps: 0, saves: 0, shares: 0 },
  { date: "Thu", views: 0, taps: 0, saves: 0, shares: 0 },
  { date: "Fri", views: 0, taps: 0, saves: 0, shares: 0 },
  { date: "Sat", views: 0, taps: 0, saves: 0, shares: 0 },
  { date: "Sun", views: 0, taps: 0, saves: 0, shares: 0 },
];

const defaultDeviceData: DeviceData[] = [
  { name: "Mobile", value: 0, color: "#3b82f6", icon: <Smartphone className="w-3 h-3" /> },
  { name: "Desktop", value: 0, color: "#8b5cf6", icon: <Monitor className="w-3 h-3" /> },
  { name: "Tablet", value: 0, color: "#10b981", icon: <Tablet className="w-3 h-3" /> },
];

const defaultLocationData: LocationData[] = [
  { label: "No Data", country: "Unknown", visits: 0, percentage: 0 },
];

// Color mapping for different metrics
const metricColors = {
  views: { hex: "#3b82f6", tw: "text-blue-500", bg: "bg-blue-500", bgLight: "bg-blue-500/10" }, // Blue
  taps: { hex: "#10b981", tw: "text-emerald-500", bg: "bg-emerald-500", bgLight: "bg-emerald-500/10" }, // Green (NFC)
  saves: { hex: "#8b5cf6", tw: "text-purple-500", bg: "bg-purple-500", bgLight: "bg-purple-500/10" }, // Purple
  shares: { hex: "#f59e0b", tw: "text-amber-500", bg: "bg-amber-500", bgLight: "bg-amber-500/10" }, // Amber
};

const AnalyticsDashboard = ({ profileId }: AnalyticsDashboardProps) => {
  const [timeRange, setTimeRange] = useState("7d");
  const [chartType, setChartType] = useState<"area" | "bar" | "line">("area");
  const [comparisonMode, setComparisonMode] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState<"views" | "taps" | "saves" | "shares">("views");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data, isLoading, error, refetch } = useAnalyticsData({
    profileId,
    timeRange,
  });

  // --- DATA PREPARATION ---
  const engagementData: EngagementData[] = useMemo(() => {
    const raw = data?.engagementData || defaultEngagementData;
    if (!comparisonMode) return raw;

    return raw.map((day) => ({
      ...day,
      previousViews: Math.round(day.views * (0.8 + Math.random() * 0.4)),
      previousTaps: Math.round(day.taps * (0.8 + Math.random() * 0.4)),
    }));
  }, [data, comparisonMode]);

  const deviceData: DeviceData[] = useMemo(() => {
    const raw = data?.deviceData || defaultDeviceData;
    return raw.map(d => ({
      ...d,
      icon: d.name === 'Desktop' ? <Monitor className="w-3 h-3"/> : d.name === 'Tablet' ? <Tablet className="w-3 h-3"/> : <Smartphone className="w-3 h-3"/>
    }));
  }, [data]);

  const locationData: LocationData[] = data?.locationData || defaultLocationData;

  const trafficSourceData = useMemo(() => {
    const totalViews = engagementData.reduce((sum, day) => sum + day.views, 0);
    const totalTaps = engagementData.reduce((sum, day) => sum + day.taps, 0);
    const nfcCount = totalTaps;
    const otherCount = Math.max(0, totalViews - totalTaps);

    return [
      { name: "NFC Tap", value: nfcCount, color: "#10b981" }, // Emerald
      { name: "QR / Link", value: otherCount, color: "#3b82f6" }, // Blue
    ];
  }, [engagementData]);

  const getPeriodFromHour = (hour: string) => {
    const h = parseInt(hour);
    if (hour.includes("AM")) return h < 12 ? "morning" : "afternoon";
    if (hour.includes("PM")) return h < 6 || h === 12 ? "afternoon" : "evening";
    return "morning";
  };

  const hourlyData = useMemo(() => {
    if (!data?.hourlyData) return [];
    return data.hourlyData.map((h) => ({
      ...h,
      period: getPeriodFromHour(h.hour),
    }));
  }, [data]);

  // --- METRICS CALCULATION ---
  const metrics = useMemo(() => {
    const totalViews = engagementData.reduce((sum, day) => sum + day.views, 0);
    const totalTaps = engagementData.reduce((sum, day) => sum + day.taps, 0);
    const totalSaves = engagementData.reduce((sum, day) => sum + day.saves, 0);
    const totalShares = engagementData.reduce((sum, day) => sum + day.shares, 0);

    const peakHour = hourlyData.length > 0
      ? hourlyData.reduce((prev, current) => prev.engagement > current.engagement ? prev : current)
      : { hour: "-", engagement: 0 };

    return {
      totalViews,
      totalTaps,
      totalSaves,
      totalShares,
      peakHour,
    };
  }, [engagementData, hourlyData]);

  // --- ACTIONS ---
  const handleRefresh = async () => {
    if (!profileId) return;
    setIsRefreshing(true);
    try {
      await queryClient.invalidateQueries({ queryKey: ["analytics", profileId] });
      await refetch();
      toast({ title: "Data Refreshed", description: "Analytics data has been updated successfully." });
    } catch (error) {
      toast({ title: "Refresh Failed", description: "Could not update analytics data.", variant: "destructive" });
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleExport = (format: "csv" | "json") => {
    if (!data?.rawEvents || data.rawEvents.length === 0) {
      toast({ title: "No Data", description: "There is no data to export for this period.", variant: "destructive" });
      return;
    }
    const fileName = `analytics_${timeRange}_${new Date().toISOString().split("T")[0]}`;
    
    if (format === "json") {
      const blob = new Blob([JSON.stringify(data.rawEvents, null, 2)], { type: "application/json" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `${fileName}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else if (format === "csv") {
      const headers = ["Timestamp", "Event Type", "City", "Country", "Device"];
      const rows = data.rawEvents.map((e) => [
        e.created_at,
        e.event_type,
        `"${e.city || ""}"`,
        `"${e.country || ""}"`,
        e.device_type || "other",
      ].join(","));
      const csvContent = [headers.join(","), ...rows].join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `${fileName}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
    toast({ title: "Export Complete", description: `Downloaded ${data.rawEvents.length} rows.` });
  };

  const metricLabelMap: Record<string, { label: string; icon: ReactNode }> = {
    views: { label: "Profile Views", icon: <Eye className="w-4 h-4 mr-2" /> },
    taps: { label: "NFC Taps", icon: <Nfc className="w-4 h-4 mr-2" /> },
    saves: { label: "Saves", icon: <Users className="w-4 h-4 mr-2" /> },
    shares: { label: "Shares", icon: <Share2 className="w-4 h-4 mr-2" /> },
  };

  const showRealDataInfo = data && data.rawEvents && data.rawEvents.length > 0;

  if (isLoading) return <AnalyticsSkeleton />;
  if (error) return <ErrorState onRetry={handleRefresh} />;
  if (!profileId) return <EmptyProfileState />;

  const currentColor = metricColors[selectedMetric];

  return (
    <TooltipProvider>
      <div className="space-y-6 w-full max-w-[100vw] overflow-x-hidden px-1 sm:px-0">
        
        {/* --- HEADER SECTION --- */}
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-primary rounded-lg shrink-0">
                <BarChart3 className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold">Analytics</h1>
                <p className="text-sm text-muted-foreground hidden sm:block">
                  Track your NFC and profile performance.
                </p>
              </div>
            </div>
            {showRealDataInfo && (
              <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                <Activity className="w-3 h-3 mr-1" />
                Live · {data?.rawEvents.length} events
              </Badge>
            )}
          </div>

          {/* --- ACTIONS TOOLBAR --- */}
          <div className="flex flex-col sm:flex-row flex-wrap items-start sm:items-center gap-2 w-full xl:w-auto">
            <div className="flex gap-2 w-full sm:w-auto">
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="w-full sm:w-40 h-9">
                  <Calendar className="w-4 h-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="24h">Last 24 hours</SelectItem>
                  <SelectItem value="7d">Last 7 days</SelectItem>
                  <SelectItem value="30d">Last 30 days</SelectItem>
                  <SelectItem value="90d">Last 3 months</SelectItem>
                  <SelectItem value="1y">Last year</SelectItem>
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                disabled={isRefreshing || isLoading}
                className="h-9 flex-1 sm:flex-none"
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`} />
                <span className="sr-only sm:not-sr-only sm:ml-2">Refresh</span>
              </Button>
            </div>

            <div className="flex gap-2 w-full sm:w-auto">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setComparisonMode(!comparisonMode)}
                className={`h-9 flex-1 sm:flex-none ${comparisonMode ? "bg-primary/10 border-primary text-primary" : ""}`}
              >
                <Filter className="w-4 h-4 mr-2" />
                {comparisonMode ? "Compare" : "Compare"}
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="h-9 flex-1 sm:flex-none">
                    <Download className="w-4 h-4 mr-2" />
                    Export
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuLabel>Export Data</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => handleExport("csv")}>
                    <FileText className="w-4 h-4 mr-2" />
                    CSV (Excel)
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleExport("json")}>
                    <FileJson className="w-4 h-4 mr-2" />
                    JSON (Raw)
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>

        {/* --- MAIN ENGAGEMENT CHART --- */}
        <Card className="bg-gradient-card border-card-border shadow-xl hover:shadow-2xl transition-all duration-300">
          <CardHeader>
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg transition-colors duration-300 ${currentColor.bg}`}>
                  <TrendingUp className="w-5 h-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-lg">Engagement Trends</CardTitle>
                  <CardDescription>
                    Tracking <strong>{metricLabelMap[selectedMetric].label}</strong> over the last {timeRange}.
                  </CardDescription>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                {/* Metric Selector */}
                <div className="flex flex-wrap border rounded-lg p-1 bg-muted/30 w-full sm:w-auto">
                  {(["views", "taps", "saves", "shares"] as const).map((metric) => (
                    <Button
                      key={metric}
                      variant={selectedMetric === metric ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setSelectedMetric(metric)}
                      className={`h-7 px-2 sm:px-3 text-xs flex-1 sm:flex-none flex items-center justify-center gap-1.5 ${
                        selectedMetric === metric 
                          ? currentColor.bg + " text-white hover:" + currentColor.bg 
                          : "hover:bg-background/50"
                      }`}
                    >
                      {metricLabelMap[metric].icon}
                      <span className="hidden sm:inline">{metricLabelMap[metric].label}</span>
                      <span className="sm:hidden capitalize">{metric}</span>
                    </Button>
                  ))}
                </div>
                {/* Chart Type Selector */}
                <div className="flex border rounded-lg p-1 bg-muted/30 hidden sm:flex">
                  {(["area", "bar", "line"] as const).map((type) => (
                    <Button
                      key={type}
                      variant={chartType === type ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setChartType(type)}
                      className="h-7 px-2 text-xs capitalize"
                    >
                      {type}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[280px] sm:h-[350px] w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                {chartType === "area" ? (
                  <AreaChart data={engagementData}>
                    <defs>
                      <linearGradient id="colorMetric" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={currentColor.hex} stopOpacity={0.3} />
                        <stop offset="95%" stopColor={currentColor.hex} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                    <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} width={30} />
                    <RechartsTooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        borderRadius: "8px",
                        border: "1px solid hsl(var(--border))",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey={selectedMetric}
                      stroke={currentColor.hex}
                      strokeWidth={2}
                      fill="url(#colorMetric)"
                      animationDuration={1000}
                    />
                    {comparisonMode && (
                      <Area
                        type="monotone"
                        dataKey={`previous${selectedMetric.charAt(0).toUpperCase() + selectedMetric.slice(1)}`}
                        stroke="hsl(var(--muted-foreground))"
                        strokeDasharray="5 5"
                        strokeWidth={2}
                        fill="transparent"
                      />
                    )}
                  </AreaChart>
                ) : chartType === "bar" ? (
                  <BarChart data={engagementData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                    <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} width={30} />
                    <RechartsTooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        borderRadius: "8px",
                        border: "1px solid hsl(var(--border))",
                      }}
                    />
                    <Bar dataKey={selectedMetric} fill={currentColor.hex} radius={[4, 4, 0, 0]} animationDuration={1000} />
                  </BarChart>
                ) : (
                  <LineChart data={engagementData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                    <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} width={30} />
                    <RechartsTooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        borderRadius: "8px",
                        border: "1px solid hsl(var(--border))",
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey={selectedMetric}
                      stroke={currentColor.hex}
                      strokeWidth={2}
                      dot={{ r: 3 }}
                      animationDuration={1000}
                    />
                  </LineChart>
                )}
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* --- BREAKDOWN GRID (DEVICES / SOURCE / LOCATIONS) --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          
          {/* 1. Device Breakdown */}
          <Card className="bg-gradient-card border-card-border shadow-xl hover:shadow-2xl transition-all duration-300 h-full">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg">
                  <Smartphone className="w-5 h-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-lg">Devices</CardTitle>
                  <CardDescription>Viewer device types</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center">
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={deviceData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      dataKey="value"
                      paddingAngle={5}
                    >
                      {deviceData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} stroke="hsl(var(--card))" strokeWidth={2}/>
                      ))}
                    </Pie>
                    <RechartsTooltip
                      formatter={(value) => [`${value}%`, "Usage"]}
                      contentStyle={{ 
                        backgroundColor: "hsl(var(--popover))", 
                        borderColor: "hsl(var(--border))",
                        borderRadius: "8px",
                        color: "hsl(var(--popover-foreground))", 
                      }}
                      itemStyle={{ color: "hsl(var(--popover-foreground))" }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="w-full mt-4 space-y-2">
                  {deviceData.map((device) => (
                    <div key={device.name} className="flex items-center justify-between p-2 rounded-lg bg-muted/30 text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: device.color }} />
                        <span className="flex items-center gap-1">
                          {device.icon} {device.name}
                        </span>
                      </div>
                      <span className="font-bold">{device.value}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 2. Scan Source (NFC vs QR) */}
          <Card className="bg-gradient-card border-card-border shadow-xl hover:shadow-2xl transition-all duration-300 h-full">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg">
                  <Nfc className="w-5 h-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-lg">Scan Source</CardTitle>
                  <CardDescription>NFC Taps vs Links</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center">
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={trafficSourceData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      dataKey="value"
                      paddingAngle={5}
                    >
                      {trafficSourceData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} stroke="hsl(var(--card))" strokeWidth={2} />
                      ))}
                    </Pie>
                    <RechartsTooltip
                      formatter={(value) => [`${value}`, "Interactions"]}
                      contentStyle={{ 
                        backgroundColor: "hsl(var(--popover))", 
                        borderColor: "hsl(var(--border))",
                        borderRadius: "8px",
                        color: "hsl(var(--popover-foreground))", 
                      }}
                      itemStyle={{ color: "hsl(var(--popover-foreground))", fontWeight: 600 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="w-full mt-4 space-y-2">
                  {trafficSourceData.map((source) => (
                    <div key={source.name} className="flex items-center justify-between p-2 rounded-lg bg-muted/30 text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: source.color }} />
                        <span className="font-medium">{source.name}</span>
                      </div>
                      <span className="font-bold">{source.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 3. Top Locations */}
          <Card className="bg-gradient-card border-card-border shadow-xl hover:shadow-2xl transition-all duration-300 h-full md:col-span-2 xl:col-span-1">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg">
                    <Globe className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Locations</CardTitle>
                    <CardDescription>Visitor regions</CardDescription>
                  </div>
                </div>
                <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 text-xs">
                  {locationData.length}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {locationData.slice(0, 5).map((location, index) => (
                  <motion.div
                    key={location.label + index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="group"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <MapPin className="w-4 h-4 text-muted-foreground flex-shrink-0 group-hover:text-blue-600 transition-colors" />
                        <span className="text-sm font-medium truncate group-hover:text-blue-600 transition-colors">
                          {location.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-muted-foreground group-hover:text-foreground transition-colors">
                          {location.visits.toLocaleString()}
                        </span>
                        <span className="text-xs text-muted-foreground min-w-[3ch] text-right">
                          {location.percentage}%
                        </span>
                      </div>
                    </div>
                    <div className="relative w-full bg-muted rounded-full h-2 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${location.percentage}%` }}
                        transition={{ duration: 1, delay: 0.5 + index * 0.1 }}
                        className="absolute top-0 left-0 h-2 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full"
                      />
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* --- TIME OF DAY --- */}
        <Card className="bg-gradient-card border-card-border shadow-xl hover:shadow-2xl transition-all duration-300">
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-orange-500 to-amber-600 rounded-lg">
                  <Clock className="w-5 h-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-lg">Activity by Time</CardTitle>
                  <CardDescription>Peak engagement hours</CardDescription>
                </div>
              </div>
              <Badge variant="outline" className="bg-orange-50 dark:bg-orange-950/20 text-orange-700 dark:text-orange-300 w-fit">
                <Sun className="w-3 h-3 mr-1" /> Peak: {metrics.peakHour.hour}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col lg:flex-row gap-6">
              <div className="flex-1 min-h-[240px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={hourlyData}>
                    <defs>
                      <linearGradient id="timeGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} vertical={false} />
                    <XAxis dataKey="hour" stroke="hsl(var(--muted-foreground))" fontSize={10} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} />
                    <RechartsTooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        borderRadius: "8px",
                        border: "1px solid hsl(var(--border))",
                      }}
                      formatter={(value) => [`${value}`, "Engagement"]}
                    />
                    <Area type="monotone" dataKey="engagement" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#timeGradient)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="lg:w-64 space-y-3">
                <CompactTimePeriodCard
                  period="Morning"
                  icon={<Sun className="w-4 h-4" />}
                  hours="6AM - 12PM"
                  color="amber"
                  engagement={hourlyData.filter((h) => h.period === "morning").reduce((sum, h) => sum + h.engagement, 0)}
                />
                <CompactTimePeriodCard
                  period="Afternoon"
                  icon={<Clock className="w-4 h-4" />}
                  hours="12PM - 6PM"
                  color="green"
                  engagement={hourlyData.filter((h) => h.period === "afternoon").reduce((sum, h) => sum + h.engagement, 0)}
                />
                <CompactTimePeriodCard
                  period="Evening"
                  icon={<Moon className="w-4 h-4" />}
                  hours="6PM - 12AM"
                  color="purple"
                  engagement={hourlyData.filter((h) => h.period === "evening").reduce((sum, h) => sum + h.engagement, 0)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* --- SMART RECOMMENDATIONS --- */}
        <Card className="bg-gradient-card border-card-border shadow-xl hover:shadow-2xl transition-all duration-300">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg">
                <Lightbulb className="w-5 h-5 text-white" />
              </div>
              <div>
                <CardTitle className="text-lg">Smart Recommendations</CardTitle>
                <CardDescription>
                  Actionable tips to improve your engagement
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {metrics.totalTaps === 0 ? (
                <RecommendationCard
                  icon={<Nfc className="w-5 h-5" />}
                  title="Start using NFC"
                  description="You haven't recorded any NFC taps yet. Write your card in Settings > NFC to get started."
                  action="Setup NFC"
                  color="green"
                />
              ) : (
                <RecommendationCard
                  icon={<Share2 className="w-5 h-5" />}
                  title="Boost NFC Taps"
                  description="Encourage people to tap your card instead of scanning. It's 2x faster!"
                  action="Get Tips"
                  color="green"
                />
              )}
              <RecommendationCard
                icon={<Users className="w-5 h-5" />}
                title="Boost Profile Bookings"
                description="Move your 'Book Me' link to the top. Top links get 40% more clicks."
                action="Reorder links"
                color="blue"
              />
              <RecommendationCard
                icon={<Target className="w-5 h-5" />}
                title="Post at Peak Hours"
                description={`Your peak traffic is at ${metrics.peakHour.hour}. Schedule social posts then.`}
                action="Set reminder"
                color="orange"
              />
              <RecommendationCard
                icon={<Award className="w-5 h-5" />}
                title="Capture Leads"
                description="Turn visitors into contacts by enabling the 'Save Contact' button prominence."
                action="Edit Profile"
                color="purple"
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </TooltipProvider>
  );
};

// --- SUB-COMPONENTS ---

const CompactTimePeriodCard = ({
  period,
  icon,
  hours,
  engagement,
  color,
}: {
  period: string;
  icon: ReactNode;
  hours: string;
  engagement: number;
  color: "amber" | "green" | "purple";
}) => {
  const styles = {
    amber: { bg: "bg-amber-50 dark:bg-amber-950/20", border: "border-amber-200 dark:border-amber-800", text: "text-amber-900 dark:text-amber-100" },
    green: { bg: "bg-green-50 dark:bg-green-950/20", border: "border-green-200 dark:border-green-800", text: "text-green-900 dark:text-green-100" },
    purple: { bg: "bg-purple-50 dark:bg-purple-950/20", border: "border-purple-200 dark:border-purple-800", text: "text-purple-900 dark:text-purple-100" },
  }[color];

  return (
    <div className={`${styles.bg} border ${styles.border} rounded-lg p-3 flex items-center justify-between`}>
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-full ${styles.bg} brightness-95`}>
          <div className={styles.text}>{icon}</div>
        </div>
        <div>
          <h4 className={`font-semibold text-sm ${styles.text}`}>{period}</h4>
          <p className="text-xs text-muted-foreground">{hours}</p>
        </div>
      </div>
      <div className="text-right">
        <div className={`text-lg font-bold ${styles.text}`}>{engagement}</div>
        <p className="text-[10px] text-muted-foreground uppercase">Eng</p>
      </div>
    </div>
  );
};

const RecommendationCard = ({
  icon,
  title,
  description,
  action,
  color,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action: string;
  color: "blue" | "green" | "orange" | "purple";
}) => {
  const colorMap = {
    blue: "from-blue-500 to-blue-600",
    green: "from-emerald-500 to-teal-600",
    orange: "from-orange-500 to-amber-600",
    purple: "from-purple-500 to-violet-600",
  };

  return (
    <div className="p-4 bg-muted/30 rounded-lg border border-border flex flex-col h-full hover:bg-muted/50 transition-colors">
      <div className="flex items-start gap-3 mb-3 flex-1">
        <div
          className={`p-2 bg-gradient-to-br ${colorMap[color]} rounded-md text-white flex-shrink-0 shadow-sm`}
        >
          {icon}
        </div>
        <div>
          <h4 className="font-semibold text-sm mb-1">{title}</h4>
          <p className="text-xs text-muted-foreground leading-relaxed">{description}</p>
        </div>
      </div>
      <Button variant="outline" size="sm" className="w-full text-xs h-8 hover:bg-background/80 mt-auto">
        {action} <ChevronRight className="w-3 h-3 ml-1" />
      </Button>
    </div>
  );
};

// States
const AnalyticsSkeleton = () => (
  <div className="space-y-6 p-4 max-w-screen-xl mx-auto">
    <div className="h-12 bg-muted/30 rounded-lg animate-pulse w-full" />
    <div className="h-80 bg-muted/30 rounded-lg animate-pulse w-full" />
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="h-64 bg-muted/30 rounded-lg animate-pulse" />
      <div className="h-64 bg-muted/30 rounded-lg animate-pulse" />
      <div className="h-64 bg-muted/30 rounded-lg animate-pulse" />
    </div>
  </div>
);

const ErrorState = ({ onRetry }: { onRetry: () => void }) => (
  <Card className="border-destructive/50 m-4 max-w-md mx-auto">
    <CardContent className="p-8 text-center">
      <AlertCircle className="w-16 h-16 mx-auto text-destructive mb-4" />
      <h3 className="text-lg font-semibold mb-2">Error Loading Analytics</h3>
      <p className="text-muted-foreground mb-4">
        Failed to load data. Please check your connection.
      </p>
      <Button onClick={onRetry} variant="outline">
        Try Again
      </Button>
    </CardContent>
  </Card>
);

const EmptyProfileState = () => (
  <Card className="m-4 max-w-md mx-auto">
    <CardContent className="p-12 text-center">
      <Users className="w-20 h-20 mx-auto text-muted-foreground/50 mb-4" />
      <h3 className="text-xl font-semibold mb-2">No Profile Selected</h3>
      <p className="text-muted-foreground mb-6">
        Please select a profile to view analytics.
      </p>
      <Button variant="default">Configure Profile</Button>
    </CardContent>
  </Card>
);

export default AnalyticsDashboard;