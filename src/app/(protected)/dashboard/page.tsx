
<<<<<<< HEAD
import Image from "next/image";
=======
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  ChevronRight,
  Eye,
  MousePointerClick,
  RefreshCw,
  UserCheck,
  Users,
} from "lucide-react";

import { useGetAnalyticsQuery } from "@/lib/services/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { cn } from "@/lib/utils";
import { StatCard, StatCardProps, StatCardSkeleton } from "@/components/dashboard/stat-card";
import { AnalyticsChart, AnalyticsChartSkeleton } from "@/components/dashboard/analytics-chart";
import { TopPagesTable, TopPagesTableSkeleton } from "@/components/dashboard/top-pages-table";

/**
 * The API currently returns a fixed window (last 7 days) with no period
 * parameter — only "7 Days" is enabled until the backend supports filtering.
 */
const PERIODS = [
  { value: "today", label: "Today", enabled: false },
  { value: "7d", label: "7 Days", enabled: true },
  { value: "30d", label: "30 Days", enabled: false },
] as const;

export default function Dashboard() {
  const { data, isLoading, isFetching, isError, isSuccess, requestId, refetch } =
    useGetAnalyticsQuery();

  const analytics = data?.data;
  const hasData = Boolean(analytics);
  const showSkeletons = isLoading && !hasData;

  // Small "Updated HH:MM" indicator; null on first render avoids hydration issues.
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  useEffect(() => {
    if (isSuccess) {
      setUpdatedAt(
        new Date().toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    }
  }, [isSuccess, requestId]);

  const stats: StatCardProps[] = [
    {
      title: "Total Views",
      value: analytics?.total_views,
      description: "All page views in the last 7 days",
      icon: Eye,
    },
    {
      title: "Unique Visitors",
      value: analytics?.unique_visitors,
      description: "Distinct visitors in the last 7 days",
      icon: Users,
    },
    {
      title: "Total Sessions",
      value: analytics?.total_sessions,
      description: "Total browsing sessions",
      icon: MousePointerClick,
    },
    {
      title: "Today's Views",
      value: analytics?.today_views,
      description: "Page views recorded today",
      icon: CalendarDays,
    },
    {
      title: "Today's Visitors",
      value: analytics?.today_visitors,
      description: "Unique visitors recorded today",
      icon: UserCheck,
    },
  ];
>>>>>>> c9cf0b4 (done anayleit)

export default function dashboard() {
  return (
<<<<<<< HEAD
          <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">
        <Image
          className="dark:invert h-5 w-[100px]"
          src="/next.svg"
          alt="Next.js logo"
          width={100}
          height={20}
          priority
        />
        <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
          <h1 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50">
            To get started, edit the{" "}
            <code className="rounded bg-black/[.06] px-1.5 py-0.5 font-mono text-[0.9em] dark:bg-white/[.08]">
              page.tsx
            </code>{" "}
            file.
          </h1>
          <p className="max-w-md text-lg leading-8 text-zinc-600 dark:text-zinc-400">
            Looking for a starting point or more instructions? Head over to{" "}
            <a
              href="https://vercel.com/templates?framework=next.js&utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
              className="font-medium text-zinc-950 dark:text-zinc-50"
            >
              Templates
            </a>{" "}
            or the{" "}
            <a
              href="https://nextjs.org/learn?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
              className="font-medium text-zinc-950 dark:text-zinc-50"
            >
              Learning
            </a>{" "}
            center.
          </p>
        </div>
        <div className="flex flex-col gap-4 text-base font-medium sm:flex-row">
          <a
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground px-5 text-background transition-colors hover:bg-[#383838] dark:hover:bg-[#ccc] md:w-[158px]"
            href="https://vercel.com/new?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Image
              className="dark:invert h-[14px] w-4"
              src="/vercel.svg"
              alt="Vercel logomark"
              width={16}
              height={14}
            />
            Deploy Now
          </a>
          <a
            className="flex h-12 w-full items-center justify-center rounded-full border border-solid border-black/[.08] px-5 transition-colors hover:border-transparent hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-[#1a1a1a] md:w-[158px]"
            href="https://nextjs.org/docs?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
            target="_blank"
            rel="noopener noreferrer"
          >
            Documentation
          </a>
=======
    <TooltipProvider>
      <main className="min-h-screen w-full bg-background p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-7xl space-y-6 sm:space-y-8">
          {/* Header */}
          <header className="animate-in fade-in slide-in-from-bottom-2 fill-mode-both duration-500 space-y-4">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-sm text-muted-foreground"
            >
              <Link href="/" className="transition-colors hover:text-foreground">
                Dashboard
              </Link>
              <ChevronRight className="size-3.5" aria-hidden="true" />
              <span className="font-medium text-foreground">Analytics</span>
            </nav>

            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  Analytics
                </h1>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  Overview of your website traffic and engagement
                  {updatedAt && ` · Updated ${updatedAt}`}.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Period selector — placeholder until the API supports periods */}
                <div className="inline-flex items-center rounded-lg border bg-muted/40 p-1">
                  {PERIODS.map((period) => {
                    const trigger = (
                      <Button
                        key={period.value}
                        variant="ghost"
                        size="sm"
                        disabled={!period.enabled}
                        className={cn(
                          "h-7 px-3 text-xs",
                          period.value === "7d" &&
                            "bg-background text-foreground shadow-sm"
                        )}
                      >
                        {period.label}
                      </Button>
                    );

                    if (period.enabled) return trigger;

                    return (
                      <Tooltip key={period.value}>
                        <TooltipTrigger
                          render={<span />}
                          className="rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {trigger}
                        </TooltipTrigger>
                        <TooltipContent side="bottom">
                          Period filtering is not available yet
                        </TooltipContent>
                      </Tooltip>
                    );
                  })}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => refetch()}
                  disabled={isFetching}
                  className="gap-2"
                >
                  <RefreshCw
                    className={cn(
                      "size-4",
                      isFetching && "animate-spin motion-reduce:animate-none"
                    )}
                    aria-hidden="true"
                  />
                  {isFetching ? "Refreshing..." : "Refresh"}
                </Button>
              </div>
            </div>
          </header>

          {/* Error banner — shown alongside stale data during failed refetches */}
          {isError && (
            <div
              role="alert"
              className="flex animate-in fade-in duration-300 flex-col gap-3 rounded-xl border border-destructive/40 bg-destructive/5 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="text-sm font-medium text-destructive">
                  Failed to load analytics
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Something went wrong while fetching analytics data. Please try again.
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => refetch()}
                disabled={isFetching}
                className="shrink-0 gap-2 self-start sm:self-auto"
              >
                <RefreshCw
                  className={cn(
                    "size-4",
                    isFetching && "animate-spin motion-reduce:animate-none"
                  )}
                  aria-hidden="true"
                />
                Try again
              </Button>
            </div>
          )}

          {/* No data at all (no error, nothing returned) */}
          {!showSkeletons && !isError && !hasData && (
            <Card className="flex animate-in fade-in duration-300 flex-col items-center justify-center gap-2 py-16 text-center">
              <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                <Eye className="size-5 text-muted-foreground" aria-hidden="true" />
              </div>
              <p className="text-sm font-medium">No analytics data yet</p>
              <p className="text-xs text-muted-foreground">
                Metrics will appear here once visitors start browsing your site.
              </p>
            </Card>
          )}

          {hasData && analytics && (
            <>
              {/* Statistics */}
              <section
                aria-label="Analytics statistics"
                aria-busy={showSkeletons}
                className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5"
              >
                {showSkeletons
                  ? Array.from({ length: stats.length }).map((_, index) => (
                      <StatCardSkeleton key={index} index={index} />
                    ))
                  : stats.map((stat, index) => (
                      <StatCard key={stat.title} {...stat} index={index} />
                    ))}
              </section>

              {/* Daily views chart */}
              <section aria-label="Daily views chart" aria-busy={showSkeletons}>
                {showSkeletons ? (
                  <AnalyticsChartSkeleton />
                ) : (
                  <AnalyticsChart data={analytics.daily_views} />
                )}
              </section>

              {/* Top pages */}
              <section aria-label="Top pages" aria-busy={showSkeletons}>
                {showSkeletons ? (
                  <TopPagesTableSkeleton />
                ) : (
                  <TopPagesTable pages={analytics.top_pages} />
                )}
              </section>
            </>
          )}
>>>>>>> c9cf0b4 (done anayleit)
        </div>
      </main>


  );
}
