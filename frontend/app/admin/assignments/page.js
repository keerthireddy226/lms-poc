'use client';
import { useEffect, useState, useCallback } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import { assignCourse, getAssignments, deleteAssignment } from '@/services/assignment.service';
import { getCourses } from '@/services/course.service';
import { getLearners } from '@/services/learner.service';
import SearchInput from '@/components/shared/SearchInput';
import PlanBadge from '@/components/shared/PlanBadge';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import EmptyState from '@/components/shared/EmptyState';
import { format } from '@/lib/dateUtils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { CheckSquare, BookOpen, Trash2 } from 'lucide-react';

function MultiSelect({ options, value, onChange, placeholder }) {
  const toggle = (id) => {
    const strId = String(id);
    onChange(value.includes(strId) ? value.filter((v) => v !== strId) : [...value, strId]);
  };

  return (
    <div className="border rounded-lg overflow-hidden">
      <div className="max-h-48 overflow-y-auto divide-y">
        {options.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-4">{placeholder}</p>
        )}
        {options.map((opt) => {
          const selected = value.includes(String(opt.id));
          return (
            <label
              key={opt.id}
              className={`flex items-center gap-3 px-3 py-2.5 cursor-pointer hover:bg-gray-50 transition-colors ${selected ? 'bg-indigo-50' : ''}`}
            >
              <input type="checkbox" checked={selected} onChange={() => toggle(opt.id)} className="rounded" />
              <div>
                <p className="text-sm font-medium">{opt.name}</p>
                {opt.sub && <p className="text-xs text-gray-400">{opt.sub}</p>}
              </div>
            </label>
          );
        })}
      </div>
      {value.length > 0 && (
        <div className="px-3 py-2 bg-gray-50 border-t">
          <p className="text-xs text-indigo-600 font-medium">{value.length} selected</p>
        </div>
      )}
    </div>
  );
}

const PLANS = ['NoPlan', 'Bronze', 'Silver', 'Gold'];

export default function AssignmentsPage() {
  const [courses, setCourses] = useState([]);
  const [learners, setLearners] = useState([]);
  const [allAssignments, setAllAssignments] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historySearch, setHistorySearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedPlan, setSelectedPlan] = useState('Gold');
  const [selectedLearners, setSelectedLearners] = useState([]);
  const [assigning, setAssigning] = useState(false);
  const [msg, setMsg] = useState('');

  const fetchHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      setAllAssignments(await getAssignments());
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    getCourses().then(setCourses);
    getLearners({ limit: 100 }).then((d) => setLearners(d.learners));
    fetchHistory();
  }, []);

  const assignments = historySearch.trim()
    ? allAssignments.filter(
        (a) =>
          a.learner.name.toLowerCase().includes(historySearch.toLowerCase()) ||
          a.item.toLowerCase().includes(historySearch.toLowerCase())
      )
    : allAssignments;

  const handleAssign = async () => {
    if (!selectedCourse || selectedLearners.length === 0) {
      setMsg('Please select a course and at least one learner.');
      return;
    }
    setAssigning(true);
    setMsg('');
    try {
      const result = await assignCourse({
        courseId: parseInt(selectedCourse),
        userIds: selectedLearners.map(Number),
        plan: selectedPlan,
      });
      setMsg(`Success! Course assigned with ${result.plan} plan (${result.resourceAssignments} resources).`);
      setTimeout(() => setMsg(''), 3000);
      setSelectedCourse('');
      setSelectedPlan('Gold');
      setSelectedLearners([]);
      fetchHistory();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Assignment failed.');
      setTimeout(() => setMsg(''), 3000);
    } finally {
      setAssigning(false);
    }
  };

  const handleDelete = async () => {
    await deleteAssignment(deleteTarget.rawId);
    setDeleteTarget(null);
    fetchHistory();
  };

  const learnerOptions = learners.map((l) => ({ id: l.id, name: l.name, sub: l.email }));

  return (
    <AdminLayout title="Assignments">
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Assignments</h2>
          <p className="text-gray-500 text-sm mt-1">Assign courses to learners</p>
        </div>

        {/* Assign Course */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-indigo-600" />
              <CardTitle className="text-base">Assign Course</CardTitle>
            </div>
            <p className="text-sm text-gray-500">Select a course and plan — all resources for that plan will be assigned automatically.</p>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Course</label>
                <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a course...">
                      {selectedCourse ? courses.find((c) => String(c.id) === selectedCourse)?.name : null}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {courses.map((c) => (
                      <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Plan</label>
                <Select value={selectedPlan} onValueChange={setSelectedPlan}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select plan">
                      {selectedPlan || null}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {PLANS.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Learners
                {selectedLearners.length > 0 && (
                  <span className="ml-2 text-indigo-600">({selectedLearners.length} selected)</span>
                )}
              </label>
              <MultiSelect
                options={learnerOptions}
                value={selectedLearners}
                onChange={setSelectedLearners}
                placeholder="No learners available"
              />
            </div>

            {msg && (
              <p className={`text-sm ${msg.startsWith('Success') ? 'text-green-600' : 'text-red-600'}`}>
                {msg}
              </p>
            )}

            <Button
              onClick={handleAssign}
              disabled={assigning || !selectedCourse || selectedLearners.length === 0}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              <CheckSquare className="w-4 h-4 mr-2" />
              {assigning ? 'Assigning...' : 'Assign Course'}
            </Button>
          </CardContent>
        </Card>

        {/* Assignment History */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Assignment History</CardTitle>
              <Badge variant="secondary">{assignments.length} total</Badge>
            </div>
            <div className="max-w-sm mt-2">
              <SearchInput value={historySearch} onChange={setHistorySearch} placeholder="Search by learner or course..." />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {historyLoading ? (
              <LoadingSpinner />
            ) : assignments.length === 0 ? (
              <EmptyState title="No assignments yet" description="Assign a course to see it here." />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Learner</TableHead>
                    <TableHead>Course</TableHead>
                    <TableHead>Plan</TableHead>
                    <TableHead>Assigned Date</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {assignments.map((a) => (
                    <TableRow key={a.id}>
                      <TableCell>
                        <p className="font-medium text-sm">{a.learner.name}</p>
                        <p className="text-xs text-gray-400">{a.learner.email}</p>
                      </TableCell>
                      <TableCell className="font-medium text-sm">{a.item}</TableCell>
                      <TableCell><PlanBadge plan={a.plan} /></TableCell>
                      <TableCell className="text-sm text-gray-500">{format(a.assignedAt)}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(a)}>
                          <Trash2 className="w-4 h-4 text-red-400" />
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

      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Remove Assignment</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-600">
            Remove <strong>{deleteTarget?.item}</strong> from <strong>{deleteTarget?.learner?.name}</strong>?
            This will also remove all resources assigned for this course.
          </p>
          <div className="flex gap-3 mt-2">
            <Button variant="outline" className="flex-1" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="destructive" className="flex-1" onClick={handleDelete}>Remove</Button>
          </div>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
