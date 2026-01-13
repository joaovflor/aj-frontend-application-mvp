import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import apiClient, { publicApiClient } from '@/lib/api';
import { Process, CreateProcessRequest, ProcessListResponse } from '@/integrations/api/types';

const PROCESSES_KEY = 'processes';

export const useProcesses = (companyId: string, page = 0, size = 10) => {
  return useQuery<ProcessListResponse>({
    queryKey: [PROCESSES_KEY, companyId, page, size],
    queryFn: async () => {
      console.log('useProcesses - Fazendo requisição com companyId:', companyId);
      const response = await apiClient.get<ProcessListResponse>('/processes', {
        params: {
          companyId,
          page,
          size
        }
      });
      console.log('useProcesses - Resposta recebida:', response.data);
      return response.data;
    },
    enabled: !!companyId,
    retry: (failureCount, error: any) => {
      if (error?.response?.status === 401) {
        return false;
      }
      return failureCount < 3;
    },
  });
};

export const useProcessById = (id: string) => {
  return useQuery<Process>({
    queryKey: [PROCESSES_KEY, id],
    queryFn: async () => {
      const response = await apiClient.get<Process>(`/processes/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
};

export const useCreateProcess = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateProcessRequest) => {
      const response = await apiClient.post<Process>('/processes', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [PROCESSES_KEY] });
    },
  });
};

export const useUpdateProcess = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: Partial<CreateProcessRequest>) => {
      const response = await apiClient.put<Process>(`/processes/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [PROCESSES_KEY, id] });
      queryClient.invalidateQueries({ queryKey: [PROCESSES_KEY] });
    },
  });
};

export const useDeleteProcess = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/processes/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [PROCESSES_KEY] });
    },
  });
};

export const useAllProcesses = (page = 0, size = 1000) => {
  return useQuery<ProcessListResponse>({
    queryKey: [PROCESSES_KEY, 'all', page, size],
    queryFn: async () => {
      const response = await apiClient.get<ProcessListResponse>('/processes', {
        params: {
          page,
          size
        }
      });

      return response.data;
    }
  });
};

export const usePublicProcesses = (page = 0, size = 1000, filters?: { processNumber?: string; companyName?: string }) => {
  return useQuery<ProcessListResponse>({
    queryKey: [PROCESSES_KEY, 'public', page, size, filters],
    queryFn: async () => {

      const response = await publicApiClient.get<ProcessListResponse>('/processes/public', {
        params: {
          page,
          size,
          ...(filters?.processNumber && { processNumber: filters.processNumber }),
          ...(filters?.companyName && { companyName: filters.companyName }),
        }
      });

      return response.data;
    },
    retry: (failureCount, error: any) => {
      if (error?.response?.status === 401) {
        return false;
      }
      return failureCount < 3;
    },
  });
};
