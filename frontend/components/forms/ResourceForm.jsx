'use client';
import { useForm, Controller } from 'react-hook-form';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Upload, FileText } from 'lucide-react';

const FILE_TYPES = ['PDF', 'PPT', 'DOC', 'XLS', 'ZIP'];
const PLANS = ['Bronze', 'Silver', 'Gold', 'NoPlan'];

export default function ResourceForm({ defaultValues, courses, onSubmit, loading }) {
  const { register, handleSubmit, reset, control, formState: { errors } } = useForm({
    defaultValues: defaultValues
      ? { name: defaultValues.name, courseId: String(defaultValues.courseId), plan: defaultValues.plan, fileType: defaultValues.fileType }
      : {},
  });
  const [fileName, setFileName] = useState('');

  useEffect(() => {
    reset(
      defaultValues
        ? { name: defaultValues.name, courseId: String(defaultValues.courseId), plan: defaultValues.plan, fileType: defaultValues.fileType }
        : {}
    );
    setFileName('');
  }, [defaultValues?.id]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) setFileName(file.name);
  };

  const onFormSubmit = (values) => {
    const formData = new FormData();
    formData.append('name', values.name);
    formData.append('courseId', values.courseId);
    formData.append('plan', values.plan);
    formData.append('fileType', values.fileType);
    const fileInput = document.querySelector('input[type="file"]');
    if (fileInput?.files?.[0]) formData.append('file', fileInput.files[0]);
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
      <div className="space-y-1.5">
        <Label>Resource Name</Label>
        <Input
          placeholder="e.g. PMP Study Guide 2024"
          {...register('name', { required: 'Name is required' })}
          className={errors.name ? 'border-red-400' : ''}
        />
        {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Course</Label>
          <Controller
            name="courseId"
            control={control}
            rules={{ required: 'Course is required' }}
            render={({ field }) => (
              <Select value={field.value || ''} onValueChange={field.onChange}>
                <SelectTrigger className={errors.courseId ? 'border-red-400' : ''}>
                  <SelectValue placeholder="Select course">
                    {field.value ? courses.find((c) => String(c.id) === field.value)?.name : null}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {courses.map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.courseId && <p className="text-xs text-red-500">{errors.courseId.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label>Plan</Label>
          <Controller
            name="plan"
            control={control}
            rules={{ required: 'Plan is required' }}
            render={({ field }) => (
              <Select value={field.value || ''} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select plan">{field.value || null}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {PLANS.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                </SelectContent>
              </Select>
            )}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>File Type</Label>
        <Controller
          name="fileType"
          control={control}
          rules={{ required: 'File type is required' }}
          render={({ field }) => (
            <Select value={field.value || ''} onValueChange={field.onChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select file type">{field.value || null}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {FILE_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
          )}
        />
      </div>

      <div className="space-y-1.5">
        <Label>File Upload</Label>
        <label className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-gray-200 rounded-lg cursor-pointer hover:border-indigo-400 hover:bg-indigo-50 transition-colors">
          <div className="flex flex-col items-center gap-1">
            {fileName ? (
              <>
                <FileText className="w-6 h-6 text-indigo-500" />
                <p className="text-sm font-medium text-indigo-700">{fileName}</p>
              </>
            ) : (
              <>
                <Upload className="w-6 h-6 text-gray-400" />
                <p className="text-sm text-gray-500">Click to upload file</p>
                <p className="text-xs text-gray-400">PDF, PPT, DOC, XLS, ZIP (max 50MB)</p>
              </>
            )}
          </div>
          <input
            type="file"
            className="hidden"
            accept=".pdf,.ppt,.pptx,.doc,.docx,.xls,.xlsx,.zip"
            onChange={handleFileChange}
          />
        </label>
        {defaultValues && !fileName && (
          <p className="text-xs text-gray-400">Leave empty to keep existing file</p>
        )}
      </div>

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? 'Saving...' : defaultValues ? 'Update Resource' : 'Create Resource'}
      </Button>
    </form>
  );
}
