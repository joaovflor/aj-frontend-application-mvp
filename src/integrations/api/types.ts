// Processos
export interface Process {
  id: string;
  processNumber: string;
  companyId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProcessRequest {
  processNumber: string;
  companyId: string;
}

export interface ProcessListResponse {
  content: Process[];
  totalElements: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
}

// Usuários
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'USER';
  companyId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserRequest {
  name: string;
  email: string;
  password: string;
  role: 'ADMIN' | 'USER';
  companyId: string;
}

export interface UpdateUserRequest {
  name?: string;
  email?: string;
  password?: string;
  role?: 'ADMIN' | 'USER';
}

export interface UserListResponse {
  content: User[];
  totalElements: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
}

// Arquivos
export interface File {
  id: string;
  name: string;
  url: string;
  contentType: string;
  size: number;
  visibility: 'PUBLIC' | 'PRIVATE';
  processId: string;
  createdAt: string;
}

export interface FileUploadResponse {
  id: string;
  name: string;
  url: string;
  contentType: string;
  size: number;
  visibility: 'PUBLIC' | 'PRIVATE';
  processId: string;
  createdAt: string;
}

export interface FileDownloadResponse {
  url: string;
  filename: string;
}

export interface UpdateFileVisibilityRequest {
  visibility: 'PUBLIC' | 'PRIVATE';
}

export interface FileListResponse {
  content: File[];
  totalElements: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
}
