'use client';
import { useEffect, useState } from 'react';
import LearnerLayout from '@/components/layout/LearnerLayout';
import StatCard from '@/components/shared/StatCard';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import { getLearnerDashboard } from '@/services/dashboard.service';
import { BookOpen, FolderOpen } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import PlanBadge from '@/components/shared/PlanBadge';
import FileTypeBadge from '@/components/shared/FileTypeBadge';
import { format } from '@/lib/dateUtils';

export default function LearnerDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getLearnerDashboard().then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return <LearnerLayout title="Dashboard"><LoadingSpinner /></LearnerLayout>;

  return (
    <LearnerLayout title="Dashboard">
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">My Dashboard</h2>
          <p className="text-gray-500 text-sm mt-1">Your learning progress at a glance</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <StatCard title="Assigned Courses" value={data?.stats.assignedCoursesCount} icon={BookOpen} color="emerald" />
          <StatCard title="Assigned Resources" value={data?.stats.assignedResourcesCount} icon={FolderOpen} color="blue" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Recent Courses</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {data?.recentCourses.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-8">No courses assigned yet</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Course</TableHead>
                      <TableHead className="text-right">Resources</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data?.recentCourses.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell>
                          <p className="font-medium text-sm">{c.name}</p>
                          <p className="text-xs text-gray-400 line-clamp-1">{c.description}</p>
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge variant="secondary">{c.resourcesCount}</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Recent Resources</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {data?.recentResources.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-8">No resources assigned yet</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Resource</TableHead>
                      <TableHead>Plan</TableHead>
                      <TableHead>Type</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data?.recentResources.map((r) => (
                      <TableRow key={r.id}>
                        <TableCell>
                          <p className="font-medium text-sm">{r.name}</p>
                          <p className="text-xs text-gray-400">{r.course?.name}</p>
                        </TableCell>
                        <TableCell><PlanBadge plan={r.plan} /></TableCell>
                        <TableCell><FileTypeBadge type={r.fileType} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </LearnerLayout>
  );
}
