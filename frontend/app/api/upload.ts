// Mock upload function for validator document uploads
// This simulates file upload with progress tracking
// Replace with actual API call when backend is ready

export interface UploadResponse {
  success: boolean
  error?: string
  fileId?: string
  timestamp?: string
}

export async function uploadFile(file: File, documentType: string, comments: string): Promise<UploadResponse> {
  // Validate file size (max 10MB)
  const maxSize = 10 * 1024 * 1024
  if (file.size > maxSize) {
    return {
      success: false,
      error: "El archivo excede el tamaño máximo de 10MB",
    }
  }

  // Validate file type (PDF, DOC, DOCX, XLS, XLSX, JPG, PNG)
  const allowedTypes = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "image/jpeg",
    "image/png",
  ]

  if (!allowedTypes.includes(file.type)) {
    return {
      success: false,
      error: "Tipo de archivo no permitido. Use PDF, DOC, DOCX, XLS, XLSX, JPG o PNG",
    }
  }

  // Simulate upload delay
  await new Promise((resolve) => setTimeout(resolve, 2000))

  // Mock successful upload
  return {
    success: true,
    fileId: `file-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date().toISOString(),
  }
}
