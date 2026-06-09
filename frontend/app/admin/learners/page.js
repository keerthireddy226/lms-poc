'use client';
import { useEffect, useState, useCallback } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import { getLearners } from '@/services/learner.service';
import SearchInput from '@/components/shared/SearchInput';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import EmptyState from '@/components/shared/EmptyState';
import { format } from '@/lib/dateUtils';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Users } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

export default function LearnersPage() {
  const [data, setData] = useState({ learners: [], total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const fetchLearners = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getLearners({ search, page, limit: 10 });
      setData(result);
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => { fetchLearners(); }, [fetchLearners]);
  useEffect(() => { setPage(1); }, [search]);

  return (
    <AdminLayout title="Learners">
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Learners</h2>
            <p className="text-gray-500 text-sm mt-1">{data.total} learners registered</p>
          </div>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <div className="flex-1 max-w-sm">
                <SearchInput value={search} onChange={setSearch} placeholder="Search learners..." />
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <LoadingSpinner />
            ) : data.learners.length === 0 ? (
              <EmptyState title="No learners found" description="No learners match your search criteria." />
            ) : (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Learner</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead className="text-center">Courses</TableHead>
                      <TableHead className="text-center">Resources</TableHead>
                      <TableHead>Joined</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.learners.map((learner) => (
                      <TableRow key={learner.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="w-8 h-8">
                              <AvatarFallback className="bg-indigo-100 text-indigo-700 text-xs">
                                {learner.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <span className="font-medium text-sm">{learner.name}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-gray-500">{learner.email}</TableCell>
                        <TableCell className="text-center">
                          <Badge variant="secondary">{learner.assignedCoursesCount}</Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge variant="outline">{learner.assignedResourcesCount}</Badge>
                        </TableCell>
                        <TableCell className="text-sm text-gray-500">{format(learner.createdAt)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                {data.totalPages > 1 && (
                  <div className="flex items-center justify-between px-4 py-3 border-t">
                    <p className="text-sm text-gray-500">
                      Page {page} of {data.totalPages}
                    </p>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => setPage((p) => p - 1)} disabled={page === 1}>
                        <ChevronLeft className="w-4 h-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => setPage((p) => p + 1)} disabled={page === data.totalPages}>
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
