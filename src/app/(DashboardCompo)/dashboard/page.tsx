"use client";

import DashboardOverview from '@/components/Dashboard/DashboardOverview'
import { statsApi } from '@/service/stats'
import { STATS } from '@/service/type'
import React, { useEffect, useState } from 'react'

// Stats are admin-only, so they load in the browser where the admin's token is attached.
export default function DashboardPage() {
  const [stats, setStats] = useState<STATS>({ usersCount: 0, projectsCount: 0, reviewsCount: 0, blogsCount: 0 });

  useEffect(() => {
    statsApi
      .getStats()
      .then((data) =>
        setStats({
          usersCount: data?.usersCount ?? 0,
          projectsCount: data?.projectsCount ?? 0,
          reviewsCount: data?.reviewsCount ?? 0,
          blogsCount: data?.blogsCount ?? 0,
        })
      )
      .catch(() => {});
  }, []);

  return (
    <div className="py-10">
        <DashboardOverview stats={stats} />
    </div>
  )
}
