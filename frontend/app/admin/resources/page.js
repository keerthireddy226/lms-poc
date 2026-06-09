'use client';
import { useEffect, useState, useCallback } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import { getResources, createResource, updateResource, deleteResource } from '@/services/resource.service';
import { getCourses } from '@/services/course.service';
import ResourceForm from '@/components/forms/ResourceForm';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import EmptyState from '@/components/shared/EmptyState';
import FileTypeBadge from '@/components/shared/FileTypeBadge';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, Pencil, Trash2, FileText, BookOpen } from 'lucide-react';
import { cn } from '@/lib/utils';

const PLAN_TIERS = {
  Bronze: ['NoPlan', 'Bronze'],
  Silver: ['NoPlan', 'Bronze', 'Silver'],
  Gold:   ['NoPlan', 'Bronze', 'Silver', 'Gold'],
  NoPlan: ['NoPlan'],
};

const PLAN_ORDER = ['Bronze', 'Silver', 'Gold', 'NoPlan'];

const planConfig = {
  Bronze: {
    sectionBg:  'bg-orange-50 border border-orange-100',
    sectionText:'text-orange-700',
    cardHeader: 'bg-orange-100 text-orange-800',
    fileRow:    'bg-white border border-orange-100',
    dot:        'bg-orange-300',
  },
  Silver: {
    sectionBg:  'bg-slate-50 border border-slate-100',
    sectionText:'text-slate-600',
    cardHeader: 'bg-slate-100 text-slate-700',
    fileRow:    'bg-white border border-slate-100',
    dot:        'bg-slate-300',
  },
  Gold: {
    sectionBg:  'bg-yellow-50 border border-yellow-100',
    sectionText:'text-yellow-700',
    cardHeader: 'bg-yellow-100 text-yellow-800',
    fileRow:    'bg-white border border-yellow-100',
    dot:        'bg-yellow-300',
  },
  NoPlan: {
    sectionBg:  'bg-gray-50 border border-gray-100',
    sectionText:'text-gray-500',
    cardHeader: 'bg-gray-100 text-gray-600',
    fileRow:    'bg-white border border-gray-100',
    dot:        'bg-gray-300',
  },
};

export default function ResourcesPage() {
  const [resources, setResources] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialog, setDialog] = useState({ open: false, mode: 'create', resource: null });
  const [formLoading, setFormLoading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => { getCourses().then(setCourses); }, []);

  const fetchResources = useCallback(async () => {
    setLoading(true);
    try { setResources(await getResources()); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchResources(); }, [fetchResources]);

  const handleSubmit = async (formData) => {
    setFormLoading(true);
    try {
      if (dialog.mode === 'create') await createResource(formData);
      else await updateResource(dialog.resource.id, formData);
      setDialog({ open: false, mode: 'create', resource: null });
      fetchResources();
    } finally { setFormLoading(false); }
  };

  const handleDelete = async (id) => {
    await deleteResource(id);
    setDeleteTarget(null);
    fetchResources();
  };

  const getCourseResources = (courseId, plan) =>
    resources.filter((r) => r.courseId === courseId && PLAN_TIERS[plan].includes(r.plan));

  return (
    <AdminLayout title="Resources">
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Resources</h2>
            <p className="text-gray-500 text-sm mt-1">{resources.length} resources across {courses.length} courses</p>
          </div>
          <Button onClick={() => setDialog({ open: true, mode: 'create', resource: null })} className="bg-indigo-600 hover:bg-indigo-700">
            <Plus className="w-4 h-4 mr-2" />
            Add Resource
          </Button>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : resources.length === 0 ? (
          <EmptyState
            title="No resources yet"
            description="Add your first resource to get started."
            action={<Button onClick={() => setDialog({ open: true, mode: 'create', resource: null })}><Plus className="w-4 h-4 mr-2" />Add Resource</Button>}
          />
        ) : (
          PLAN_ORDER.map((plan) => {
            const cfg = planConfig[plan];
            return (
              <div key={plan} className="space-y-3">
                {/* Plan Section Header */}
                <div className={cn('flex items-center gap-2 px-4 py-2 rounded-xl w-fit', cfg.sectionBg)}>
                  <span className={cn('w-2.5 h-2.5 rounded-full', cfg.dot)} />
                  <span className={cn('text-sm font-semibold', cfg.sectionText)}>{plan} Plan</span>
                </div>

                {/* Course Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {courses.map((course) => {
                    const courseResources = getCourseResources(course.id, plan);
                    return (
                      <Card key={course.id} className="overflow-hidden border-0 shadow-sm">
                        {/* Card Header */}
                        <div className={cn('px-4 py-2.5 flex items-center gap-2', cfg.cardHeader)}>
                          <BookOpen className="w-3.5 h-3.5 flex-shrink-0 opacity-70" />
                          <span className="font-semibold text-sm truncate">{course.name}</span>
                        </div>

                        {/* Resource List */}
                        <CardContent className="p-3 space-y-1.5 bg-gray-50">
                          {courseResources.length === 0 ? (
                            <p className="text-xs text-gray-400 text-center py-4">No resources — re-seed DB</p>
                          ) : (
                            courseResources.map((r) => (
                              <div key={r.id} className={cn('flex items-center justify-between rounded-lg px-2.5 py-2 border', cfg.fileRow)}>
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <FileText className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                                  <span className="text-xs text-gray-700 truncate">{r.name}</span>
                                </div>
                                <div className="flex items-center gap-1 flex-shrink-0 ml-1">
                                  <FileTypeBadge type={r.fileType} />
                                  <button
                                    onClick={() => setDialog({ open: true, mode: 'edit', resource: r })}
                                    className="p-1 rounded hover:bg-blue-50 text-gray-500 hover:text-blue-600 transition-colors"
                                    title="Edit"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => setDeleteTarget(r)}
                                    className="p-1 rounded hover:bg-red-50 text-gray-500 hover:text-red-500 transition-colors"
                                    title="Delete"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>

      <Dialog open={dialog.open} onOpenChange={() => setDialog({ open: false, mode: 'create', resource: null })}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{dialog.mode === 'create' ? 'Add Resource' : 'Edit Resource'}</DialogTitle>
          </DialogHeader>
          {dialog.open && (
            <ResourceForm
              key={dialog.resource?.id ?? 'new'}
              defaultValues={dialog.resource}
              courses={courses}
              onSubmit={handleSubmit}
              loading={formLoading}
            />
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Resource</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-600">
            Are you sure you want to delete <strong>{deleteTarget?.name}</strong>?
          </p>
          <div className="flex gap-3 mt-2">
            <Button variant="outline" className="flex-1" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="destructive" className="flex-1" onClick={() => handleDelete(deleteTarget.id)}>Delete</Button>
          </div>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
