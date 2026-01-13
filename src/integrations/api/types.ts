// Empresas
export interface Company {
  id: string;
  name: string;
  cnpj?: string;
  razaoSocial?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCompanyRequest {
  name: string;
  cnpj?: string;
  razaoSocial?: string;
}

export interface UpdateCompanyRequest {
  name?: string;
  cnpj?: string;
  razaoSocial?: string;
}

export interface CompanyListResponse {
  content: Company[];
  pageable: {
    pageNumber: number;
    pageSize: number;
    sort: {
      sorted: boolean;
      empty: boolean;
      unsorted: boolean;
    };
    offset: number;
    paged: boolean;
    unpaged: boolean;
  };
  totalElements: number;
  totalPages: number;
  last: boolean;
  size: number;
  number: number;
  sort: {
    sorted: boolean;
    empty: boolean;
    unsorted: boolean;
  };
  numberOfElements: number;
  first: boolean;
  empty: boolean;
}

// Processos
export interface Process {
  id: string;
  processNumber: string;
  companyId: string;
  openDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProcessRequest {
  processNumber: string;
  companyId: string;
  openDate?: string;
}

export interface ProcessListResponse {
  content: Process[];
  pageable: {
    pageNumber: number;
    pageSize: number;
    sort: {
      sorted: boolean;
      empty: boolean;
      unsorted: boolean;
    };
    offset: number;
    paged: boolean;
    unpaged: boolean;
  };
  totalElements: number;
  totalPages: number;
  last: boolean;
  size: number;
  number: number;
  sort: {
    sorted: boolean;
    empty: boolean;
    unsorted: boolean;
  };
  numberOfElements: number;
  first: boolean;
  empty: boolean;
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
  companyId?: string;
}

export interface UserListResponse {
  content: User[];
  pageable: {
    pageNumber: number;
    pageSize: number;
    sort: {
      sorted: boolean;
      empty: boolean;
      unsorted: boolean;
    };
    offset: number;
    paged: boolean;
    unpaged: boolean;
  };
  totalElements: number;
  totalPages: number;
  last: boolean;
  size: number;
  number: number;
  sort: {
    sorted: boolean;
    empty: boolean;
    unsorted: boolean;
  };
  numberOfElements: number;
  first: boolean;
  empty: boolean;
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
  status?: 'PENDING' | 'UPLOADED' | 'FAILED' | 'APPROVED' | 'REJECTED';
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

export interface InitUploadRequest {
  filename: string;
  contentType: string;
  size: number;
  visibility: 'PUBLIC' | 'PRIVATE';
  processId: string;
}

export interface InitUploadResponse {
  fileId: string;
  uploadUrl: string;
  s3Key: string;
}

export interface UpdateFileStatusRequest {
  status: 'PENDING' | 'UPLOADED' | 'FAILED' | 'APPROVED' | 'REJECTED';
}

export interface FileDownloadResponse {
  url: string;
  filename: string;
}

export interface UpdateFileVisibilityRequest {
  visibility: 'PUBLIC' | 'PRIVATE';
}

export interface InitUploadRequest {
  filename: string;
  contentType: string;
  size: number;
  visibility: 'PUBLIC' | 'PRIVATE';
  processId: string;
}

export interface InitUploadResponse {
  fileId: string;
  uploadUrl: string;
  s3Key: string;
}

export interface FileListResponse {
  content: File[];
  pageable: {
    pageNumber: number;
    pageSize: number;
    sort: {
      sorted: boolean;
      empty: boolean;
      unsorted: boolean;
    };
    offset: number;
    paged: boolean;
    unpaged: boolean;
  };
  totalElements: number;
  totalPages: number;
  last: boolean;
  size: number;
  number: number;
  sort: {
    sorted: boolean;
    empty: boolean;
    unsorted: boolean;
  };
  numberOfElements: number;
  first: boolean;
  empty: boolean;
}
