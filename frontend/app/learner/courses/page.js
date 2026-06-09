'use client';
import { useEffect, useState } from 'react';
import LearnerLayout from '@/components/layout/LearnerLayout';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import EmptyState from '@/components/shared/EmptyState';
import { getMyCourses } from '@/services/learner.service';
import { BookOpen, Calendar, FileStack } from 'lucide-react';
import PlanBadge from '@/components/shared/PlanBadge';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { format } from '@/lib/dateUtils';

export default function LearnerCoursesPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyCourses().then(setCourses).finally(() => setLoading(false));
  }, []);

  return (
    <LearnerLayout title="My Courses">
      <div className="space-y-5">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">My Courses</h2>
          <p className="text-gray-500 text-sm mt-1">{courses.length} course(s) assigned to you</p>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : courses.length === 0 ? (
          <EmptyState
            title="No courses assigned"
            description="You haven't been assigned any courses yet. Contact your admin."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {courses.map((course) => (
              <Card key={course.id} className="hover:shadow-md transition-shadow group border-0 shadow-sm">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className="p-3 bg-emerald-50 rounded-xl">
                      <BookOpen className="w-5 h-5 text-emerald-600" />
                    </div>
                    <PlanBadge plan={course.plan} />
                  </div>
                  <h3 className="font-semibold text-gray-900 text-base mb-1 group-hover:text-emerald-600 transition-colors">
                    {course.name}
                  </h3>
                  <p className="text-xs text-gray-500 line-clamp-2 mb-4">{course.description}</p>
                  <div className="flex items-center justify-between text-xs text-gray-400 pt-3 border-t">
                    <span className="flex items-center gap-1.5">
                      <FileStack className="w-3.5 h-3.5" />
                      {course.resourcesCount} resource{course.resourcesCount !== 1 ? 's' : ''}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      {format(course.assignedAt)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </LearnerLayout>
  );
}
