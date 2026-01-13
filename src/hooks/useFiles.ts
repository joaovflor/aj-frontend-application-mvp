import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import apiClient from '@/lib/api';
import {
  File,
  FileUploadResponse,
  FileDownloadResponse,
  UpdateFileVisibilityRequest,
  FileListResponse,
  InitUploadRequest,
  InitUploadResponse,
  UpdateFileStatusRequest
} from '@/integrations/api/types';

const FILES_KEY = 'files';

export const useFiles = (processId?: string, page = 0, size = 10) => {
  return useQuery<FileListResponse>({
    queryKey: [FILES_KEY, processId, page, size],
    queryFn: async () => {
      const response = await apiClient.get<FileListResponse>('/files', {
        params: { 
          ...(processId && { processId }), 
          page, 
          size 
        },
      });
      return response.data;
    },
  });
};

export const useFileById = (id: string) => {
  return useQuery<File>({
    queryKey: [FILES_KEY, id],
    queryFn: async () => {
      const response = await apiClient.get<File>(`/files/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
};

export const useUploadFile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { file: File; processId: string; visibility?: 'PUBLIC' | 'PRIVATE' }) => {
      const formData = new FormData();
      formData.append('file', data.file as any);
      formData.append('processId', data.processId);
      if (data.visibility) {
        formData.append('visibility', data.visibility);
      }

      // Debug log
      console.log('[useUploadFile] Enviando dados:');
      console.log('- File:', data.file.name, '(', data.file.size, 'bytes )');
      console.log('- ProcessId:', data.processId);
      console.log('- Visibility:', data.visibility);
      console.log('- FormData entries:', Array.from(formData.entries()));

      const response = await apiClient.post<FileUploadResponse>('/files', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [FILES_KEY, variables.processId] });
    },
  });
};

export const useDownloadFile = () => {
  return useMutation({
    mutationFn: async (fileId: string) => {
      const response = await apiClient.get<FileDownloadResponse>(`/files/${fileId}/download`);
      return response.data;
    },
  });
};

export const useUpdateFileVisibility = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateFileVisibilityRequest) => {
      const response = await apiClient.patch<File>(`/files/${id}/visibility`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [FILES_KEY, id] });
      queryClient.invalidateQueries({ queryKey: [FILES_KEY] });
    },
  });
};

export const useDeleteFile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/files/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [FILES_KEY] });
    },
  });
};

// Novo fluxo de upload com Presigned URL
export const useInitUpload = () => {
  return useMutation({
    mutationFn: async (data: InitUploadRequest) => {
      const response = await apiClient.post<InitUploadResponse>('/files/init-upload', data);
      return response.data;
    },
  });
};

export const useUpdateFileStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ fileId, status }: { fileId: string; status: 'PENDING' | 'UPLOADED' | 'FAILED' }) => {
      const response = await apiClient.patch(`/files/${fileId}/status`, { status });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [FILES_KEY] });
    },
  });
};

export const useUploadFileWithPresignedUrl = () => {
  const queryClient = useQueryClient();
  const initUpload = useInitUpload();
  const updateStatus = useUpdateFileStatus();

  return useMutation({
    mutationFn: async (data: {
      file: globalThis.File;
      processId: string;
      visibility?: 'PUBLIC' | 'PRIVATE'
    }) => {
      const { file, processId, visibility = 'PRIVATE' } = data;

      const initResponse = await initUpload.mutateAsync({
        filename: file.name,
        contentType: file.type,
        size: file.size,
        visibility,
        processId,
      });

      const { fileId, uploadUrl } = initResponse;

      try {
        const uploadResponse = await fetch(uploadUrl, {
          method: 'PUT',
          headers: {
            'Content-Type': file.type,
          },
          body: file,
        });

        if (!uploadResponse.ok) {
          throw new Error(`Erro no upload para S3: ${uploadResponse.status}`);
        }

        await updateStatus.mutateAsync({
          fileId,
          status: 'UPLOADED',
        });

        return { fileId, success: true };
      } catch (error) {
        try {
          await updateStatus.mutateAsync({
            fileId,
            status: 'FAILED',
          });
        } catch (statusError) {
          console.error('Erro ao atualizar status para FAILED:', statusError);
        }

        throw error;
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [FILES_KEY, variables.processId] });
      queryClient.invalidateQueries({ queryKey: [FILES_KEY] });
    },
  });
};
