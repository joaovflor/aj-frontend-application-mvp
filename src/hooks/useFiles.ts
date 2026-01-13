import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import apiClient, { publicApiClient } from '@/lib/api';
import {
  File,
  FileDownloadResponse,
  UpdateFileVisibilityRequest,
  FileListResponse,
  InitUploadRequest,
  InitUploadResponse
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

export const usePublicFiles = (processId?: string, page = 0, size = 1000) => {
  return useQuery<FileListResponse>({
    queryKey: [FILES_KEY, 'public', processId, page, size],
    queryFn: async () => {
      console.log('[usePublicFiles] Usando publicApiClient (sem token)');
      console.log('[usePublicFiles] Parâmetros:', { processId, page, size });

      const response = await publicApiClient.get<FileListResponse>('/files/public', {
        params: {
          ...(processId && { processId }),
          page,
          size
        },
      });

      console.log('[usePublicFiles] Status da resposta:', response.status);
      console.log('[usePublicFiles] Total de arquivos retornados:', response.data.content?.length || 0);
      console.log('[usePublicFiles] Arquivos:', response.data.content);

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
    mutationFn: async (data: { file: globalThis.File; processId: string; visibility?: 'PUBLIC' | 'PRIVATE' }) => {
      // 1. Iniciar upload (Obter URL assinada)
      console.log('[useUploadFile] Iniciando upload:', data.file.name);

      const initRequest: InitUploadRequest = {
        filename: data.file.name,
        contentType: data.file.type,
        size: data.file.size,
        visibility: data.visibility || 'PRIVATE',
        processId: data.processId
      };

      const initResponse = await apiClient.post<InitUploadResponse>('/files/init-upload', initRequest);
      const { fileId, uploadUrl } = initResponse.data;

      console.log('[useUploadFile] URL assinada recebida:', uploadUrl);

      try {
        // 2. Upload direto para o S3
        await fetch(uploadUrl, {
          method: 'PUT',
          headers: {
            'Content-Type': data.file.type
          },
          body: data.file
        });

        console.log('[useUploadFile] Upload S3 concluído');

        // 3. Confirmar sucesso
        await apiClient.patch(`/files/${fileId}/status`, { status: "UPLOADED" });
        console.log('[useUploadFile] Status atualizado para UPLOADED');

        return { success: true, fileId };

      } catch (error) {
        console.error('[useUploadFile] Erro no upload:', error);

        // 4. Reportar falha
        try {
          await apiClient.patch(`/files/${fileId}/status`, { status: "FAILED" });
          console.log('[useUploadFile] Status atualizado para FAILED');
        } catch (statusError) {
          console.error('[useUploadFile] Erro ao atualizar status de falha:', statusError);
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
    mutationFn: async ({ fileId, status }: { fileId: string; status: 'PENDING' | 'UPLOADED' | 'FAILED' | 'APPROVED' | 'REJECTED' }) => {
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
