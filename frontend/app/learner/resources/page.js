'use client';
import { useEffect, useState, useCallback } from 'react';
import LearnerLayout from '@/components/layout/LearnerLayout';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import EmptyState from '@/components/shared/EmptyState';
import SearchInput from '@/components/shared/SearchInput';
import PlanBadge from '@/components/shared/PlanBadge';
import FileTypeBadge from '@/components/shared/FileTypeBadge';
import { getMyResources, getMyCourses } from '@/services/learner.service';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Download } from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:5000';

export default function LearnerResourcesPage() {
  const [resources, setResources] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('');

  useEffect(() => {
    getMyCourses().then(setCourses);
  }, []);

  const fetchResources = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (courseFilter) params.courseId = courseFilter;
      const data = await getMyResources(params);
      setResources(data);
    } finally {
      setLoading(false);
    }
  }, [search, courseFilter]);

  useEffect(() => { fetchResources(); }, [fetchResources]);

  const handleDownload = (resource) => {
    const url = `${API_BASE}${resource.fileUrl}`;
    const a = document.createElement('a');
    a.href = url;
    a.download = resource.name;
    a.target = '_blank';
    a.click();
  };

  return (
    <LearnerLayout title="My Resources">
      <div className="space-y-5">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">My Resources</h2>
          <p className="text-gray-500 text-sm mt-1">{resources.length} resource(s) assigned to you</p>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap gap-3">
              <div className="flex-1 min-w-48">
                <SearchInput value={search} onChange={setSearch} placeholder="Search resources..." />
              </div>
              <Select value={courseFilter} onValueChange={setCourseFilter}>
                <SelectTrigger className="w-44">
                  <SelectValue placeholder="All Courses">
                    {courseFilter
                      ? courses.find((c) => String(c.id) === courseFilter)?.name
                      : 'All Courses'}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Courses</SelectItem>
                  {courses.map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {(search || courseFilter) && (
                <Button variant="ghost" size="sm" onClick={() => { setSearch(''); setCourseFilter(''); }}>
                  Clear
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <LoadingSpinner />
            ) : resources.length === 0 ? (
              <EmptyState
                title="No resources found"
                description="You haven't been assigned any resources yet."
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Resource</TableHead>
                    <TableHead>Course</TableHead>
                    <TableHead>Plan</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Download</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {resources.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-medium text-sm">{r.name}</TableCell>
                      <TableCell className="text-sm text-gray-500">{r.course?.name}</TableCell>
                      <TableCell><PlanBadge plan={r.plan} /></TableCell>
                      <TableCell><FileTypeBadge type={r.fileType} /></TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDownload(r)}
                          className="gap-1.5"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </LearnerLayout>
  );
}
