import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import apiClient, { publicApiClient } from '@/lib/api';
import { Company, CreateCompanyRequest, UpdateCompanyRequest, CompanyListResponse } from '@/integrations/api/types';

const COMPANIES_KEY = 'companies';

export const useCompanies = (page = 0, size = 100) => {
  return useQuery<CompanyListResponse>({
    queryKey: [COMPANIES_KEY, page, size],
    queryFn: async () => {
      const response = await apiClient.get<CompanyListResponse>('/companies', {
        params: { page, size },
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

export const useCompanyById = (id: string) => {
  return useQuery<Company>({
    queryKey: [COMPANIES_KEY, id],
    queryFn: async () => {
      const response = await apiClient.get<Company>(`/companies/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
};

export const useCreateCompany = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateCompanyRequest) => {
      const response = await apiClient.post<Company>('/companies', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [COMPANIES_KEY] });
    },
  });
};

export const useUpdateCompany = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateCompanyRequest }) => {
      const response = await apiClient.put<Company>(`/companies/${id}`, data);
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [COMPANIES_KEY, variables.id] });
      queryClient.invalidateQueries({ queryKey: [COMPANIES_KEY] });
    },
  });
};

export const useDeleteCompany = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/companies/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [COMPANIES_KEY] });
    },
  });
};

export const usePublicCompanies = (page = 0, size = 100) => {
  return useQuery<CompanyListResponse>({
    queryKey: [COMPANIES_KEY, 'public', page, size],
    queryFn: async () => {
      const response = await publicApiClient.get<CompanyListResponse>('/companies/public', {
        params: { page, size },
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
