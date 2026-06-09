'use client';
import { useEffect, useState, useCallback } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import { getCourses, createCourse, updateCourse, deleteCourse } from '@/services/course.service';
import CourseForm from '@/components/forms/CourseForm';
import SearchInput from '@/components/shared/SearchInput';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import EmptyState from '@/components/shared/EmptyState';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, Pencil, Trash2, BookOpen } from 'lucide-react';

export default function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialog, setDialog] = useState({ open: false, mode: 'create', course: null });
  const [formLoading, setFormLoading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getCourses({ search });
      setCourses(data);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => { fetchCourses(); }, [fetchCourses]);

  const handleCreate = () => setDialog({ open: true, mode: 'create', course: null });
  const handleEdit = (course) => setDialog({ open: true, mode: 'edit', course });
  const handleClose = () => setDialog({ open: false, mode: 'create', course: null });

  const handleSubmit = async (values) => {
    setFormLoading(true);
    try {
      if (dialog.mode === 'create') {
        await createCourse(values);
      } else {
        await updateCourse(dialog.course.id, values);
      }
      handleClose();
      fetchCourses();
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id) => {
    await deleteCourse(id);
    setDeleteTarget(null);
    fetchCourses();
  };

  return (
    <AdminLayout title="Courses">
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Courses</h2>
            <p className="text-gray-500 text-sm mt-1">{courses.length} courses available</p>
          </div>
          <Button onClick={handleCreate} className="bg-indigo-600 hover:bg-indigo-700">
            <Plus className="w-4 h-4 mr-2" />
            Add Course
          </Button>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="max-w-sm">
              <SearchInput value={search} onChange={setSearch} placeholder="Search courses..." />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <LoadingSpinner />
            ) : courses.length === 0 ? (
              <EmptyState
                title="No courses found"
                description="Get started by creating your first course."
                action={<Button onClick={handleCreate}><Plus className="w-4 h-4 mr-2" />Add Course</Button>}
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Course Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-center">Resources</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {courses.map((course) => (
                    <TableRow key={course.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="p-2 bg-indigo-50 rounded-lg">
                            <BookOpen className="w-4 h-4 text-indigo-600" />
                          </div>
                          <span className="font-medium text-sm">{course.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-gray-500 max-w-xs">
                        <p className="line-clamp-2">{course.description}</p>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="secondary">{course.resourcesCount}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => handleEdit(course)}>
                            <Pencil className="w-4 h-4 text-gray-500" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(course)}>
                            <Trash2 className="w-4 h-4 text-red-400" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Create / Edit Dialog */}
      <Dialog open={dialog.open} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{dialog.mode === 'create' ? 'Create Course' : 'Edit Course'}</DialogTitle>
          </DialogHeader>
          {dialog.open && (
            <CourseForm
              key={dialog.course?.id ?? 'new'}
              defaultValues={dialog.course}
              onSubmit={handleSubmit}
              loading={formLoading}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Course</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-600">
            Are you sure you want to delete <strong>{deleteTarget?.name}</strong>? This will also delete all associated resources.
          </p>
          <div className="flex gap-3 mt-2">
            <Button variant="outline" className="flex-1" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="destructive" className="flex-1" onClick={() => handleDelete(deleteTarget.id)}>
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
