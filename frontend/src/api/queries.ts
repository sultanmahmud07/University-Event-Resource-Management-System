import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from './api';

// --- Events Hooks ---
export const useEvents = (search = '', location = '', sort = 'asc') => {
  return useQuery({
    queryKey: ['events', search, location, sort],
    queryFn: async () => {
      const response = await api.get(`/events?search=${search}&location=${location}&sort=${sort}&limit=100`);
      return response.data;
    },
  });
};

export const useToggleEventRegistration = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (eventId: string) => {
      const response = await api.post(`/events/${eventId}/register`, {});
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['events-preview'] });
      queryClient.invalidateQueries({ queryKey: ['student-events'] });
    },
  });
};

// --- Resources Hooks ---
export const useResources = (search = '', category = 'All', status = '') => {
  return useQuery({
    queryKey: ['resources', search, category, status],
    queryFn: async () => {
      let url = `/resources?search=${search}`;
      if (category !== 'All') {
        url += `&category=${category}`;
      }
      if (status) {
        url += `&status=${status}`;
      }
      const response = await api.get(url);
      return response.data || [];
    },
  });
};

export const useUploadResource = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await api.post('/resources', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resources'] });
      queryClient.invalidateQueries({ queryKey: ['admin-resources-list'] });
    },
  });
};

export const useApproveResource = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: 'approved' | 'rejected' }) => {
      const response = await api.patch(`/resources/${id}/approve`, { status });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resources'] });
      queryClient.invalidateQueries({ queryKey: ['admin-resources-list'] });
    },
  });
};

export const useDeleteResource = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const response = await api.delete(`/resources/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resources'] });
      queryClient.invalidateQueries({ queryKey: ['admin-resources-list'] });
    },
  });
};

// --- Assignments Hooks ---
export const useAssignments = () => {
  return useQuery({
    queryKey: ['assignments'],
    queryFn: async () => {
      const response = await api.get('/assignments');
      return response.data || [];
    },
  });
};

export const useSubmitAssignment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await api.post('/assignments', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      queryClient.invalidateQueries({ queryKey: ['student-assignments'] });
      queryClient.invalidateQueries({ queryKey: ['admin-assignments-list'] });
    },
  });
};

export const useGradeAssignment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await api.patch(`/assignments/${id}/grade`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      queryClient.invalidateQueries({ queryKey: ['admin-assignments-list'] });
      queryClient.invalidateQueries({ queryKey: ['student-assignments'] });
    },
  });
};

// --- Feedback Hooks ---
export const useFeedbacks = () => {
  return useQuery({
    queryKey: ['feedbacks'],
    queryFn: async () => {
      const response = await api.get('/feedbacks');
      return response.data || [];
    },
  });
};
