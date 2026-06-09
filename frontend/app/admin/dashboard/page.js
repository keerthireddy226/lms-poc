'use client';
import { useEffect, useState } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import StatCard from '@/components/shared/StatCard';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import { getAdminDashboard } from '@/services/dashboard.service';
import { Users, BookOpen, FolderOpen, ClipboardList } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { format } from '@/lib/dateUtils';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminDashboard().then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return <AdminLayout title="Dashboard"><LoadingSpinner /></AdminLayout>;

  return (
    <AdminLayout title="Dashboard">
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
          <p className="text-gray-500 text-sm mt-1">Overview of your LMS platform</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total Learners" value={data?.stats.totalLearners} icon={Users} color="indigo" />
          <StatCard title="Total Courses" value={data?.stats.totalCourses} icon={BookOpen} color="emerald" />
          <StatCard title="Total Resources" value={data?.stats.totalResources} icon={FolderOpen} color="amber" />
          <StatCard title="Total Assignments" value={data?.stats.totalAssignments} icon={ClipboardList} color="rose" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Recent Courses</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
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
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Recent Learners</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Learner</TableHead>
                    <TableHead className="text-right">Courses</TableHead>
                    <TableHead className="text-right">Resources</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data?.recentLearners.map((l) => (
                    <TableRow key={l.id}>
                      <TableCell>
                        <p className="font-medium text-sm">{l.name}</p>
                        <p className="text-xs text-gray-400">{l.email}</p>
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant="secondary">{l.assignedCoursesCount}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant="outline">{l.assignedResourcesCount}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Recent Resource Assignments</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Learner</TableHead>
                  <TableHead>Resource</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead>Assigned</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data?.recentResourceAssignments.map((a, i) => (
                  <TableRow key={i}>
                    <TableCell>
                      <p className="font-medium text-sm">{a.user.name}</p>
                      <p className="text-xs text-gray-400">{a.user.email}</p>
                    </TableCell>
                    <TableCell className="text-sm">{a.resource.name}</TableCell>
                    <TableCell className="text-sm text-gray-500">{a.resource.course?.name}</TableCell>
                    <TableCell className="text-sm text-gray-500">{format(a.assignedAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
